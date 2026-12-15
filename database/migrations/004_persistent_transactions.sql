-- Candidate PostgreSQL 15+ migration. No deployment grants.
begin;
create table atl_private.staff_sessions (
 token_hash text primary key check(token_hash ~ '^[0-9a-f]{64}$'),
 user_id uuid not null, expires_at timestamptz not null,
 created_at timestamptz not null default now(), revoked_at timestamptz,
 check(expires_at>created_at)
);
alter table atl_private.staff_sessions enable row level security;
alter table atl_private.staff_sessions force row level security;
revoke all on atl_private.staff_sessions from public;
-- Session storage intentionally deny-all until a distinct verified identity issuer exists.
create policy cash_insert on atl_private.cash_receipts for insert with check(
 atl_private.has_role(org_id,property_id,array['owner','manager','reception'])
 and recorded_by=atl_private.actor_id());
create policy stay_insert on atl_private.stays for insert with check(
 atl_private.has_role(org_id,property_id,array['owner','manager','reception']));
create policy room_update on atl_private.rooms for update using(
 atl_private.has_role(org_id,property_id,array['owner','manager','reception']))
 with check(atl_private.has_role(org_id,property_id,array['owner','manager','reception']));
create function atl_private.record_cash(p uuid,b uuid,expected integer,receipt text,amount_minor bigint)
returns jsonb language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare r atl_private.reservations%rowtype; previous atl_private.cash_receipts%rowtype; k text;
begin
 k:=trim(receipt);
 if k is null or length(k) not between 1 and 120 or amount_minor is null or amount_minor<=0 then raise exception 'invalid receipt'; end if;
 select * into r from atl_private.reservations where id=b and property_id=p for update;
 if not found or not atl_private.has_role(r.org_id,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 select * into previous from atl_private.cash_receipts where property_id=p and receipt_key=k;
 if found then
  if previous.reservation_id<>b or previous.amount<>amount_minor then raise exception 'receipt conflict'; end if;
  return jsonb_build_object('bookingId',b,'paid',r.paid,'total',r.total,'version',r.version,'replayed',true);
 end if;
 if r.version<>expected or r.status not in ('confirmed','completed') or amount_minor>r.total-r.paid then raise exception 'payment conflict'; end if;
 -- A duplicate receipt racing another reservation rolls back the transaction.
 insert into atl_private.cash_receipts(org_id,property_id,reservation_id,receipt_key,amount,recorded_by)
 values(r.org_id,p,b,k,amount_minor,atl_private.actor_id());
 update atl_private.reservations set paid=paid+amount_minor,version=version+1 where id=b returning * into r;
 return jsonb_build_object('bookingId',b,'paid',r.paid,'total',r.total,'version',r.version,'replayed',false);
end $$;
revoke all on function atl_private.record_cash(uuid,uuid,integer,text,bigint) from public;
create function atl_private.check_in_reserved_room(p uuid,b uuid,room uuid,expected integer,ends timestamptz)
returns uuid language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare r atl_private.reservations%rowtype; rm atl_private.rooms%rowtype; tz text; stay uuid;
begin
 select * into r from atl_private.reservations where id=b and property_id=p for update;
 if not found or not atl_private.has_role(r.org_id,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 if r.status<>'confirmed' or exists(select 1 from atl_private.stays where reservation_id=b) then raise exception 'booking conflict'; end if;
 select timezone into tz from atl_private.properties where id=p;
 if ends is null or ends<=now() or (now() at time zone tz)::date<>r.arrival or (ends at time zone tz)::date<>r.departure then raise exception 'stay dates conflict'; end if;
 select * into rm from atl_private.rooms where id=room and org_id=r.org_id and property_id=p and room_type_id=r.room_type_id for update;
 if not found or rm.version<>expected or rm.readiness<>'ready' then raise exception 'room conflict'; end if;
 if (select count(*) from atl_private.room_nights n where n.reservation_id=b and n.room_id=room and n.night>=r.arrival and n.night<r.departure)<>r.departure-r.arrival then raise exception 'allocation conflict'; end if;
 if exists(select 1 from atl_private.service_tasks t where t.room_id=room and t.status in ('requested','assigned','accepted','in_progress')) then raise exception 'active service conflict'; end if;
 insert into atl_private.stays(org_id,property_id,room_id,reservation_id,ends_at) values(r.org_id,p,room,b,ends) returning id into stay;
 update atl_private.rooms set readiness='occupied',version=version+1 where id=room;
 return stay;
end $$;
revoke all on function atl_private.check_in_reserved_room(uuid,uuid,uuid,integer,timestamptz) from public;
commit;
