-- UNITY: scoped operational projection, no new guest or staff credential issuer.
begin;
create function atl_private.unity_workers(o uuid,p uuid) returns jsonb
language sql stable security definer set search_path=pg_catalog,atl_private as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',m.user_id,'role',m.role) order by m.role,m.user_id),'[]'::jsonb)
 from atl_private.memberships m
 where m.org_id=o and m.property_id=p and m.role in ('housekeeping','maintenance')
 and exists(select 1 from atl_private.memberships a where a.org_id=o and a.user_id=atl_private.actor_id() and ((a.role='owner' and a.property_id is null) or (a.role in ('manager','reception') and a.property_id=p)))
$$;
grant create on schema atl_private to atl_staff_directory;
-- Temporary managed-PostgreSQL migration administrator membership only.
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('grant %I to %I with inherit true, set true granted by %I','atl_staff_directory',current_user,current_user);
 end if;
end $$;
alter function atl_private.unity_workers(uuid,uuid) owner to atl_staff_directory;
revoke create on schema atl_private from atl_staff_directory;
revoke all on function atl_private.unity_workers(uuid,uuid) from public;
grant execute on function atl_private.unity_workers(uuid,uuid) to atl_operations_executor;
create function atl_private.unity_team(p uuid) returns jsonb
language plpgsql stable security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid; n text; mgmt boolean; result jsonb;
begin
 select org_id,name into o,n from atl_private.properties where id=p;
 if not found or not atl_private.has_role(o,p,array['owner','manager','reception','housekeeping','maintenance']) then raise exception 'access denied'; end if;
 mgmt:=atl_private.has_role(o,p,array['owner','manager','reception']);
 select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'kind',q.kind,'status',q.status,'version',q.version,'room',q.label,'assignedToMe',coalesce(q.assigned_to=atl_private.actor_id(),false)) order by q.created_at desc,q.id),'[]'::jsonb) into result
 from (select t.id,t.kind,t.status,t.version,t.assigned_to,t.created_at,r.label
 from atl_private.service_tasks t join atl_private.rooms r on r.id=t.room_id and r.property_id=t.property_id and r.org_id=t.org_id
 where t.property_id=p and (mgmt or t.assigned_to=atl_private.actor_id())
 order by t.created_at desc,t.id limit 500) q;
 return jsonb_build_object('propertyId',p,'name',n,'scope',case when mgmt then 'property' else 'assigned_tasks' end,'tasks',result,'workers',case when mgmt then atl_private.unity_workers(o,p) else '[]'::jsonb end);
end $$;
revoke all on function atl_private.unity_team(uuid) from public;
grant execute on function atl_private.unity_team(uuid) to atl_operations_executor;
-- Team list includes only roles supported by unity_team, not accountant/restaurant.
create function atl_private.unity_properties() returns jsonb
language sql stable security invoker set search_path=pg_catalog,atl_private as $$
 select coalesce(jsonb_agg(to_jsonb(q) order by q.name,q.id),'[]'::jsonb)
 from (select p.id,p.name,p.city from atl_private.properties p
 where atl_private.has_role(p.org_id,p.id,array['owner','manager','reception','housekeeping','maintenance'])
 order by p.name,p.id limit 200) q
$$;
revoke all on function atl_private.unity_properties() from public;
grant execute on function atl_private.unity_properties() to atl_foundation_executor;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('revoke %I from %I granted by %I','atl_staff_directory',current_user,current_user);
 end if;
end $$;
commit;
