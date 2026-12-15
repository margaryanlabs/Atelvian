-- Candidate, privileged disposable cluster only. No browser or login grants.
begin;
alter table atl_private.service_tasks add column assigned_at timestamptz;
alter table atl_private.service_tasks add column started_at timestamptz;
alter table atl_private.service_tasks add column completed_at timestamptz;
-- Small privileged lookup role: only the fixed function exposes a boolean.
create role atl_staff_directory nologin noinherit nobypassrls;
-- PostgreSQL 16+ managed migration administrator needs temporary ownership-transfer privileges.
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('grant %I to %I with inherit true, set true granted by %I','atl_staff_directory',current_user,current_user);
 end if;
end $$;
grant usage,create on schema atl_private to atl_staff_directory;
grant select on atl_private.memberships to atl_staff_directory;
grant execute on function atl_private.actor_id() to atl_staff_directory;
create policy directory_lookup on atl_private.memberships for select to atl_staff_directory using(true);
create function atl_private.flow_can_assign(o uuid,p uuid,w uuid,department text) returns boolean
language sql stable security definer set search_path=pg_catalog,atl_private as $$
 select department in ('housekeeping','maintenance') and
 exists(select 1 from atl_private.memberships m where m.org_id=o and m.user_id=atl_private.actor_id() and (m.role='owner' and m.property_id is null or m.role in ('manager','reception') and m.property_id=p))
 and exists(select 1 from atl_private.memberships m where m.org_id=o and m.user_id=w and m.property_id=p and m.role=department)
$$;
alter function atl_private.flow_can_assign(uuid,uuid,uuid,text) owner to atl_staff_directory;
revoke create on schema atl_private from atl_staff_directory;
revoke all on function atl_private.flow_can_assign(uuid,uuid,uuid,text) from public;
grant execute on function atl_private.flow_can_assign(uuid,uuid,uuid,text) to atl_operations_executor;
create policy flow_worker_task_update on atl_private.service_tasks for update to atl_operations_executor
 using(assigned_to=atl_private.actor_id() and atl_private.has_role(org_id,property_id,array[case when kind='maintenance' then 'maintenance' else 'housekeeping' end]))
 with check(assigned_to=atl_private.actor_id() and atl_private.has_role(org_id,property_id,array[case when kind='maintenance' then 'maintenance' else 'housekeeping' end]));
create policy flow_worker_room_read on atl_private.rooms for select to atl_operations_executor using(
 exists(select 1 from atl_private.service_tasks t where t.room_id=rooms.id and t.assigned_to=atl_private.actor_id() and atl_private.has_role(t.org_id,t.property_id,array['housekeeping','maintenance'])));
create policy flow_worker_room_update on atl_private.rooms for update to atl_operations_executor using(
 exists(select 1 from atl_private.service_tasks t where t.room_id=rooms.id and t.assigned_to=atl_private.actor_id() and t.kind='cleaning' and t.status='in_progress' and t.stay_id is null and atl_private.has_role(t.org_id,t.property_id,array['housekeeping'])))
 with check(readiness='inspection_required' and exists(select 1 from atl_private.service_tasks t where t.room_id=rooms.id and t.assigned_to=atl_private.actor_id() and t.kind='cleaning' and t.status='in_progress' and t.stay_id is null and atl_private.has_role(t.org_id,t.property_id,array['housekeeping'])));
create function atl_private.flow_assign(p uuid,t uuid,w uuid,expected integer) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare x atl_private.service_tasks%rowtype;
begin
 select * into x from atl_private.service_tasks where id=t and property_id=p;
 if not found or not atl_private.flow_can_assign(x.org_id,p,w,case when x.kind='maintenance' then 'maintenance' else 'housekeeping' end) then raise exception 'access denied'; end if;
 perform atl_private.flow_lock_room(x.room_id,p);
 select * into x from atl_private.service_tasks where id=t and property_id=p for update;
 if not found then raise exception 'access denied'; end if;
 if x.version is distinct from expected or x.status<>'requested' then raise exception 'task conflict'; end if;
 update atl_private.service_tasks set assigned_to=w,status='assigned',assigned_at=clock_timestamp(),updated_at=clock_timestamp(),version=version+1 where id=t returning * into x;
 return to_jsonb(x);
end $$;
create function atl_private.flow_advance(p uuid,t uuid,expected integer,next_status text) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare x atl_private.service_tasks%rowtype; rm atl_private.rooms%rowtype;
begin
 select * into x from atl_private.service_tasks where id=t and property_id=p;
 if not found or x.assigned_to is distinct from atl_private.actor_id() or not atl_private.has_role(x.org_id,p,array[case when x.kind='maintenance' then 'maintenance' else 'housekeeping' end]) then raise exception 'access denied'; end if;
 -- All task transition and checkout paths share the physical room lock.
 perform atl_private.flow_lock_room(x.room_id,p);
 select * into x from atl_private.service_tasks where id=t and property_id=p for update;
 if not found or x.assigned_to is distinct from atl_private.actor_id() then raise exception 'access denied'; end if;
 if x.version is distinct from expected or next_status is distinct from (case x.status when 'assigned' then 'accepted' when 'accepted' then 'in_progress' when 'in_progress' then 'completed' else null end) or next_status is null then raise exception 'task conflict'; end if;
 -- Workers are not granted stay reads. A trigger below verifies current stay/DND
 -- through the narrowly privileged guard role while the room is locked.
 if next_status='completed' and x.kind='cleaning' and x.stay_id is null then
  update atl_private.rooms set readiness='inspection_required',version=version+1 where id=x.room_id and readiness='dirty';
  if not found then raise exception 'room conflict'; end if;
 end if;
 update atl_private.service_tasks set status=next_status,version=version+1,updated_at=clock_timestamp(),
 started_at=case when next_status='in_progress' then clock_timestamp() else started_at end,
 completed_at=case when next_status='completed' then clock_timestamp() else completed_at end where id=t returning * into x;
 return to_jsonb(x);
end $$;
-- Explicit synchronization shared with checkout, inspection and guest requests.
-- Narrow guard role is only used by trigger; no client access.
create role atl_flow_guard nologin noinherit nobypassrls;
-- PostgreSQL 16+ managed migration administrator needs temporary ownership-transfer privileges.
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('grant %I to %I with inherit true, set true granted by %I','atl_flow_guard',current_user,current_user);
 end if;
end $$;
grant usage,create on schema atl_private to atl_flow_guard;
grant select on atl_private.rooms,atl_private.stays,atl_private.memberships,atl_private.stay_access,atl_private.service_tasks to atl_flow_guard;
grant execute on function atl_private.actor_id() to atl_flow_guard;
create policy flow_guard_memberships on atl_private.memberships for select to atl_flow_guard using(true);
create policy flow_guard_access on atl_private.stay_access for select to atl_flow_guard using(true);
create policy flow_guard_tasks on atl_private.service_tasks for select to atl_flow_guard using(true);
grant update(version) on atl_private.rooms to atl_flow_guard;
create policy flow_guard_rooms on atl_private.rooms for select to atl_flow_guard using(true);
create policy flow_guard_room_lock on atl_private.rooms for update to atl_flow_guard using(true) with check(true);
create policy flow_guard_stays on atl_private.stays for select to atl_flow_guard using(true);
create function atl_private.flow_task_guard() returns trigger
language plpgsql security definer set search_path=pg_catalog,atl_private as $$
declare s atl_private.stays%rowtype;
begin
 perform 1 from atl_private.rooms where id=new.room_id and property_id=new.property_id for update;
 if not found then raise exception 'room conflict'; end if;
 if new.stay_id is not null and new.status in ('requested','assigned','accepted','in_progress') then
  select * into s from atl_private.stays where id=new.stay_id and room_id=new.room_id and property_id=new.property_id;
  if not found or s.state<>'active' then raise exception 'stay conflict'; end if;
  if new.status='in_progress' and s.dnd then raise exception 'DND active'; end if;
 end if;
 return new;
end $$;
alter function atl_private.flow_task_guard() owner to atl_flow_guard;
revoke create on schema atl_private from atl_flow_guard;
revoke all on function atl_private.flow_task_guard() from public;
create trigger flow_task_guard before insert or update on atl_private.service_tasks for each row execute function atl_private.flow_task_guard();
create function atl_private.flow_lock_room(r uuid,p uuid) returns void
language plpgsql security definer set search_path=pg_catalog,atl_private as $$
begin
 perform 1 from atl_private.rooms rm where rm.id=r and rm.property_id=p and (
 exists(select 1 from atl_private.memberships m where m.org_id=rm.org_id and m.user_id=atl_private.actor_id() and (m.role='owner' and m.property_id is null or m.role in ('manager','reception') and m.property_id=p))
 or exists(select 1 from atl_private.service_tasks t join atl_private.memberships m on m.org_id=t.org_id and m.user_id=t.assigned_to and m.property_id=t.property_id where t.room_id=r and t.assigned_to=atl_private.actor_id() and m.role=case when t.kind='maintenance' then 'maintenance' else 'housekeeping' end)
 or exists(select 1 from atl_private.stays s join atl_private.stay_access a on a.stay_id=s.id where s.room_id=r and s.state='active' and s.ends_at>clock_timestamp() and a.token_hash=current_setting('atelvian.guest_hash',true) and a.revoked_at is null and a.expires_at>clock_timestamp())
 ) for update;
 if not found then raise exception 'room conflict'; end if;
end $$;
grant create on schema atl_private to atl_flow_guard;
alter function atl_private.flow_lock_room(uuid,uuid) owner to atl_flow_guard;
revoke create on schema atl_private from atl_flow_guard;
revoke all on function atl_private.flow_lock_room(uuid,uuid) from public;
grant execute on function atl_private.flow_lock_room(uuid,uuid) to atl_identity_executor,atl_operations_executor;
create function atl_private.flow_staff_list(p uuid) returns jsonb
language plpgsql stable security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid;
begin
 select org_id into o from atl_private.properties where id=p;
 if not found or not atl_private.has_role(o,p,array['owner','manager','reception','housekeeping','maintenance']) then raise exception 'access denied'; end if;
 return coalesce((select jsonb_agg(to_jsonb(t) order by t.created_at desc,t.id) from (select * from atl_private.service_tasks where property_id=p order by created_at desc,id limit 500) t),'[]'::jsonb);
end $$;
revoke all on function atl_private.flow_assign(uuid,uuid,uuid,integer),atl_private.flow_advance(uuid,uuid,integer,text),atl_private.flow_staff_list(uuid) from public;
grant execute on function atl_private.flow_assign(uuid,uuid,uuid,integer),atl_private.flow_advance(uuid,uuid,integer,text),atl_private.flow_staff_list(uuid) to atl_operations_executor;

-- Guest operations run via the existing trusted identity role; hash never sent
-- to browser or returned. Policies scope room and task access to the current token.
grant select(room_id,dnd,version) on atl_private.stays to atl_identity_executor;
grant update(dnd,version) on atl_private.stays to atl_identity_executor;
grant select on atl_private.rooms,atl_private.service_tasks to atl_identity_executor;
grant insert on atl_private.service_tasks to atl_identity_executor;
grant update(rating,version,updated_at) on atl_private.service_tasks to atl_identity_executor;
create function atl_private.flow_guest_scope(s uuid) returns boolean
language sql volatile security invoker set search_path=pg_catalog,atl_private as $$
 select exists(select 1 from atl_private.stay_access a where a.stay_id=s and a.token_hash=current_setting('atelvian.guest_hash',true) and a.revoked_at is null and a.expires_at>clock_timestamp())
$$;
revoke all on function atl_private.flow_guest_scope(uuid) from public;
grant execute on function atl_private.flow_guest_scope(uuid) to atl_identity_executor;
create policy flow_guest_stay_update on atl_private.stays for update to atl_identity_executor using(state='active' and atl_private.flow_guest_scope(id)) with check(state='active' and atl_private.flow_guest_scope(id));
create policy flow_guest_rooms on atl_private.rooms for select to atl_identity_executor using(exists(select 1 from atl_private.stays s where s.room_id=rooms.id and s.state='active' and atl_private.flow_guest_scope(s.id)));
create policy flow_guest_tasks on atl_private.service_tasks for select to atl_identity_executor using(atl_private.flow_guest_scope(stay_id));
create policy flow_guest_task_insert on atl_private.service_tasks for insert to atl_identity_executor with check(status='requested' and assigned_to is null and rating is null and atl_private.flow_guest_scope(stay_id));
create policy flow_guest_task_rate on atl_private.service_tasks for update to atl_identity_executor using(status='completed' and rating is null and atl_private.flow_guest_scope(stay_id)) with check(status='completed' and rating between 1 and 5 and atl_private.flow_guest_scope(stay_id));
create function atl_private.flow_guest(h text,action text,arg jsonb) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare sid uuid; s record; task_id uuid; result jsonb; k text;
begin
 if h is null or h !~ '^[0-9a-f]{64}$' then raise exception 'access denied'; end if;
 perform set_config('atelvian.guest_hash',h,true);
 select stay_id into sid from atl_private.stay_access where token_hash=h;
 if not found then raise exception 'access denied'; end if;
 perform pg_advisory_xact_lock(hashtextextended('stay:'||sid::text,0));
 select id,org_id,property_id,room_id,state,ends_at,dnd,version into s from atl_private.stays where id=sid for update;
 if not found or s.state<>'active' or s.ends_at<=clock_timestamp() or not atl_private.flow_guest_scope(sid) then raise exception 'access denied'; end if;
 perform atl_private.flow_lock_room(s.room_id,s.property_id);
 if action='view' then
  select jsonb_build_object('room',jsonb_build_object('label',r.label,'dnd',s.dnd,'version',s.version),'requests',coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'kind',t.kind,'status',t.status,'version',t.version,'rating',t.rating) order by t.created_at desc) from atl_private.service_tasks t where t.stay_id=sid),'[]'::jsonb)) into result from atl_private.rooms r where r.id=s.room_id;
 elsif action='request' then
  k:=arg->>'kind';
  if k is null or k not in ('cleaning','towels','maintenance') or (s.dnd and k='cleaning') then raise exception 'invalid request'; end if;
  insert into atl_private.service_tasks(org_id,property_id,room_id,stay_id,kind) values(s.org_id,s.property_id,s.room_id,sid,k) returning id into task_id;
  result:=jsonb_build_object('id',task_id,'status','requested','version',1);
 elsif action='dnd' then
  if jsonb_typeof(arg->'enabled') is distinct from 'boolean' or (arg->>'version')::integer is distinct from s.version then raise exception 'version or input conflict'; end if;
  if (arg->>'enabled')::boolean and exists(select 1 from atl_private.service_tasks where stay_id=sid and status='in_progress') then raise exception 'active service conflict'; end if;
  update atl_private.stays set dnd=(arg->>'enabled')::boolean,version=version+1 where id=sid;
  result:=jsonb_build_object('dnd',(arg->>'enabled')::boolean,'version',s.version+1);
 elsif action='rate' then
  update atl_private.service_tasks set rating=(arg->>'rating')::integer,version=version+1,updated_at=clock_timestamp()
   where id=(arg->>'taskId')::uuid and stay_id=sid and status='completed' and rating is null and version=(arg->>'version')::integer
   returning jsonb_build_object('rating',rating,'version',version) into result;
  if not found then raise exception 'rating conflict'; end if;
 else raise exception 'access denied';
 end if;
 return result;
end $$;
revoke all on function atl_private.flow_guest(text,text,jsonb) from public;
grant execute on function atl_private.flow_guest(text,text,jsonb) to atl_identity_executor;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('revoke %I from %I granted by %I','atl_staff_directory',current_user,current_user);
 end if;
end $$;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('revoke %I from %I granted by %I','atl_flow_guard',current_user,current_user);
 end if;
end $$;
commit;
