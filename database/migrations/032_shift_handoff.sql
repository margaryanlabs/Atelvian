-- An incoming worker must accept before starting. Never interrupt work in progress.
begin;
alter table atl_private.service_tasks add column handed_over_at timestamptz;
create policy handoff_log on atl_private.audit_events for insert to atl_operations_executor
 with check(actor_id=atl_private.actor_id() and action='task.handoff'
 and atl_private.has_role(org_id,property_id,array['owner','manager','reception']));

create function atl_private.flow_handoff(p uuid,t uuid,w uuid,expected integer) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare x atl_private.service_tasks%rowtype; instant timestamptz;
begin
 select * into x from atl_private.service_tasks where id=t and property_id=p;
 if not found or not atl_private.has_role(x.org_id,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 perform atl_private.flow_lock_room(x.room_id,p);
 select * into x from atl_private.service_tasks where id=t and property_id=p for update;
 if not found or not atl_private.flow_can_assign(x.org_id,p,w,case when x.kind='maintenance' then 'maintenance' else 'housekeeping' end)
 then raise exception 'access denied'; end if;
 if x.status not in ('assigned','accepted') or x.started_at is not null or x.version is distinct from expected or x.assigned_to=w
 then raise exception 'task conflict'; end if;
 instant:=clock_timestamp();
 update atl_private.service_tasks set assigned_to=w,status='assigned',assigned_at=instant,
  handed_over_at=instant,updated_at=instant,version=version+1 where id=t returning * into strict x;
 insert into atl_private.audit_events(org_id,property_id,actor_id,action)
 values(x.org_id,p,atl_private.actor_id(),'task.handoff');
 return jsonb_build_object('id',x.id,'version',x.version,'status',x.status);
end $$;
revoke all on function atl_private.flow_handoff(uuid,uuid,uuid,integer) from public;
grant execute on function atl_private.flow_handoff(uuid,uuid,uuid,integer) to atl_operations_executor;

create or replace function atl_private.unity_team(p uuid) returns jsonb
language plpgsql stable security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid; n text; mgmt boolean; result jsonb;
begin
 select org_id,name into o,n from atl_private.properties where id=p;
 if not found or not atl_private.has_role(o,p,array['owner','manager','reception','housekeeping','maintenance']) then raise exception 'access denied'; end if;
 mgmt:=atl_private.has_role(o,p,array['owner','manager','reception']);
 select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'kind',q.kind,'status',q.status,'version',q.version,'room',q.label,'handedOver',q.handed_over_at is not null,
  'assignedTo',case when mgmt and q.status in ('assigned','accepted') then q.assigned_to end,
  'assignedToMe',coalesce(q.assigned_to=atl_private.actor_id(),false)) order by (q.status in ('completed','cancelled')),
  case when q.status not in ('completed','cancelled') then q.created_at end,
  q.created_at desc,q.id),'[]'::jsonb) into result
 from (select t.id,t.kind,t.status,t.version,t.assigned_to,t.handed_over_at,t.created_at,r.label
 from atl_private.service_tasks t join atl_private.rooms r on r.id=t.room_id and r.property_id=t.property_id and r.org_id=t.org_id
 where t.property_id=p and (mgmt or t.assigned_to=atl_private.actor_id())
 order by (t.status in ('completed','cancelled')),
  case when t.status not in ('completed','cancelled') then t.created_at end,
  t.created_at desc,t.id limit 500) q;
 return jsonb_build_object('propertyId',p,'name',n,'scope',case when mgmt then 'property' else 'assigned_tasks' end,'tasks',result,'workers',case when mgmt then atl_private.unity_workers(o,p) else '[]'::jsonb end);
end $$;
commit;
