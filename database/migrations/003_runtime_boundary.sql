-- Trusted backend context only. Never expose SQL credentials or arbitrary SQL to a client.
-- No runtime role/grants created; deployment must provision a dedicated NOBYPASSRLS role.
begin;
create function atl_private.actor_id() returns uuid language sql stable security invoker set search_path=pg_catalog as $$
 select nullif(current_setting('atelvian.actor_id',true),'')::uuid
$$;
revoke all on function atl_private.actor_id() from public;
create policy membership_self on atl_private.memberships for select using(user_id=atl_private.actor_id());
create function atl_private.has_role(o uuid,p uuid,roles text[]) returns boolean language sql stable security invoker set search_path=pg_catalog,atl_private as $$
 select exists(select 1 from atl_private.memberships m where m.org_id=o and m.user_id=atl_private.actor_id() and (m.property_id=p or (m.role='owner' and m.property_id is null)) and m.role=any(roles))
$$;
revoke all on function atl_private.has_role(uuid,uuid,text[]) from public;
-- No guest or anonymous policy. Sensitive access tokens and preferences remain deny-all.
create policy org_member_read on atl_private.organizations for select using(exists(select 1 from atl_private.memberships m where m.org_id=id and m.user_id=atl_private.actor_id()));
create policy property_member_read on atl_private.properties for select using(atl_private.has_role(org_id,id,array['owner','manager','reception','housekeeping','maintenance','restaurant','accountant']));
do $$ declare t text; begin
 foreach t in array array['room_types','rooms','nightly_rates','reservations','room_nights','stays','service_catalog','service_orders'] loop
  execute format('create policy staff_read on atl_private.%I for select using(atl_private.has_role(org_id,property_id,array[''owner'',''manager'',''reception'']))',t);
 end loop;
 foreach t in array array['site_versions','hotel_facts','geo_observations','audit_events'] loop
  execute format('create policy management_read on atl_private.%I for select using(atl_private.has_role(org_id,property_id,array[''owner'',''manager'']))',t);
 end loop;
end $$;
create policy accountant_reservation_read on atl_private.reservations for select using(atl_private.has_role(org_id,property_id,array['accountant']));
create policy cash_read on atl_private.cash_receipts for select using(atl_private.has_role(org_id,property_id,array['owner','manager','reception','accountant']));
create policy task_read on atl_private.service_tasks for select using(atl_private.has_role(org_id,property_id,array['owner','manager','reception']) or (assigned_to=atl_private.actor_id() and atl_private.has_role(org_id,property_id,array['housekeeping','maintenance'])));
-- Candidate narrowly scoped write policies for trusted transaction executor. Grants withheld.
create policy reservation_update on atl_private.reservations for update using(atl_private.has_role(org_id,property_id,array['owner','manager','reception'])) with check(atl_private.has_role(org_id,property_id,array['owner','manager','reception']));
create policy night_insert on atl_private.room_nights for insert with check(atl_private.has_role(org_id,property_id,array['owner','manager','reception']));
create policy night_delete on atl_private.room_nights for delete using(atl_private.has_role(org_id,property_id,array['owner','manager','reception']));
-- Confirm by locking reservation then selecting a free physical room for all nights.
-- An advisory lock serializes confirmations for a category. Unique nights still reject races.
create function atl_private.confirm_reservation(p uuid,b uuid,expected integer) returns uuid
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare r atl_private.reservations%rowtype; chosen uuid;
begin
 select * into r from atl_private.reservations where id=b and property_id=p for update;
 if not found or not atl_private.has_role(r.org_id,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 if r.status<>'requested' or r.version<>expected then raise exception 'version or state conflict'; end if;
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
revoke all on function atl_private.confirm_reservation(uuid,uuid,integer) from public;
create function atl_private.cancel_unpaid_reservation(p uuid,b uuid,expected integer) returns void
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare r atl_private.reservations%rowtype;
begin
 select * into r from atl_private.reservations where id=b and property_id=p for update;
 if not found or not atl_private.has_role(r.org_id,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 if r.version<>expected or r.status not in ('requested','confirmed') or r.paid<>0 or exists(select 1 from atl_private.stays s where s.reservation_id=b) then raise exception 'cannot cancel'; end if;
 perform pg_advisory_xact_lock(hashtextextended(r.room_type_id::text,0));
 delete from atl_private.room_nights where reservation_id=b;
 update atl_private.reservations set status='cancelled',version=version+1 where id=b;
end $$;
revoke all on function atl_private.cancel_unpaid_reservation(uuid,uuid,integer) from public;
commit;
