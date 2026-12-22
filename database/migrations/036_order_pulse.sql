-- One receipt per order version. Reuse the authenticated order window and stay lock.
begin;
create table atl_private.order_reads(
 order_id uuid references atl_private.service_orders(id) on delete cascade,
 revision integer check(revision>1),
 primary key(order_id,revision)
);
alter table atl_private.order_reads enable row level security;
alter table atl_private.order_reads force row level security;
revoke all on atl_private.order_reads from public;
grant select,insert on atl_private.order_reads to atl_identity_executor;
create policy current_order_read on atl_private.order_reads to atl_identity_executor
 using(exists(select 1 from atl_private.service_orders o
  where o.id=order_id and o.version=revision and o.status<>'requested'
   and atl_private.flow_guest_scope(o.stay_id)));

create function atl_private.order_pulse(h text,action text,arg jsonb) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare orders jsonb; item jsonb; notices jsonb;
begin
 orders:=atl_private.aurora_guest(h,'orders','{}');
 if action='order_read' then
  select value into item from jsonb_array_elements(orders)
   where value->>'id'=arg->>'orderId' and value->'version'=arg->'version' and value->>'status'<>'requested';
  if item is null then raise exception 'refresh inbox'; end if;
  insert into atl_private.order_reads(order_id,revision)
   values((item->>'id')::uuid,(item->>'version')::integer) on conflict do nothing;
  return '{"read":true}'::jsonb;
 elsif action='order_inbox' then
  select coalesce(jsonb_agg(jsonb_build_object(
   'id',x.value->'id','version',x.value->'version','name',x.value->'service_name','status',x.value->'status')
   order by (x.value->>'updated_at')::timestamptz desc,x.value->>'id'),'[]'::jsonb) into notices
  from jsonb_array_elements(orders) x
  left join atl_private.order_reads r on r.order_id=(x.value->>'id')::uuid and r.revision=(x.value->>'version')::integer
  where x.value->>'status'<>'requested' and r.order_id is null;
  return notices;
 end if;
 raise exception 'invalid action';
end $$;
revoke all on function atl_private.order_pulse(text,text,jsonb) from public;
grant execute on function atl_private.order_pulse(text,text,jsonb) to atl_identity_executor;
commit;
