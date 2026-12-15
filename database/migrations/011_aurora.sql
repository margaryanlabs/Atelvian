-- Candidate persistent commerce and consent. Disposable cluster first.
begin;
alter table atl_private.service_catalog add column version integer not null default 1 check(version>0);
alter table atl_private.service_orders add column service_name text;
alter table atl_private.service_orders add column created_at timestamptz not null default now();
alter table atl_private.service_orders add column updated_at timestamptz not null default now();
grant select,insert,update on atl_private.service_catalog to atl_operations_executor;
grant select,update on atl_private.service_orders to atl_operations_executor;
create policy aurora_catalog_insert on atl_private.service_catalog for insert to atl_operations_executor with check(atl_private.has_role(org_id,property_id,array['owner','manager']));
create policy aurora_catalog_update on atl_private.service_catalog for update to atl_operations_executor using(atl_private.has_role(org_id,property_id,array['owner','manager'])) with check(atl_private.has_role(org_id,property_id,array['owner','manager']));
create policy aurora_order_update on atl_private.service_orders for update to atl_operations_executor using(atl_private.has_role(org_id,property_id,array['owner','manager','reception'])) with check(atl_private.has_role(org_id,property_id,array['owner','manager','reception']));
create function atl_private.aurora_service(p uuid,n text,c text,price bigint) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid; x atl_private.service_catalog%rowtype;
begin
 select org_id into o from atl_private.properties where id=p;
 if not found or not atl_private.has_role(o,p,array['owner','manager']) then raise exception 'access denied'; end if;
 if n is null or length(trim(n)) not between 1 and 100 or c is null or c not in ('dining','transfer','wellness','late_checkout','other') or price is null or price not between 0 and 100000000 then raise exception 'invalid service'; end if;
 insert into atl_private.service_catalog(org_id,property_id,name,category,unit_price) values(o,p,trim(n),c,price) returning * into x;
 return to_jsonb(x);
end $$;
create function atl_private.aurora_active(p uuid,s uuid,v integer,enabled boolean) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare x atl_private.service_catalog%rowtype;
begin
 select * into x from atl_private.service_catalog where id=s and property_id=p for update;
 if not found or not atl_private.has_role(x.org_id,p,array['owner','manager']) then raise exception 'access denied'; end if;
 if x.version is distinct from v or enabled is null then raise exception 'version conflict'; end if;
 update atl_private.service_catalog set active=enabled,version=version+1 where id=s returning * into x;
 return to_jsonb(x);
end $$;
create function atl_private.aurora_transition(p uuid,i uuid,v integer,n text) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare x atl_private.service_orders%rowtype; s atl_private.stays%rowtype;
begin
 select * into x from atl_private.service_orders where id=i and property_id=p;
 if not found or not atl_private.has_role(x.org_id,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 select * into s from atl_private.stays where id=x.stay_id and property_id=p for update;
 if not found then raise exception 'stay conflict'; end if;
 select * into x from atl_private.service_orders where id=i and property_id=p for update;
 if not found or x.version is distinct from v or n is null or not ((x.status='requested' and n in ('accepted','declined')) or (x.status='accepted' and n in ('fulfilled','cancelled'))) then raise exception 'order conflict'; end if;
 if n='accepted' and (s.state<>'active' or s.ends_at<=clock_timestamp()) then raise exception 'stay closed'; end if;
 update atl_private.service_orders set status=n,version=version+1,updated_at=clock_timestamp() where id=i returning * into x;
 return to_jsonb(x);
end $$;
create function atl_private.aurora_report(p uuid) returns jsonb
language plpgsql stable security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid; x jsonb;
begin
 select org_id into o from atl_private.properties where id=p;
 if not found or not atl_private.has_role(o,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 select jsonb_build_object('catalog',coalesce((select jsonb_agg(to_jsonb(c) order by c.name,c.id) from (select * from atl_private.service_catalog where property_id=p order by name,id limit 500) c),'[]'::jsonb),
 'orders',coalesce((select jsonb_agg(to_jsonb(q) order by q.created_at desc,q.id) from (select * from atl_private.service_orders where property_id=p order by created_at desc,id limit 500) q),'[]'::jsonb),
 'byCurrency',coalesce((select jsonb_agg(to_jsonb(z) order by z.currency) from (select currency,count(*) filter(where status='requested') as requested,count(*) filter(where status='accepted') as accepted,count(*) filter(where status='fulfilled') as fulfilled,coalesce(sum(quantity*unit_price) filter(where status='accepted'),0) as accepted_value,coalesce(sum(quantity*unit_price) filter(where status='fulfilled'),0) as fulfilled_value from atl_private.service_orders where property_id=p group by currency) z),'[]'::jsonb),
 'cashCollected',null,'recognizedRevenue',null,'listLimit',500) into x;
 return x;
end $$;
-- The guest identity executor uses the same stay lock/rotation boundary as FLOW.
grant execute on function atl_private.has_role(uuid,uuid,text[]) to atl_identity_executor;
grant select on atl_private.properties to atl_identity_executor;
grant select on atl_private.service_catalog,atl_private.service_orders,atl_private.stay_preferences to atl_identity_executor;
grant insert on atl_private.service_orders,atl_private.stay_preferences to atl_identity_executor;
grant update(pillow,housekeeping_window,language) on atl_private.stay_preferences to atl_identity_executor;
grant delete on atl_private.stay_preferences to atl_identity_executor;
create policy aurora_guest_property on atl_private.properties for select to atl_identity_executor using(exists(select 1 from atl_private.stays s where s.property_id=properties.id and s.state='active' and s.ends_at>clock_timestamp() and atl_private.flow_guest_scope(s.id)));
create policy aurora_guest_catalog on atl_private.service_catalog for select to atl_identity_executor using(active and exists(select 1 from atl_private.stays s where s.property_id=service_catalog.property_id and s.state='active' and s.ends_at>clock_timestamp() and atl_private.flow_guest_scope(s.id)));
create policy aurora_guest_orders on atl_private.service_orders for select to atl_identity_executor using(atl_private.flow_guest_scope(stay_id));
create policy aurora_guest_order_insert on atl_private.service_orders for insert to atl_identity_executor with check(status='requested' and atl_private.flow_guest_scope(stay_id));
create policy aurora_guest_preferences on atl_private.stay_preferences to atl_identity_executor using(atl_private.flow_guest_scope(stay_id)) with check(atl_private.flow_guest_scope(stay_id));
create function atl_private.aurora_guest(h text,action text,arg jsonb) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare sid uuid; s record; x atl_private.service_catalog%rowtype; q atl_private.service_orders%rowtype; k text; qty int; cur char(3); answer jsonb;
begin
 if h is null or h !~ '^[0-9a-f]{64}$' then raise exception 'access denied'; end if;
 perform set_config('atelvian.guest_hash',h,true);
 select stay_id into sid from atl_private.stay_access where token_hash=h;
 if not found then raise exception 'access denied'; end if;
 perform pg_advisory_xact_lock(hashtextextended('stay:'||sid::text,0));
 select id,org_id,property_id,state,ends_at into s from atl_private.stays where id=sid for update;
 if not found or s.state<>'active' or s.ends_at<=clock_timestamp() or not atl_private.flow_guest_scope(sid) then raise exception 'access denied'; end if;
 if action='catalog' then
  select currency into cur from atl_private.properties where id=s.property_id;
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',name,'category',category,'unitPrice',unit_price,'currency',cur,'version',version) order by name,id),'[]'::jsonb) into answer from (select * from atl_private.service_catalog where property_id=s.property_id and active order by name,id limit 500) c;
 elsif action='order' then
  k:=trim(arg->>'requestKey');qty:=(arg->>'quantity')::int;
  if k is null or length(k) not between 1 and 120 or qty is null or qty not between 1 and 10 then raise exception 'invalid order'; end if;
  select * into q from atl_private.service_orders where stay_id=sid and request_key=k;
  if found then
   if q.service_id is distinct from (arg->>'serviceId')::uuid or q.quantity is distinct from qty then raise exception 'request conflict'; end if;
   return to_jsonb(q)||jsonb_build_object('total',q.quantity*q.unit_price,'replayed',true);
  end if;
  select * into x from atl_private.service_catalog where id=(arg->>'serviceId')::uuid and property_id=s.property_id and active;
  if not found or x.version is distinct from (arg->>'version')::int then raise exception 'service unavailable or changed'; end if;
  select currency into cur from atl_private.properties where id=s.property_id;
  insert into atl_private.service_orders(org_id,property_id,stay_id,service_id,service_name,request_key,quantity,unit_price,currency)
   values(s.org_id,s.property_id,sid,x.id,x.name,k,qty,x.unit_price,cur) returning * into q;
  answer:=to_jsonb(q)||jsonb_build_object('total',q.quantity*q.unit_price,'replayed',false);
 elsif action='orders' then
  select coalesce(jsonb_agg(to_jsonb(z)||jsonb_build_object('total',z.quantity*z.unit_price) order by z.created_at desc,z.id),'[]'::jsonb) into answer from (select * from atl_private.service_orders where stay_id=sid order by created_at desc,id limit 500) z;
 elsif action='memory_grant' then
  if arg->'confirm' is distinct from 'true'::jsonb then raise exception 'consent required'; end if;
  insert into atl_private.stay_preferences(org_id,property_id,stay_id,consented_at) values(s.org_id,s.property_id,sid,clock_timestamp()) on conflict(stay_id) do nothing;
  answer:=jsonb_build_object('consented',true,'expiresAt',s.ends_at);
 elsif action='memory_revoke' then
  delete from atl_private.stay_preferences where stay_id=sid;
  answer:=jsonb_build_object('consented',false,'values','{}'::jsonb);
 elsif action='memory_read' or action='memory_write' then
  if action='memory_write' then
   k:=arg->>'key';
   if arg->>'value' is null or k is null or not ((k='pillow' and arg->>'value' in ('soft','firm','no_preference')) or (k='housekeepingWindow' and arg->>'value' in ('morning','afternoon','no_preference')) or (k='language' and arg->>'value' in ('en','ru','ka','hy'))) then raise exception 'invalid preference'; end if;
   update atl_private.stay_preferences set pillow=case when k='pillow' then arg->>'value' else pillow end,housekeeping_window=case when k='housekeepingWindow' then arg->>'value' else housekeeping_window end,language=case when k='language' then arg->>'value' else language end where stay_id=sid;
   if not found then raise exception 'consent required'; end if;
  end if;
  select jsonb_build_object('consented',true,'values',jsonb_strip_nulls(jsonb_build_object('pillow',pillow,'housekeepingWindow',housekeeping_window,'language',language))) into answer from atl_private.stay_preferences where stay_id=sid;
  answer:=coalesce(answer,jsonb_build_object('consented',false,'values','{}'::jsonb));
 else raise exception 'access denied';
 end if;
 return answer;
end $$;
-- Checkout retention: delete preferences in the same transaction as state change.
-- No cross-stay memory and no background retention job.
create role atl_retention_executor nologin noinherit nobypassrls;
-- Temporary managed-PostgreSQL migration administrator membership only.
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('grant %I to %I with inherit true, set true granted by %I','atl_retention_executor',current_user,current_user);
 end if;
end $$;
grant usage,create on schema atl_private to atl_retention_executor;
grant select(stay_id),delete on atl_private.stay_preferences to atl_retention_executor;
create policy aurora_retention_read on atl_private.stay_preferences for select to atl_retention_executor using(true);
create policy aurora_retention_delete on atl_private.stay_preferences for delete to atl_retention_executor using(true);
create function atl_private.aurora_checkout_purge() returns trigger
language plpgsql security definer set search_path=pg_catalog,atl_private as $$
begin
 if old.state='active' and new.state='checked_out' then delete from atl_private.stay_preferences where stay_id=new.id; end if;
 return new;
end $$;
alter function atl_private.aurora_checkout_purge() owner to atl_retention_executor;
revoke create on schema atl_private from atl_retention_executor;
revoke all on function atl_private.aurora_checkout_purge() from public;
create trigger aurora_checkout_purge after update of state on atl_private.stays for each row execute function atl_private.aurora_checkout_purge();
revoke all on function atl_private.aurora_service(uuid,text,text,bigint),atl_private.aurora_active(uuid,uuid,integer,boolean),atl_private.aurora_transition(uuid,uuid,integer,text),atl_private.aurora_report(uuid),atl_private.aurora_guest(text,text,jsonb) from public;
grant execute on function atl_private.aurora_service(uuid,text,text,bigint),atl_private.aurora_active(uuid,uuid,integer,boolean),atl_private.aurora_transition(uuid,uuid,integer,text),atl_private.aurora_report(uuid) to atl_operations_executor;
grant execute on function atl_private.aurora_guest(text,text,jsonb) to atl_identity_executor;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('revoke %I from %I granted by %I','atl_retention_executor',current_user,current_user);
 end if;
end $$;
commit;
