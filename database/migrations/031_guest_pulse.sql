-- One acknowledgement per stay task and visible stage. No message bodies or tokens.
begin;
create table atl_private.guest_reads (
 task_id uuid references atl_private.service_tasks(id) on delete cascade,
 stage text not null,
 primary key(task_id,stage)
);
alter table atl_private.guest_reads enable row level security;
alter table atl_private.guest_reads force row level security;
grant select,insert on atl_private.guest_reads to atl_identity_executor;
create policy current_guest_read on atl_private.guest_reads to atl_identity_executor
 using(exists(select 1 from atl_private.service_tasks t where t.id=task_id
  and t.status::text=stage and atl_private.flow_guest_scope(t.stay_id)));

create function atl_private.guest_pulse(h text,action text,arg jsonb) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare snapshot jsonb; items jsonb; item jsonb;
begin
 -- Reuse FLOW validation, transaction-local guest scope, stay and room locks.
 snapshot:=atl_private.flow_guest(h,'view','{}');
 if action='read' then
  select value into item from jsonb_array_elements(snapshot->'requests')
   where value->>'id'=arg->>'taskId' and value->'version'=arg->'version';
  if item is null then raise exception 'refresh inbox'; end if;
  insert into atl_private.guest_reads values((item->>'id')::uuid,item->>'status') on conflict do nothing;
  return '{"read":true}'::jsonb;
 elsif action='view' then
  select coalesce(jsonb_agg(x.value||jsonb_build_object('read',r.task_id is not null)
    order by x.pos),'[]'::jsonb) into items
   from jsonb_array_elements(snapshot->'requests') with ordinality x(value,pos)
   left join atl_private.guest_reads r on r.task_id=(x.value->>'id')::uuid and r.stage=x.value->>'status';
  return jsonb_set(snapshot,'{requests}',items);
 end if;
 raise exception 'invalid action';
end $$;
revoke all on function atl_private.guest_pulse(text,text,jsonb) from public;
grant execute on function atl_private.guest_pulse(text,text,jsonb) to atl_identity_executor;
commit;
