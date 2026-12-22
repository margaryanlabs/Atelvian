-- UTC instants avoid ambiguous hotel wall times. One half-hour arrival window
-- per worker. Assignment confirms the request, it does not authorize entry.
begin;
alter table atl_private.service_tasks
 add column visit_at timestamptz,
 add column guest_cancelled boolean not null default false,
 add check(visit_at is null or (kind='cleaning' and stay_id is not null and
  visit_at=date_bin(interval '30 minutes',visit_at,timestamptz '2000-01-01 00:00Z'))),
 add check(not guest_cancelled or (visit_at is not null and status='cancelled'));
create unique index worker_visit_window on atl_private.service_tasks(assigned_to,visit_at)
 where visit_at is not null and status in ('assigned','accepted','in_progress');

-- No general guest status write. Only a pre-start appointment in this stay
-- may transition through the cancellation flag.
grant update(guest_cancelled) on atl_private.service_tasks to atl_identity_executor;
create policy guest_visit_cancel on atl_private.service_tasks for update to atl_identity_executor
 using(visit_at is not null and status in ('requested','assigned','accepted') and atl_private.flow_guest_scope(stay_id))
 with check(guest_cancelled and status='cancelled' and atl_private.flow_guest_scope(stay_id));

create function atl_private.cancel_visit_flag() returns trigger
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
begin
 if not new.guest_cancelled or old.guest_cancelled or old.visit_at is null
  or old.status not in ('requested','assigned','accepted') then raise exception 'visit conflict'; end if;
 new.status:='cancelled';
 return new;
end $$;
revoke all on function atl_private.cancel_visit_flag() from public;
create trigger cancel_visit_flag before update of guest_cancelled on atl_private.service_tasks
 for each row execute function atl_private.cancel_visit_flag();

create function atl_private.flow_cancel_visit(p uuid,t uuid,expected integer) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare x atl_private.service_tasks%rowtype;
begin
 select * into x from atl_private.service_tasks where property_id=p and id=t;
 if not found or not atl_private.has_role(x.org_id,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 perform atl_private.flow_lock_room(x.room_id,p);
 update atl_private.service_tasks set status='cancelled',version=version+1,updated_at=clock_timestamp()
  where id=t and property_id=p and version=expected and visit_at is not null and status in ('requested','assigned','accepted')
  returning * into x;
 if not found then raise exception 'visit conflict'; end if;
 return jsonb_build_object('status',x.status,'version',x.version);
end $$;
revoke all on function atl_private.flow_cancel_visit(uuid,uuid,integer) from public;
grant execute on function atl_private.flow_cancel_visit(uuid,uuid,integer) to atl_operations_executor;

-- Managed PG17 checks ownership on replacement. Restore the original role graph immediately.
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('grant atl_flow_guard to %I with inherit true, set true granted by %I',current_user,current_user);
 end if;
end $$;
create or replace function atl_private.flow_task_guard() returns trigger
language plpgsql security definer set search_path=pg_catalog,atl_private as $$
declare s atl_private.stays%rowtype;
begin
 perform 1 from atl_private.rooms where id=new.room_id and property_id=new.property_id for update;
 if not found then raise exception 'room conflict'; end if;
 if new.stay_id is not null and new.status in ('requested','assigned','accepted','in_progress') then
  select * into s from atl_private.stays where id=new.stay_id and room_id=new.room_id and property_id=new.property_id;
  if not found or s.state<>'active' then raise exception 'stay conflict'; end if;
  if new.visit_at is not null then
   if s.dnd or new.visit_at+interval '30 minutes'>s.ends_at
    or new.visit_at+interval '30 minutes'<=clock_timestamp()
    or (new.status='in_progress' and new.visit_at>clock_timestamp())
    or (new.status='requested' and (new.visit_at<=clock_timestamp() or new.visit_at>clock_timestamp()+interval '48 hours'))
   then raise exception 'visit unavailable'; end if;
  end if;
  if new.status='in_progress' and s.dnd then raise exception 'DND active'; end if;
 end if;
 return new;
end $$;

do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('revoke atl_flow_guard from %I granted by %I',current_user,current_user);
 end if;
end $$;

create or replace function atl_private.guest_pulse(h text,action text,arg jsonb) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare snapshot jsonb; items jsonb; item jsonb; stay record; slots jsonb; instant timestamptz;
begin
 -- Reuse FLOW validation, transaction-local guest scope, stay and room locks.
 snapshot:=atl_private.flow_guest(h,'view','{}');
 if action in ('view','schedule') then
  select s.id,s.org_id,s.property_id,s.room_id,s.ends_at,p.timezone into strict stay
   from atl_private.stays s join atl_private.properties p on p.id=s.property_id and p.org_id=s.org_id
   where s.state='active' and atl_private.flow_guest_scope(s.id);
  instant:=clock_timestamp();
  select coalesce(jsonb_agg(extract(epoch from tick)::bigint order by tick),'[]'::jsonb) into slots
   from generate_series(date_bin(interval '30 minutes',instant,timestamptz '2000-01-01 00:00Z')+interval '30 minutes',
    least(instant+interval '48 hours',stay.ends_at-interval '30 minutes'),interval '30 minutes') tick;
 end if;
 if action='schedule' then
  if jsonb_typeof(arg->'slot') is distinct from 'number' or not slots @> jsonb_build_array(arg->'slot')
   then raise exception 'invalid window'; end if;
  insert into atl_private.service_tasks(org_id,property_id,room_id,stay_id,kind,visit_at)
   values(stay.org_id,stay.property_id,stay.room_id,stay.id,'cleaning',to_timestamp((arg->>'slot')::bigint))
   returning jsonb_build_object('id',id,'status',status,'version',version) into item;
  return item;
 elsif action='unschedule' then
  update atl_private.service_tasks set guest_cancelled=true,version=version+1,updated_at=clock_timestamp()
   where id=(arg->>'taskId')::uuid and version=(arg->>'version')::integer and visit_at is not null
    and status in ('requested','assigned','accepted') and atl_private.flow_guest_scope(stay_id)
   returning jsonb_build_object('status',status,'version',version) into item;
  if not found then raise exception 'visit conflict'; end if;
  return item;
 elsif action='recover' then
  -- FLOW has already locked this active stay and room. Use only a task in
  -- its projection. The caller cannot choose the department, room or hotel.
  select value into item from jsonb_array_elements(snapshot->'requests')
   where value->>'id'=arg->>'taskId' and value->'version'=arg->'version' and value->>'status'='completed';
  if item is null or (item->>'kind'='cleaning' and (snapshot#>>'{room,dnd}')::boolean) then
   raise exception 'refresh service';
  end if;
  insert into atl_private.service_tasks(org_id,property_id,room_id,stay_id,kind,recovery_of)
   select t.org_id,t.property_id,t.room_id,t.stay_id,t.kind,t.id
   from atl_private.service_tasks t where t.id=(item->>'id')::uuid and t.status='completed'
    and t.version=(item->>'version')::integer and atl_private.flow_guest_scope(t.stay_id)
   on conflict do nothing returning jsonb_build_object('id',id,'status',status,'version',version) into item;
  if not found then raise exception 'refresh service'; end if;
  return item;
 elsif action='read' then
  select value into item from jsonb_array_elements(snapshot->'requests')
   where value->>'id'=arg->>'taskId' and value->'version'=arg->'version';
  if item is null then raise exception 'refresh inbox'; end if;
  insert into atl_private.guest_reads values((item->>'id')::uuid,item->>'status') on conflict do nothing;
  return '{"read":true}'::jsonb;
 elsif action='view' then
  select coalesce(jsonb_agg(x.value||jsonb_build_object('read',r.task_id is not null,
    'visit',extract(epoch from t.visit_at)::bigint,'guestCancelled',t.guest_cancelled,
    'recovery',t.recovery_of is not null,'followedUp',child.id is not null)
    order by x.pos),'[]'::jsonb) into items
   from jsonb_array_elements(snapshot->'requests') with ordinality x(value,pos)
   join atl_private.service_tasks t on t.id=(x.value->>'id')::uuid
   left join atl_private.service_tasks child on child.recovery_of=t.id and child.stay_id=t.stay_id
   left join atl_private.guest_reads r on r.task_id=(x.value->>'id')::uuid and r.stage=x.value->>'status';
  return jsonb_set(snapshot,'{requests}',items)||jsonb_build_object('timezone',stay.timezone,'slots',slots);
 end if;
 raise exception 'invalid action';
end $$;
create or replace function atl_private.unity_team(p uuid) returns jsonb
language plpgsql stable security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid; n text; mgmt boolean; result jsonb;
begin
 select org_id,name into o,n from atl_private.properties where id=p;
 if not found or not atl_private.has_role(o,p,array['owner','manager','reception','housekeeping','maintenance']) then raise exception 'access denied'; end if;
 mgmt:=atl_private.has_role(o,p,array['owner','manager','reception']);
 select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'kind',q.kind,'status',q.status,'version',q.version,'room',q.label,
  'visit',extract(epoch from q.visit_at)::bigint,'guestCancelled',q.guest_cancelled,'recovery',q.recovery_of is not null,'handedOver',q.handed_over_at is not null,
  'assignedTo',case when mgmt and q.status in ('assigned','accepted') then q.assigned_to end,
  'assignedToMe',coalesce(q.assigned_to=atl_private.actor_id(),false)) order by (q.status in ('completed','cancelled')),
  case when q.status not in ('completed','cancelled') then q.created_at end,
  q.created_at desc,q.id),'[]'::jsonb) into result
 from (select t.id,t.kind,t.status,t.version,t.assigned_to,t.handed_over_at,t.visit_at,t.guest_cancelled,t.recovery_of,t.created_at,r.label
 from atl_private.service_tasks t join atl_private.rooms r on r.id=t.room_id and r.property_id=t.property_id and r.org_id=t.org_id
 where t.property_id=p and (mgmt or t.assigned_to=atl_private.actor_id())
 order by (t.status in ('completed','cancelled')),
  case when t.status not in ('completed','cancelled') then t.created_at end,
  t.created_at desc,t.id limit 500) q;
 return jsonb_build_object('propertyId',p,'name',n,'timezone',(select timezone from atl_private.properties where id=p),
  'now',extract(epoch from statement_timestamp())::bigint,'scope',case when mgmt then 'property' else 'assigned_tasks' end,'tasks',result,'workers',case when mgmt then atl_private.unity_workers(o,p) else '[]'::jsonb end);
end $$;

create or replace function atl_private.synapse_pulse(p uuid) returns jsonb
language plpgsql stable security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid; management boolean; clock timestamptz:=statement_timestamp(); result jsonb;
begin
 select org_id into o from atl_private.properties where id=p;
 if not found or not atl_private.has_role(o,p,array['owner','manager','reception','housekeeping','maintenance']) then raise exception 'access denied'; end if;
 management:=atl_private.has_role(o,p,array['owner','manager','reception']);
 with rows as (
 select *,case kind when 'cleaning' then 45 when 'towels' then 15 else 60 end as target,
 extract(epoch from (completed_at-coalesce(visit_at,created_at)))/60 as duration,
 extract(epoch from (clock-coalesce(visit_at,created_at)))/60 as elapsed
 from atl_private.service_tasks where property_id=p
 ), agg as (
 select count(*) as total,
 count(*) filter(where status in ('requested','assigned','accepted','in_progress')) as open,
 count(*) filter(where status in ('requested','assigned','accepted','in_progress') and elapsed>target) as overdue,
 count(*) filter(where status='completed') as completed,
 count(*) filter(where status='cancelled') as cancelled,
 count(*) filter(where status='completed' and duration>=0) as measured,
 round(avg(duration) filter(where status='completed' and duration>=0),1) as mean_minutes,
 count(*) filter(where status='completed' and duration>=0 and duration<=target) as within_target,
 count(rating) filter(where status='completed') as ratings,
 round(avg(rating) filter(where status='completed'),1) as mean_rating
 from rows
 )
 select jsonb_build_object('scope',case when management then 'property' else 'assigned_tasks' end,'asOf',clock,'targets',jsonb_build_object('cleaning',45,'towels',15,'maintenance',60),'summary',jsonb_build_object('total',total,'open',open,'overdue',overdue,'completed',completed,'cancelled',cancelled,'measuredCompletions',measured,'meanCompletionMinutes',mean_minutes,'withinTarget',within_target,'ratingCount',ratings,'meanRating',mean_rating))
 into result from agg;
 return result;
end $$;
commit;
