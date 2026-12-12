-- PostgreSQL 15+ portable baseline. Review in a disposable DB before applying.
-- No client grants or live identity bindings in Cycle 002. RLS denies by default.
begin;
create schema atl_private;
revoke all on schema atl_private from public;
create table atl_private.organizations (
 id uuid primary key default gen_random_uuid(), name text not null check(length(trim(name)) between 1 and 160), created_at timestamptz not null default now()
);
create table atl_private.properties (
 id uuid primary key default gen_random_uuid(), org_id uuid not null references atl_private.organizations(id), name text not null,
 city text not null, country char(2) not null check(country ~ '^[A-Z]{2}$'), currency char(3) not null check(currency ~ '^[A-Z]{3}$'),
 timezone text not null, locale text not null check(locale in ('en','ru','ka','hy')), room_count integer not null check(room_count between 1 and 10000),
 unique(org_id,id), created_at timestamptz not null default now()
);
create table atl_private.memberships (
 org_id uuid not null references atl_private.organizations(id), user_id uuid not null, property_id uuid,
 role text not null check(role in ('owner','manager','reception','housekeeping','maintenance','restaurant','accountant')),
 primary key(org_id,user_id),
 foreign key(org_id,property_id) references atl_private.properties(org_id,id),
 check((role='owner' and property_id is null) or (role<>'owner' and property_id is not null))
);
create table atl_private.room_types (
 id uuid primary key default gen_random_uuid(), org_id uuid not null, property_id uuid not null, name text not null, capacity integer not null check(capacity>0),
 foreign key(org_id,property_id) references atl_private.properties(org_id,id), unique(org_id,property_id,id)
);
create table atl_private.rooms (
 id uuid primary key default gen_random_uuid(), org_id uuid not null, property_id uuid not null, room_type_id uuid not null, label text not null,
 foreign key(org_id,property_id,room_type_id) references atl_private.room_types(org_id,property_id,id), unique(property_id,label)
);
create table atl_private.site_versions (
 org_id uuid not null, property_id uuid not null, version integer not null check(version>0), spec jsonb not null check(jsonb_typeof(spec)='object'),
 created_by uuid not null, created_at timestamptz not null default now(),
 primary key(property_id,version), foreign key(org_id,property_id) references atl_private.properties(org_id,id)
);
create table atl_private.audit_events (
 id uuid primary key default gen_random_uuid(), org_id uuid not null, property_id uuid not null, actor_id uuid not null,
 action text not null, created_at timestamptz not null default now(),
 foreign key(org_id,property_id) references atl_private.properties(org_id,id)
);
create index membership_user_idx on atl_private.memberships(user_id,org_id);
create index property_org_idx on atl_private.properties(org_id);
create index audit_property_idx on atl_private.audit_events(property_id,created_at);
do $$ declare t text; begin
 foreach t in array array['organizations','properties','memberships','room_types','rooms','site_versions','audit_events'] loop
  execute format('alter table atl_private.%I enable row level security',t);
  execute format('alter table atl_private.%I force row level security',t);
  execute format('revoke all on table atl_private.%I from public',t);
 end loop;
end $$;
-- Intentionally no permissive policy: identity adapter, least-privilege grants,
-- policies and real role tests must be installed and verified in a later migration.
commit;
