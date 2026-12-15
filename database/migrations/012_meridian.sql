-- Manual commercial entitlement candidate; no payment provider or login.
begin;
create role atl_commercial_executor nologin noinherit nobypassrls;
grant usage on schema atl_private to atl_commercial_executor;
grant execute on function atl_private.actor_id() to atl_commercial_executor;
create table atl_private.commercial_founders(user_id uuid primary key, enabled boolean not null default true);
create table atl_private.entitlements(
 property_id uuid primary key, org_id uuid not null,
 plan text not null default 'preview' check(plan in ('preview','starter','professional','intelligence')),
 state text not null default 'preview' check(state in ('preview','trial','active','suspended')),
 expires_at timestamptz, version integer not null default 0 check(version>=0),
 check((plan='preview' and state='preview' and expires_at is null and version=0) or (plan<>'preview' and state<>'preview' and expires_at is not null and version>0)),
 foreign key(org_id,property_id) references atl_private.properties(org_id,id)
);
create table atl_private.entitlement_events(
 property_id uuid not null references atl_private.entitlements(property_id),
 version integer not null, actor_id uuid not null, plan text not null,state text not null,
 expires_at timestamptz not null,evidence_ref text not null check(length(evidence_ref) between 1 and 500),
 created_at timestamptz not null default now(),primary key(property_id,version)
);
do $$ declare t text; begin
 foreach t in array array['commercial_founders','entitlements','entitlement_events'] loop
 execute format('alter table atl_private.%I enable row level security',t);
 execute format('alter table atl_private.%I force row level security',t);
 execute format('revoke all on atl_private.%I from public',t);
 end loop;
end $$;
grant select on atl_private.commercial_founders to atl_commercial_executor;
create policy meridian_founder_self on atl_private.commercial_founders for select to atl_commercial_executor using(user_id=atl_private.actor_id() and enabled);
create function atl_private.meridian_is_founder() returns boolean language sql stable security invoker set search_path=pg_catalog,atl_private as $$
 select exists(select 1 from atl_private.commercial_founders where user_id=atl_private.actor_id() and enabled)
$$;
revoke all on function atl_private.meridian_is_founder() from public;
grant execute on function atl_private.meridian_is_founder() to atl_commercial_executor;
grant select,update on atl_private.entitlements to atl_commercial_executor;
grant select,insert on atl_private.entitlement_events to atl_commercial_executor;
create policy meridian_founder_entitlements on atl_private.entitlements to atl_commercial_executor using(atl_private.meridian_is_founder()) with check(atl_private.meridian_is_founder());
create policy meridian_founder_events on atl_private.entitlement_events to atl_commercial_executor using(atl_private.meridian_is_founder()) with check(atl_private.meridian_is_founder() and actor_id=atl_private.actor_id());
grant select,insert on atl_private.entitlements to atl_foundation_executor;
grant select on atl_private.entitlements to atl_operations_executor;
create policy meridian_owner_enroll on atl_private.entitlements for insert to atl_foundation_executor with check(plan='preview' and state='preview' and version=0 and expires_at is null and atl_private.has_role(org_id,property_id,array['owner']));
create policy meridian_management_read on atl_private.entitlements for select to atl_foundation_executor using(atl_private.has_role(org_id,property_id,array['owner','manager']));
create policy meridian_operation_read on atl_private.entitlements for select to atl_operations_executor using(atl_private.has_role(org_id,property_id,array['owner','manager','reception']));
create function atl_private.meridian_limits(code text) returns jsonb language sql immutable security invoker set search_path=pg_catalog as $$
 select case code
 when 'starter' then '{"monthlyUsd":29,"roomLimit":10,"features":["website","reservations"]}'::jsonb
 when 'professional' then '{"monthlyUsd":49,"roomLimit":40,"features":["website","reservations","operations","commerce"]}'::jsonb
 when 'intelligence' then '{"monthlyUsd":79,"roomLimit":100,"features":["website","reservations","operations","commerce","growth"]}'::jsonb
 else '{"monthlyUsd":0,"roomLimit":0,"features":[]}'::jsonb end
$$;
create function atl_private.meridian_view(e atl_private.entitlements) returns jsonb language sql stable security invoker set search_path=pg_catalog,atl_private as $$
 select jsonb_build_object('plan',e.plan,'state',e.state,'version',e.version,'expiresAt',e.expires_at,'effectiveState',case when e.state in ('active','trial') and e.expires_at<=statement_timestamp() then 'expired' else e.state end,'limits',atl_private.meridian_limits(e.plan),'billingMode','manual_candidate')
$$;
create function atl_private.meridian_enroll(p uuid) returns jsonb language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid; e atl_private.entitlements%rowtype;
begin
 select org_id into o from atl_private.properties where id=p;
 if not found or not atl_private.has_role(o,p,array['owner']) then raise exception 'access denied'; end if;
 perform pg_advisory_xact_lock(hashtextextended('entitlement:'||p::text,0));
 insert into atl_private.entitlements(property_id,org_id) values(p,o) on conflict(property_id) do nothing;
 select * into e from atl_private.entitlements where property_id=p;
 return atl_private.meridian_view(e);
end $$;
create function atl_private.meridian_get(p uuid) returns jsonb language plpgsql stable security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid; e atl_private.entitlements%rowtype;
begin
 select org_id into o from atl_private.properties where id=p;
 if not found or not atl_private.has_role(o,p,array['owner','manager']) then raise exception 'access denied'; end if;
 select * into e from atl_private.entitlements where property_id=p;
 if not found then return jsonb_build_object('plan','preview','state','preview','effectiveState','preview','version',0,'enrolled',false,'limits',atl_private.meridian_limits('preview'),'billingMode','manual_candidate'); end if;
 return atl_private.meridian_view(e)||jsonb_build_object('enrolled',true);
end $$;
create function atl_private.meridian_assign(p uuid,v integer,code text,next_state text,expiry timestamptz,evidence text) returns jsonb language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare e atl_private.entitlements%rowtype;
begin
 if not atl_private.meridian_is_founder() then raise exception 'access denied'; end if;
 if code is null or code not in ('starter','professional','intelligence') or next_state is null or next_state not in ('trial','active','suspended') or expiry is null or expiry<=clock_timestamp() or expiry>clock_timestamp()+interval '366 days' or evidence is null or length(trim(evidence)) not between 1 and 500 then raise exception 'invalid entitlement'; end if;
 perform pg_advisory_xact_lock(hashtextextended('entitlement:'||p::text,0));
 select * into e from atl_private.entitlements where property_id=p for update;
 if not found then raise exception 'property not enrolled'; end if;
 if e.version is distinct from v then raise exception 'version conflict'; end if;
 update atl_private.entitlements set plan=code,state=next_state,expires_at=expiry,version=version+1 where property_id=p returning * into e;
 insert into atl_private.entitlement_events(property_id,version,actor_id,plan,state,expires_at,evidence_ref) values(p,e.version,atl_private.actor_id(),code,next_state,expiry,trim(evidence));
 return atl_private.meridian_view(e);
end $$;
create function atl_private.meridian_audit(p uuid) returns jsonb language plpgsql stable security invoker set search_path=pg_catalog,atl_private as $$
begin
 if not atl_private.meridian_is_founder() then raise exception 'access denied'; end if;
 return coalesce((select jsonb_agg(to_jsonb(e) order by e.version desc) from (select * from atl_private.entitlement_events where property_id=p order by version desc limit 500) e),'[]'::jsonb);
end $$;
create function atl_private.meridian_require(p uuid,feature text) returns boolean language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid; rooms int; e atl_private.entitlements%rowtype; lim jsonb;
begin
 select org_id,room_count into o,rooms from atl_private.properties where id=p;
 if not found or not atl_private.has_role(o,p,array['owner','manager','reception']) then raise exception 'access denied'; end if;
 perform pg_advisory_xact_lock(hashtextextended('entitlement:'||p::text,0));
 select * into e from atl_private.entitlements where property_id=p;
 if not found or e.state not in ('trial','active') or e.expires_at<=clock_timestamp() then raise exception 'entitlement required'; end if;
 lim:=atl_private.meridian_limits(e.plan);
 if feature is null or not ((lim->'features') ? feature) then raise exception 'entitlement required'; end if;
 if rooms>(lim->>'roomLimit')::integer then raise exception 'plan room limit exceeded'; end if;
 return true;
end $$;
revoke all on function atl_private.meridian_limits(text),atl_private.meridian_view(atl_private.entitlements),atl_private.meridian_enroll(uuid),atl_private.meridian_get(uuid),atl_private.meridian_assign(uuid,integer,text,text,timestamptz,text),atl_private.meridian_audit(uuid),atl_private.meridian_require(uuid,text) from public;
grant execute on function atl_private.meridian_limits(text),atl_private.meridian_view(atl_private.entitlements) to atl_foundation_executor,atl_commercial_executor,atl_operations_executor;
grant execute on function atl_private.meridian_enroll(uuid),atl_private.meridian_get(uuid) to atl_foundation_executor;
grant execute on function atl_private.meridian_assign(uuid,integer,text,text,timestamptz,text),atl_private.meridian_audit(uuid) to atl_commercial_executor;
grant execute on function atl_private.meridian_require(uuid,text) to atl_operations_executor;
commit;
