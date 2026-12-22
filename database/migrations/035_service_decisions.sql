-- Private service desk. Keep the existing order state machine, stay lock and RLS.
begin;
create policy service_desk_log on atl_private.audit_events for insert to atl_operations_executor
 with check(actor_id=atl_private.actor_id() and (
  (action in ('catalog.created','catalog.hidden','catalog.offered') and
   atl_private.has_role(org_id,property_id,array['owner','manager']))
  or (action in ('order.accepted','order.declined','order.fulfilled','order.cancelled') and
   atl_private.has_role(org_id,property_id,array['owner','manager','reception']))));

create function atl_private.service_decision_log() returns trigger
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare event_name text;
begin
 if tg_table_name='service_orders' then
  -- Keep migration 011's reconciliation of accepted work after departure.
  event_name:='order.'||new.status;
 else
  event_name:=case when tg_op='INSERT' then 'catalog.created' when new.active then 'catalog.offered' else 'catalog.hidden' end;
 end if;
 insert into atl_private.audit_events(org_id,property_id,actor_id,action)
 values(new.org_id,new.property_id,atl_private.actor_id(),event_name);
 return new;
end $$;
revoke all on function atl_private.service_decision_log() from public;
create trigger catalog_decision after insert or update of active on atl_private.service_catalog
 for each row execute function atl_private.service_decision_log();
create trigger order_decision after update of status on atl_private.service_orders
 for each row execute function atl_private.service_decision_log();
commit;
