-- Candidate only. Each entry replaces one layer. Neither layer grants features.
begin;
create table atl_private.module_events(
 property_id uuid not null references atl_private.entitlements(property_id),
 org_id uuid not null, version integer not null check(version>0),
 layer text not null check(layer in ('platform','hotel')),
 disabled text[] not null check(cardinality(disabled)<=5 and
  disabled <@ array['website','reservations','operations','commerce','growth']),
 plan_version integer not null check(plan_version>0),
 restored_from integer check(restored_from>=0 and restored_from<version),
 actor_id uuid not null, created_at timestamptz not null default clock_timestamp(),
 primary key(property_id,version),
 foreign key(org_id,property_id) references atl_private.properties(org_id,id)
);
create index module_latest on atl_private.module_events(property_id,layer,version desc);
alter table atl_private.module_events enable row level security;
alter table atl_private.module_events force row level security;
revoke all on atl_private.module_events from public;
grant select(property_id,version,layer,disabled) on atl_private.module_events
 to atl_foundation_executor,atl_commercial_executor,atl_operations_executor;
grant insert on atl_private.module_events to atl_foundation_executor,atl_commercial_executor;
create policy module_visible on atl_private.module_events for select
 to atl_foundation_executor,atl_commercial_executor,atl_operations_executor
 using(exists(select 1 from atl_private.entitlements e where e.property_id=module_events.property_id));
create policy module_platform on atl_private.module_events for insert to atl_commercial_executor
 with check(layer='platform' and actor_id=atl_private.actor_id() and atl_private.meridian_is_founder());
create policy module_hotel on atl_private.module_events for insert to atl_foundation_executor
 with check(layer='hotel' and actor_id=atl_private.actor_id() and atl_private.has_role(org_id,property_id,array['owner']));

-- Keep operation of existing stays independent of website availability.
-- New commerce requires operations. Growth Intelligence requires a website.
create function atl_private.meridian_modules(p uuid,code text) returns jsonb
 language plpgsql stable security invoker set search_path=pg_catalog,atl_private as $$
declare snapshot jsonb;
begin
 with policy as (
  select coalesce((select version from module_events where property_id=p order by version desc limit 1),0) as revision,
   coalesce((select disabled from module_events where property_id=p and layer='platform' order by version desc limit 1),'{}'::text[]) as platform,
   coalesce((select disabled from module_events where property_id=p and layer='hotel' order by version desc limit 1),'{}'::text[]) as hotel
 ), permitted as (
  select *,array(select f from jsonb_array_elements_text(meridian_limits(code)->'features') f
   where not f=any(platform||hotel)) as allowed from policy
 )
 select jsonb_build_object('version',revision,'platform',platform,'hotel',hotel,
  'features',array(select f from unnest(allowed) f
    where (f<>'commerce' or 'operations'=any(allowed)) and (f<>'growth' or 'website'=any(allowed))))
 into snapshot from permitted;
 return snapshot;
end $$;

create function atl_private.meridian_configure(p uuid,expected integer,term integer,blocked text[],source integer)
 returns jsonb language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare e entitlements%rowtype; side text; before_state jsonb; selection text[];
begin
 perform pg_advisory_xact_lock(hashtextextended('entitlement:'||p::text,0));
 select * into e from entitlements where property_id=p;
 if not found then raise exception 'access denied'; end if;
 if current_user='atl_foundation_executor' then
  if not has_role(e.org_id,p,array['owner']) then raise exception 'access denied'; end if;
  side:='hotel';
 elsif current_user='atl_commercial_executor' then
  if not meridian_is_founder() then raise exception 'access denied'; end if;
  side:='platform';
 else raise exception 'access denied'; end if;
 before_state:=meridian_modules(p,e.plan);
 if e.version=0 or term is distinct from e.version or expected is distinct from (before_state->>'version')::int
  then raise exception 'version conflict'; end if;
 if (blocked is null)=(source is null) then raise exception 'choose one operation'; end if;
 if source is not null then
  if source=0 then selection:='{}';
  else
   select disabled into selection from module_events where property_id=p and layer=side and version=source;
   if not found then raise exception 'unknown revision'; end if;
  end if;
 else
  if cardinality(blocked)>5 or coalesce(array_ndims(blocked),1)<>1 or array_position(blocked,null) is not null
   then raise exception 'invalid modules'; end if;
  selection:=array(select distinct f from unnest(blocked) f order by f);
  if cardinality(selection)<>cardinality(blocked) then raise exception 'duplicate module'; end if;
 end if;
 if to_jsonb(selection)=before_state->side then raise exception 'no change'; end if;
 insert into module_events(property_id,org_id,version,layer,disabled,plan_version,restored_from,actor_id)
 values(p,e.org_id,expected+1,side,selection,e.version,source,actor_id());
 return meridian_modules(p,e.plan)||jsonb_build_object('planVersion',e.version);
end $$;

create function atl_private.meridian_settings(p uuid) returns jsonb
 language sql stable security invoker set search_path=pg_catalog,atl_private as $$
 select meridian_modules(p,e.plan)||jsonb_build_object('planVersion',e.version,
  'history',coalesce((select jsonb_agg(to_jsonb(t) order by t.version desc) from
   (select version,layer,disabled from module_events where property_id=p order by version desc limit 50) t),'[]'::jsonb))
 from entitlements e where e.property_id=p
$$;
revoke all on function atl_private.meridian_modules(uuid,text),atl_private.meridian_settings(uuid),
 atl_private.meridian_configure(uuid,integer,integer,text[],integer) from public;
grant execute on function atl_private.meridian_modules(uuid,text) to atl_foundation_executor,atl_commercial_executor,atl_operations_executor;
grant execute on function atl_private.meridian_settings(uuid),atl_private.meridian_configure(uuid,integer,integer,text[],integer)
 to atl_foundation_executor,atl_commercial_executor;

create or replace function atl_private.meridian_require(p uuid,feature text) returns boolean
 language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid; rooms int; e entitlements%rowtype;
begin
 perform pg_advisory_xact_lock(hashtextextended('entitlement:'||p::text,0));
 select org_id,room_count into o,rooms from properties where id=p;
 if not found or not has_role(o,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 select * into e from entitlements where property_id=p;
 if not found or e.state not in ('trial','active') or e.expires_at<=clock_timestamp()
  or feature is null or not ((meridian_modules(p,e.plan)->'features') ? feature)
  then raise exception 'entitlement required'; end if;
 if rooms>(meridian_limits(e.plan)->>'roomLimit')::integer then raise exception 'plan room limit exceeded'; end if;
 return true;
end $$;
commit;
