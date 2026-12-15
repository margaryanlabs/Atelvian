-- Trusted foundation service only. Separate from identity and operations pools.
begin;
create role atl_foundation_executor nologin nobypassrls noinherit;
grant usage on schema atl_private to atl_foundation_executor;
grant select on atl_private.organizations,atl_private.properties,atl_private.memberships,atl_private.site_versions to atl_foundation_executor;
grant insert on atl_private.organizations,atl_private.properties,atl_private.memberships,atl_private.site_versions,atl_private.audit_events to atl_foundation_executor;
grant execute on function atl_private.actor_id(),atl_private.has_role(uuid,uuid,text[]) to atl_foundation_executor;
-- Bootstrap needs insertion before ownership exists. Only the trusted provisioner
-- has these privileges; never expose its SQL credentials to clients.
create policy foundation_org_insert on atl_private.organizations for insert to atl_foundation_executor with check(atl_private.actor_id() is not null);
create policy foundation_property_insert on atl_private.properties for insert to atl_foundation_executor with check(atl_private.actor_id() is not null);
create policy foundation_owner_insert on atl_private.memberships for insert to atl_foundation_executor with check(user_id=atl_private.actor_id() and role='owner' and property_id is null);
create policy foundation_site_insert on atl_private.site_versions for insert to atl_foundation_executor with check(created_by=atl_private.actor_id() and atl_private.has_role(org_id,property_id,array['owner','manager']));
create policy foundation_audit_insert on atl_private.audit_events for insert to atl_foundation_executor with check(actor_id=atl_private.actor_id() and atl_private.has_role(org_id,property_id,array['owner','manager']));
create table atl_private.onboarding_requests (
 actor_id uuid not null, request_key text not null check(length(request_key) between 1 and 120),
 fingerprint text not null check(fingerprint ~ '^[0-9a-f]{64}$'),
 org_id uuid not null, property_id uuid not null,
 created_at timestamptz not null default now(), primary key(actor_id,request_key),
 foreign key(org_id,property_id) references atl_private.properties(org_id,id)
);
alter table atl_private.onboarding_requests enable row level security;
alter table atl_private.onboarding_requests force row level security;
revoke all on atl_private.onboarding_requests from public;
grant select,insert on atl_private.onboarding_requests to atl_foundation_executor;
create policy foundation_request_scope on atl_private.onboarding_requests to atl_foundation_executor using(actor_id=atl_private.actor_id()) with check(actor_id=atl_private.actor_id());
create function atl_private.bridge_hotel(p uuid) returns jsonb
language sql stable security invoker set search_path=pg_catalog,atl_private as $$
 select jsonb_build_object('id',id,'orgId',org_id,'dna',jsonb_build_object('name',name,'city',city,'country',country,'currency',currency,'timezone',timezone,'locale',locale,'roomCount',room_count))
 from atl_private.properties where id=p
$$;
create function atl_private.bridge_draft(p uuid,v integer default null) returns jsonb
language sql stable security invoker set search_path=pg_catalog,atl_private as $$
 select spec||jsonb_build_object('propertyId',property_id,'version',version,'state','draft')
 from atl_private.site_versions where property_id=p and (v is null or version=v) order by version desc limit 1
$$;
create function atl_private.bridge_onboard(k text,fp text,dna jsonb,site jsonb) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare u uuid:=atl_private.actor_id(); o uuid:=gen_random_uuid(); p uuid:=gen_random_uuid(); prior atl_private.onboarding_requests%rowtype;
begin
 if u is null or k is null or length(k) not between 1 and 120 or fp is null or fp !~ '^[0-9a-f]{64}$' or jsonb_typeof(dna) is distinct from 'object' or jsonb_typeof(site) is distinct from 'object' then raise exception 'invalid onboarding'; end if;
 perform pg_advisory_xact_lock(hashtextextended('onboard:'||u::text||':'||k,0));
 select * into prior from atl_private.onboarding_requests where actor_id=u and request_key=k;
 if found then
  if prior.fingerprint<>fp then raise exception 'request identity conflict'; end if;
  if not atl_private.has_role(prior.org_id,prior.property_id,array['owner']) then raise exception 'access denied'; end if;
  return jsonb_build_object('property',atl_private.bridge_hotel(prior.property_id),'draft',atl_private.bridge_draft(prior.property_id,1),'state','private_draft','replayed',true);
 end if;
 insert into atl_private.organizations(id,name) values(o,dna->>'name');
 insert into atl_private.properties(id,org_id,name,city,country,currency,timezone,locale,room_count)
 values(p,o,dna->>'name',dna->>'city',dna->>'country',dna->>'currency',dna->>'timezone',dna->>'locale',(dna->>'roomCount')::integer);
 insert into atl_private.memberships(org_id,user_id,role) values(o,u,'owner');
 insert into atl_private.site_versions(org_id,property_id,version,spec,created_by) values(o,p,1,site,u);
 insert into atl_private.audit_events(org_id,property_id,actor_id,action) values(o,p,u,'hotel.created'),(o,p,u,'site.draft_saved');
 insert into atl_private.onboarding_requests(actor_id,request_key,fingerprint,org_id,property_id) values(u,k,fp,o,p);
 return jsonb_build_object('property',atl_private.bridge_hotel(p),'draft',atl_private.bridge_draft(p,1),'state','private_draft','replayed',false);
end $$;
create function atl_private.bridge_save_draft(p uuid,expected integer,site jsonb) returns jsonb
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare o uuid; u uuid:=atl_private.actor_id(); latest integer;
begin
 select org_id into o from atl_private.properties where id=p;
 if not found or not atl_private.has_role(o,p,array['owner','manager']) then raise exception 'access denied'; end if;
 if expected is null or expected<0 or jsonb_typeof(site) is distinct from 'object' then raise exception 'invalid draft'; end if;
 perform pg_advisory_xact_lock(hashtextextended('site:'||p::text,0));
 select coalesce(max(version),0) into latest from atl_private.site_versions where property_id=p;
 if latest<>expected then raise exception 'version conflict'; end if;
 insert into atl_private.site_versions(org_id,property_id,version,spec,created_by) values(o,p,latest+1,site,u);
 insert into atl_private.audit_events(org_id,property_id,actor_id,action) values(o,p,u,'site.draft_saved');
 return atl_private.bridge_draft(p,latest+1);
end $$;
revoke all on function atl_private.bridge_hotel(uuid),atl_private.bridge_draft(uuid,integer),atl_private.bridge_onboard(text,text,jsonb,jsonb),atl_private.bridge_save_draft(uuid,integer,jsonb) from public;
grant execute on function atl_private.bridge_hotel(uuid),atl_private.bridge_draft(uuid,integer),atl_private.bridge_onboard(text,text,jsonb,jsonb),atl_private.bridge_save_draft(uuid,integer,jsonb) to atl_foundation_executor;
commit;
