-- Private desk price correction. Only the catalogue row changes, never a placed order.
begin;
create policy catalogue_price_log on atl_private.audit_events for insert to atl_operations_executor
 with check(actor_id=atl_private.actor_id() and action='catalog.repriced' and
  atl_private.has_role(org_id,property_id,array['owner','manager']));

create function atl_private.aurora_price(p uuid,s uuid,v integer,price bigint) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare item atl_private.service_catalog%rowtype;
begin
 if price is null or price not between 0 and 100000000 then raise exception 'invalid price'; end if;
 update atl_private.service_catalog
 set unit_price=price,version=version+1
 where property_id=p and id=s and version=v and unit_price<>price
  and atl_private.has_role(org_id,p,array['owner','manager'])
 returning * into item;
 if not found then raise exception 'catalogue conflict'; end if;
 insert into atl_private.audit_events(org_id,property_id,actor_id,action)
 values(item.org_id,p,atl_private.actor_id(),'catalog.repriced');
 return jsonb_build_object('id',item.id,'version',item.version,'unitPrice',item.unit_price);
end $$;
revoke all on function atl_private.aurora_price(uuid,uuid,integer,bigint) from public;
grant execute on function atl_private.aurora_price(uuid,uuid,integer,bigint) to atl_operations_executor;
commit;
