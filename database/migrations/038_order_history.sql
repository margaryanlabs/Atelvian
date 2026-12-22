-- Retain 036's per-version acknowledgements. Filter before paging, including
-- older orders whose latest decision falls outside the former 500-row window.
begin;
create or replace function atl_private.order_pulse(h text,action text,arg jsonb) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare sid uuid; hotel uuid; result jsonb; item record; bucket text; skip_rows int;
begin
 if h is null or h !~ '^[0-9a-f]{64}$' then raise exception 'access denied'; end if;
 perform set_config('atelvian.guest_hash',h,true);
 sid:=(atl_private.vault_resolve_guest(h)->>'stayId')::uuid;
 if sid is null then raise exception 'access denied'; end if;
 perform pg_advisory_xact_lock(hashtextextended('stay:'||sid::text,0));
 select property_id into hotel from atl_private.stays
  where id=sid and state='active' and ends_at>clock_timestamp() for update;
 if not found or not atl_private.flow_guest_scope(sid) then raise exception 'access denied'; end if;

 if action='order_read' then
  select id,version into item from atl_private.service_orders
   where stay_id=sid and id=(arg->>'orderId')::uuid and to_jsonb(version)=arg->'version'
    and version>1 and status<>'requested';
  if not found then raise exception 'refresh inbox'; end if;
  insert into atl_private.order_reads(order_id,revision) values(item.id,item.version) on conflict do nothing;
  return '{"read":true}'::jsonb;
 elsif action in ('order_inbox','order_summary') then
  with notices as materialized (
   select o.id,o.version,o.service_name as name,o.status,o.updated_at
   from atl_private.service_orders o
   left join atl_private.order_reads r on r.order_id=o.id and r.revision=o.version
   where o.stay_id=sid and o.status<>'requested' and o.version>1 and r.order_id is null
  ), recent as (
   select * from notices order by updated_at desc,id limit case when action='order_summary' then 5 else 500 end
  )
  select jsonb_build_object('total',(select count(*) from notices),
   'rows',coalesce(jsonb_agg(to_jsonb(recent)-'updated_at' order by updated_at desc,id),'[]'::jsonb))
   into result from recent;
  return case when action='order_inbox' then result->'rows' else result end;
 elsif action='order_history' then
  bucket:=arg->>'bucket';
  if bucket is null or bucket not in ('all','open','updates','resolved')
   or arg->>'page' is null or arg->>'page' !~ '^[1-9][0-9]{0,7}$' then raise exception 'invalid history'; end if;
  skip_rows:=((arg->>'page')::integer-1)*12;
  with history as materialized (
   select o.id,o.service_name,o.quantity,o.unit_price,o.currency,o.status,o.version,o.created_at,o.updated_at,
    (o.status in ('requested','accepted')) as pending,
    (o.status<>'requested' and o.version>1 and r.order_id is null) as unread
   from atl_private.service_orders o
   left join atl_private.order_reads r on r.order_id=o.id and r.revision=o.version
   where o.stay_id=sid
  ), selection as (
   select *,case when bucket='updates' then updated_at else created_at end as sort_at
   from history where case bucket when 'open' then pending when 'resolved' then not pending
    when 'updates' then unread else true end
  ), slice as (
   select * from selection order by sort_at desc,id limit 12 offset skip_rows
  )
  select jsonb_build_object('timezone',(select timezone from atl_private.properties where id=hotel),
   'counts',(select jsonb_build_object('all',count(*),'open',count(*) filter(where pending),
     'resolved',count(*) filter(where not pending),'updates',count(*) filter(where unread)) from history),
   'rows',coalesce(jsonb_agg(to_jsonb(slice)-'pending'-'sort_at' order by sort_at desc,id),'[]'::jsonb))
   into result from slice;
  return result;
 end if;
 raise exception 'invalid action';
end $$;
revoke all on function atl_private.order_pulse(text,text,jsonb) from public;
grant execute on function atl_private.order_pulse(text,text,jsonb) to atl_identity_executor;
commit;
