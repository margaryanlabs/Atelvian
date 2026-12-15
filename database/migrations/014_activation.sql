-- Activation: list only actor-authorized owner/manager properties.
begin;
create function atl_private.bridge_projects() returns jsonb
language sql stable security invoker set search_path=pg_catalog,atl_private as $$
 select coalesce(jsonb_agg(to_jsonb(q) order by q.name,q.id),'[]'::jsonb)
 from (select p.id,p.name,p.city,p.country,p.room_count as "roomCount"
 from atl_private.properties p
 where atl_private.has_role(p.org_id,p.id,array['owner','manager'])
 order by p.name,p.id limit 200) q
$$;
revoke all on function atl_private.bridge_projects() from public;
grant execute on function atl_private.bridge_projects() to atl_foundation_executor;
commit;
