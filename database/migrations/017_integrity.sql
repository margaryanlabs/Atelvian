-- Cycle 046: null-safe optimistic versions. Preserve original migrations and function grants.
-- Apply only after disposable acceptance. Exact receipt replay with a positive stale version remains supported.
begin;
create or replace function atl_private.confirm_reservation(p uuid,b uuid,expected integer) returns uuid
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare r atl_private.reservations%rowtype; chosen uuid;
begin
 select * into r from atl_private.reservations where id=b and property_id=p for update;
 if not found or not atl_private.has_role(r.org_id,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 if r.status<>'requested' or r.version is distinct from expected then raise exception 'version or state conflict'; end if;
 perform pg_advisory_xact_lock(hashtextextended(r.room_type_id::text,0));
 select rm.id into chosen from atl_private.rooms rm
 where rm.org_id=r.org_id and rm.property_id=p and rm.room_type_id=r.room_type_id
 and not exists(select 1 from atl_private.room_nights n where n.room_id=rm.id and n.night>=r.arrival and n.night<r.departure)
 order by rm.id limit 1;
 if chosen is null then raise exception 'inventory conflict'; end if;
 insert into atl_private.room_nights(org_id,property_id,room_type_id,room_id,reservation_id,night)
 select r.org_id,p,r.room_type_id,chosen,b,r.arrival+i from generate_series(0,r.departure-r.arrival-1) as days(i);
 update atl_private.reservations set status='confirmed',version=version+1 where id=b;
 return chosen;
end $$;

create or replace function atl_private.cancel_unpaid_reservation(p uuid,b uuid,expected integer) returns void
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare r atl_private.reservations%rowtype;
begin
 select * into r from atl_private.reservations where id=b and property_id=p for update;
 if not found or not atl_private.has_role(r.org_id,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 if r.version is distinct from expected or r.status not in ('requested','confirmed') or r.paid<>0 or exists(select 1 from atl_private.stays s where s.reservation_id=b) then raise exception 'cannot cancel'; end if;
 perform pg_advisory_xact_lock(hashtextextended(r.room_type_id::text,0));
 delete from atl_private.room_nights where reservation_id=b;
 update atl_private.reservations set status='cancelled',version=version+1 where id=b;
end $$;

create or replace function atl_private.record_cash(p uuid,b uuid,expected integer,receipt text,amount_minor bigint)
returns jsonb language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare r atl_private.reservations%rowtype; previous atl_private.cash_receipts%rowtype; k text;
begin
 if expected is null or expected<1 then raise exception 'payment conflict'; end if;
 k:=trim(receipt);
 if k is null or length(k) not between 1 and 120 or amount_minor is null or amount_minor<=0 then raise exception 'invalid receipt'; end if;
 select * into r from atl_private.reservations where id=b and property_id=p for update;
 if not found or not atl_private.has_role(r.org_id,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 select * into previous from atl_private.cash_receipts where property_id=p and receipt_key=k;
 if found then
  if previous.reservation_id<>b or previous.amount<>amount_minor then raise exception 'receipt conflict'; end if;
  return jsonb_build_object('bookingId',b,'paid',r.paid,'total',r.total,'version',r.version,'replayed',true);
 end if;
 if r.version is distinct from expected or r.status not in ('confirmed','completed') or amount_minor>r.total-r.paid then raise exception 'payment conflict'; end if;
 -- A duplicate receipt racing another reservation rolls back the transaction.
 insert into atl_private.cash_receipts(org_id,property_id,reservation_id,receipt_key,amount,recorded_by)
 values(r.org_id,p,b,k,amount_minor,atl_private.actor_id());
 update atl_private.reservations set paid=paid+amount_minor,version=version+1 where id=b returning * into r;
 return jsonb_build_object('bookingId',b,'paid',r.paid,'total',r.total,'version',r.version,'replayed',false);
end $$;

create or replace function atl_private.check_in_reserved_room(p uuid,b uuid,room uuid,expected integer,ends timestamptz)
returns uuid language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare r atl_private.reservations%rowtype; rm atl_private.rooms%rowtype; tz text; stay uuid;
begin
 select * into r from atl_private.reservations where id=b and property_id=p for update;
 if not found or not atl_private.has_role(r.org_id,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 if r.status<>'confirmed' or exists(select 1 from atl_private.stays where reservation_id=b) then raise exception 'booking conflict'; end if;
 select timezone into tz from atl_private.properties where id=p;
 if tz is null or ends is null or ends<=now() or (now() at time zone tz)::date<>r.arrival or (ends at time zone tz)::date<>r.departure then raise exception 'stay dates conflict'; end if;
 select * into rm from atl_private.rooms where id=room and org_id=r.org_id and property_id=p and room_type_id=r.room_type_id for update;
 if not found or rm.version is distinct from expected or rm.readiness<>'ready' then raise exception 'room conflict'; end if;
 if (select count(*) from atl_private.room_nights n where n.reservation_id=b and n.room_id=room and n.night>=r.arrival and n.night<r.departure)<>r.departure-r.arrival then raise exception 'allocation conflict'; end if;
 if exists(select 1 from atl_private.service_tasks t where t.room_id=room and t.status in ('requested','assigned','accepted','in_progress')) then raise exception 'active service conflict'; end if;
 insert into atl_private.stays(org_id,property_id,room_id,reservation_id,ends_at) values(r.org_id,p,room,b,ends) returning id into stay;
 update atl_private.rooms set readiness='occupied',version=version+1 where id=room;
 return stay;
end $$;
commit;
