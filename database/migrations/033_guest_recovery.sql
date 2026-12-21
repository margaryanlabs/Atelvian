-- Preserve completion and rating. Each unresolved visit can have one follow-up.
begin;
alter table atl_private.service_tasks add column recovery_of uuid unique references atl_private.service_tasks(id);

create or replace function atl_private.guest_pulse(h text,action text,arg jsonb) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare snapshot jsonb; items jsonb; item jsonb;
begin
 -- Reuse FLOW validation, transaction-local guest scope, stay and room locks.
 snapshot:=atl_private.flow_guest(h,'view','{}');
 if action='recover' then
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
    'recovery',t.recovery_of is not null,'followedUp',child.id is not null)
    order by x.pos),'[]'::jsonb) into items
   from jsonb_array_elements(snapshot->'requests') with ordinality x(value,pos)
   join atl_private.service_tasks t on t.id=(x.value->>'id')::uuid
   left join atl_private.service_tasks child on child.recovery_of=t.id and child.stay_id=t.stay_id
   left join atl_private.guest_reads r on r.task_id=(x.value->>'id')::uuid and r.stage=x.value->>'status';
  return jsonb_set(snapshot,'{requests}',items);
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
 select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'kind',q.kind,'status',q.status,'version',q.version,'room',q.label,'recovery',q.recovery_of is not null,'handedOver',q.handed_over_at is not null,
  'assignedTo',case when mgmt and q.status in ('assigned','accepted') then q.assigned_to end,
  'assignedToMe',coalesce(q.assigned_to=atl_private.actor_id(),false)) order by (q.status in ('completed','cancelled')),
  case when q.status not in ('completed','cancelled') then q.created_at end,
  q.created_at desc,q.id),'[]'::jsonb) into result
 from (select t.id,t.kind,t.status,t.version,t.assigned_to,t.handed_over_at,t.recovery_of,t.created_at,r.label
 from atl_private.service_tasks t join atl_private.rooms r on r.id=t.room_id and r.property_id=t.property_id and r.org_id=t.org_id
 where t.property_id=p and (mgmt or t.assigned_to=atl_private.actor_id())
 order by (t.status in ('completed','cancelled')),
  case when t.status not in ('completed','cancelled') then t.created_at end,
  t.created_at desc,t.id limit 500) q;
 return jsonb_build_object('propertyId',p,'name',n,'scope',case when mgmt then 'property' else 'assigned_tasks' end,'tasks',result,'workers',case when mgmt then atl_private.unity_workers(o,p) else '[]'::jsonb end);
end $$;
commit;
