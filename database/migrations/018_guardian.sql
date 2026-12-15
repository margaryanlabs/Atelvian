-- GUARDIAN: active-stay scope and explicit checkout revocation.
-- Trusted executor roles only. Apply after disposable PostgreSQL acceptance.
begin;
create or replace function atl_private.flow_guest_scope(s uuid) returns boolean
language sql volatile security invoker set search_path=pg_catalog,atl_private as $$
 select exists(
  select 1 from atl_private.stay_access a join atl_private.stays st
   on st.id=a.stay_id and st.org_id=a.org_id and st.property_id=a.property_id
  where a.stay_id=s and a.token_hash=current_setting('atelvian.guest_hash',true)
   and a.revoked_at is null and a.expires_at>clock_timestamp()
   and st.state='active' and st.ends_at>clock_timestamp()
 )
$$;
-- Existing NOLOGIN retention role, no capability issued to a browser or operations executor.
grant select(stay_id,revoked_at),update(revoked_at) on atl_private.stay_access to atl_retention_executor;
create policy guardian_retention_read on atl_private.stay_access for select to atl_retention_executor using(true);
create policy guardian_retention_update on atl_private.stay_access for update to atl_retention_executor using(true) with check(revoked_at is not null);
create function atl_private.guardian_checkout_revoke() returns trigger
language plpgsql security definer set search_path=pg_catalog,atl_private as $$
begin
 if old.state='active' and new.state='checked_out' then
  update atl_private.stay_access set revoked_at=clock_timestamp() where stay_id=new.id and revoked_at is null;
 end if;
 return new;
end $$;
grant create on schema atl_private to atl_retention_executor;
-- Temporary managed-PostgreSQL migration administrator membership only.
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('grant %I to %I with inherit true, set true granted by %I','atl_retention_executor',current_user,current_user);
 end if;
end $$;
alter function atl_private.guardian_checkout_revoke() owner to atl_retention_executor;
revoke create on schema atl_private from atl_retention_executor;
revoke all on function atl_private.guardian_checkout_revoke() from public;
create trigger guardian_checkout_revoke after update of state on atl_private.stays for each row execute function atl_private.guardian_checkout_revoke();
create or replace function atl_private.check_out_reserved_room(p uuid,b uuid,expected integer)
returns jsonb language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare r atl_private.reservations%rowtype; s atl_private.stays%rowtype; rm atl_private.rooms%rowtype; tz text; turnaround uuid; sid uuid;
begin
 select * into r from atl_private.reservations where id=b and property_id=p for update;
 if not found or not atl_private.has_role(r.org_id,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 if r.status<>'confirmed' then raise exception 'booking conflict'; end if;
 select timezone into tz from atl_private.properties where id=p;
 if tz is null or (now() at time zone tz)::date<r.departure then raise exception 'early checkout requires reconciliation'; end if;
 select id into sid from atl_private.stays where reservation_id=b and property_id=p and state='active';
 if not found then raise exception 'stay conflict'; end if;
 -- Same stay advisory lock as issuance, rotation, revocation and guest actions.
 perform pg_advisory_xact_lock(hashtextextended('stay:'||sid::text,0));
 select * into s from atl_private.stays where id=sid and reservation_id=b and property_id=p and state='active' for update;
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
 -- Checkout trigger revokes all surviving stay capabilities in this transaction.
 return jsonb_build_object('bookingId',b,'stayId',s.id,'roomId',rm.id,'roomVersion',rm.version,'turnaroundTaskId',turnaround,'outstanding',r.total-r.paid);
end $$;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('revoke %I from %I granted by %I','atl_retention_executor',current_user,current_user);
 end if;
end $$;
commit;
