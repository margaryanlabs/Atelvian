-- Candidate PostgreSQL migration; run in a disposable instance before any grants.
begin;
-- Enforce category capacity and currency at booking creation/confirmation.
-- Existing historical records may retain their original currency; new payment
-- mutations must reconcile against the current property currency.
create function atl_private.guard_reservation_integrity() returns trigger
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare cap integer; cur char(3); validate_booking boolean;
begin
 validate_booking := TG_OP='INSERT';
 if TG_OP='UPDATE' then
  validate_booking := new.status='confirmed' and old.status is distinct from new.status
   or new.room_type_id is distinct from old.room_type_id
   or new.guests is distinct from old.guests
   or new.currency is distinct from old.currency;
  if new.paid is distinct from old.paid then
   select currency into cur from atl_private.properties where id=new.property_id;
   if cur is null or cur<>new.currency then raise exception 'currency reconciliation required'; end if;
  end if;
 end if;
 if validate_booking then
  select capacity into cap from atl_private.room_types where id=new.room_type_id and property_id=new.property_id and org_id=new.org_id;
  select currency into cur from atl_private.properties where id=new.property_id and org_id=new.org_id;
  if cap is null or new.guests>cap then raise exception 'capacity conflict'; end if;
  if cur is null or cur<>new.currency then raise exception 'currency reconciliation required'; end if;
 end if;
 return new;
end $$;
revoke all on function atl_private.guard_reservation_integrity() from public;
create trigger reservation_integrity before insert or update on atl_private.reservations
for each row execute function atl_private.guard_reservation_integrity();

create function atl_private.guard_room_night() returns trigger
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare r atl_private.reservations%rowtype;
begin
 select * into r from atl_private.reservations where id=new.reservation_id and property_id=new.property_id and org_id=new.org_id;
 if not found or r.status not in ('requested','confirmed') or new.night<r.arrival or new.night>=r.departure then raise exception 'allocation date conflict'; end if;
 return new;
end $$;
revoke all on function atl_private.guard_room_night() from public;
create trigger room_night_integrity before insert or update on atl_private.room_nights
for each row execute function atl_private.guard_room_night();

alter table atl_private.stays add column checked_out_at timestamptz;
alter table atl_private.stays add constraint stay_checkout_timestamp check(
 (state='active' and checked_out_at is null) or
 (state='checked_out' and checked_out_at is not null and checked_out_at>=checked_in_at)
) not valid;
create policy stay_update on atl_private.stays for update
 using(atl_private.has_role(org_id,property_id,array['owner','manager','reception']))
 with check(atl_private.has_role(org_id,property_id,array['owner','manager','reception']));
create policy management_task_update on atl_private.service_tasks for update
 using(atl_private.has_role(org_id,property_id,array['owner','manager','reception']))
 with check(atl_private.has_role(org_id,property_id,array['owner','manager','reception']));
create policy management_task_insert on atl_private.service_tasks for insert
 with check(atl_private.has_role(org_id,property_id,array['owner','manager','reception']));
-- Preserve original allocation for historical reporting; early checkout requires
-- a separate approved amendment/refund workflow and is deliberately blocked.
create function atl_private.check_out_reserved_room(p uuid,b uuid,expected integer)
returns jsonb language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare r atl_private.reservations%rowtype; s atl_private.stays%rowtype; rm atl_private.rooms%rowtype; tz text; turnaround uuid;
begin
 select * into r from atl_private.reservations where id=b and property_id=p for update;
 if not found or not atl_private.has_role(r.org_id,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 if r.status<>'confirmed' then raise exception 'booking conflict'; end if;
 select timezone into tz from atl_private.properties where id=p;
 if tz is null or (now() at time zone tz)::date<r.departure then raise exception 'early checkout requires reconciliation'; end if;
 select * into s from atl_private.stays where reservation_id=b and property_id=p and state='active' for update;
 if not found then raise exception 'stay conflict'; end if;
 select * into rm from atl_private.rooms where id=s.room_id and property_id=p for update;
 if not found or rm.version is distinct from expected or rm.readiness<>'occupied' then raise exception 'room conflict'; end if;
 if exists(select 1 from atl_private.service_tasks where room_id=rm.id and status='in_progress') then raise exception 'active service conflict'; end if;
 update atl_private.service_tasks set stay_id=null,version=version+1,updated_at=now()
 where stay_id=s.id and kind='maintenance' and status in ('requested','assigned','accepted');
 update atl_private.service_tasks set status='cancelled',version=version+1,updated_at=now()
 where stay_id=s.id and kind<>'maintenance' and status in ('requested','assigned','accepted');
 update atl_private.stays set state='checked_out',dnd=false,checked_out_at=now(),version=version+1 where id=s.id;
 update atl_private.rooms set readiness='dirty',version=version+1 where id=rm.id returning * into rm;
 update atl_private.reservations set status='completed',version=version+1 where id=b returning * into r;
 insert into atl_private.service_tasks(org_id,property_id,room_id,kind)
 values(r.org_id,p,rm.id,'cleaning') returning id into turnaround;
 -- Token table remains deny-all. A future resolver must require active stay and
 -- unexpired token on EVERY access; no usable persistent guest resolver yet.
 return jsonb_build_object('bookingId',b,'stayId',s.id,'roomId',rm.id,'roomVersion',rm.version,'turnaroundTaskId',turnaround,'outstanding',r.total-r.paid);
end $$;
revoke all on function atl_private.check_out_reserved_room(uuid,uuid,integer) from public;
commit;
