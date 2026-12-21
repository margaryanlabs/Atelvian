-- Private Studio v1. The executor can call a constrained function, never edit
-- memberships directly. Revocation retains historical task foreign keys.
begin;
create role atl_access_guard nologin nobypassrls noinherit;
grant usage on schema atl_private to atl_access_guard;
grant execute on function atl_private.actor_id(),atl_private.has_role(uuid,uuid,text[]) to atl_access_guard;
alter table atl_private.memberships
 add column access_id uuid not null unique default gen_random_uuid(),
 add column revoked_at timestamptz,
 add constraint owner_always_active check (role <> 'owner' or revoked_at is null);
-- Applies also to the staff directory and FLOW definer roles.
create policy active_membership on atl_private.memberships as restrictive for select
 using (revoked_at is null or current_user='atl_access_guard');

create table atl_private.hotel_invitations (
 id uuid primary key default gen_random_uuid(),
 org_id uuid not null, property_id uuid not null,
 issuer uuid not null, recipient uuid not null check(recipient<>issuer),
 role text not null check(role in ('manager','reception','housekeeping','maintenance')),
 token_hash text not null unique check(token_hash ~ '^[0-9a-f]{64}$'),
 issued_at timestamptz not null, expires_at timestamptz not null,
 accepted_at timestamptz, cancelled_at timestamptz,
 check(expires_at>issued_at and expires_at<=issued_at+interval '24 hours'),
 check(accepted_at is null or cancelled_at is null),
 foreign key(org_id,property_id) references atl_private.properties(org_id,id)
);
create unique index hotel_pending_recipient on atl_private.hotel_invitations(org_id,recipient)
 where accepted_at is null and cancelled_at is null;
alter table atl_private.hotel_invitations enable row level security;
alter table atl_private.hotel_invitations force row level security;
revoke all on atl_private.hotel_invitations from public;
grant select,insert,update(accepted_at,cancelled_at) on atl_private.hotel_invitations to atl_access_guard;
grant select,insert,update(revoked_at,access_id,role) on atl_private.memberships to atl_access_guard;
grant select(id,org_id,name,city) on atl_private.properties to atl_access_guard;
grant insert on atl_private.audit_events to atl_access_guard;
create policy access_invitation on atl_private.hotel_invitations to atl_access_guard
 using (recipient=atl_private.actor_id() or atl_private.has_role(org_id,property_id,array['owner']))
 with check (recipient=atl_private.actor_id() or atl_private.has_role(org_id,property_id,array['owner']));
create policy access_directory on atl_private.memberships for select to atl_access_guard using(true);
create policy access_insert on atl_private.memberships for insert to atl_access_guard
 with check(user_id=atl_private.actor_id() and role in ('manager','reception','housekeeping','maintenance'));
create policy access_change on atl_private.memberships for update to atl_access_guard
 using(role in ('manager','reception','housekeeping','maintenance'))
 with check(role in ('manager','reception','housekeeping','maintenance'));
create policy access_property on atl_private.properties for select to atl_access_guard using(true);
create policy access_log on atl_private.audit_events for insert to atl_access_guard
 with check(actor_id=atl_private.actor_id() and action like 'access.v1.%');

create function atl_private.hotel_access_v1(op text,p uuid,target uuid,job text,h text) returns jsonb
language plpgsql security definer set search_path=pg_catalog,atl_private as $$
declare
 u uuid:=atl_private.actor_id(); o uuid; hotel text; town text;
 inv atl_private.hotel_invitations%rowtype;
 member atl_private.memberships%rowtype;
 t timestamptz; ref uuid; result jsonb;
begin
 if u is null or op is null or op not in ('list','issue','inspect','accept','cancel','revoke')
 then raise exception 'access denied'; end if;
 if op in ('inspect','accept') then
  select * into inv from atl_private.hotel_invitations
   where token_hash=h and recipient=u and accepted_at is null and cancelled_at is null
    and (p is null or property_id=p) for update;
  if not found or inv.expires_at<=clock_timestamp() or not exists(
   select 1 from atl_private.memberships where org_id=inv.org_id and user_id=inv.issuer and role='owner')
  then raise exception 'access denied'; end if;
  p:=inv.property_id;
 end if;
 select org_id,name,city into o,hotel,town from atl_private.properties where id=p;
 if not found or (op not in ('inspect','accept') and not atl_private.has_role(o,p,array['owner']))
 then raise exception 'access denied'; end if;
 t:=clock_timestamp();
 if op='list' then
  return jsonb_build_object('version',1,'name',hotel,'propertyId',p,
   'invitations',(select coalesce(jsonb_agg(jsonb_build_object('id',id,'recipient',recipient,'role',role,
      'expiresAt',expires_at) order by issued_at desc),'[]') from atl_private.hotel_invitations
      where property_id=p and accepted_at is null and cancelled_at is null and expires_at>t),
   'members',(select coalesce(jsonb_agg(jsonb_build_object('id',access_id,'recipient',user_id,'role',role)
      order by role,user_id),'[]') from atl_private.memberships where property_id=p and revoked_at is null
      and role in ('manager','reception','housekeeping','maintenance')));
 elsif op='inspect' then
  return jsonb_build_object('version',1,'propertyId',p,'name',hotel,'city',town,'role',inv.role,'expiresAt',inv.expires_at);
 elsif op='issue' then
  if target is null or u=target or exists(select 1 from atl_private.memberships where org_id=o and user_id=target
      and (revoked_at is null or property_id is distinct from p)) then raise exception 'access denied'; end if;
  update atl_private.hotel_invitations set cancelled_at=t where org_id=o and recipient=target
   and accepted_at is null and cancelled_at is null and expires_at<=t;
  insert into atl_private.hotel_invitations(org_id,property_id,issuer,recipient,role,token_hash,issued_at,expires_at)
   values(o,p,u,target,job,h,t,t+interval '24 hours') returning * into inv;
  ref:=inv.id;
  result:=jsonb_build_object('version',1,'id',ref,'expiresAt',inv.expires_at);
 elsif op='accept' then
  if job is distinct from inv.role or t>=inv.expires_at then raise exception 'access denied'; end if;
  insert into atl_private.memberships(org_id,property_id,user_id,role,access_id)
   values(o,p,u,inv.role,inv.id)
   on conflict(org_id,user_id) do update set role=excluded.role,access_id=excluded.access_id,revoked_at=null
    where memberships.revoked_at is not null and memberships.property_id=p;
  if not found then raise exception 'access denied'; end if;
  update atl_private.hotel_invitations set accepted_at=clock_timestamp()
   where id=inv.id and expires_at>clock_timestamp();
  if not found then raise exception 'access denied'; end if;
  ref:=inv.id;
 elsif op='cancel' then
  update atl_private.hotel_invitations set cancelled_at=t
   where property_id=p and id=target and accepted_at is null and cancelled_at is null;
  if not found then raise exception 'access denied'; end if;
  ref:=target;
 elsif op='revoke' then
  update atl_private.memberships set revoked_at=t where property_id=p and access_id=target
   and revoked_at is null and role in ('manager','reception','housekeeping','maintenance')
   returning * into member;
  if not found then raise exception 'access denied'; end if;
  ref:=member.access_id;
 end if;
 insert into atl_private.audit_events(org_id,property_id,actor_id,action)
  values(o,p,u,'access.v1.'||op||':'||ref::text);
 return coalesce(result,jsonb_build_object('version',1,'id',ref));
end $$;
grant create on schema atl_private to atl_access_guard;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('grant atl_access_guard to %I with inherit true, set true granted by %I',current_user,current_user);
 end if;
end $$;
alter function atl_private.hotel_access_v1(text,uuid,uuid,text,text) owner to atl_access_guard;
revoke create on schema atl_private from atl_access_guard;
revoke all on function atl_private.hotel_access_v1(text,uuid,uuid,text,text) from public;
grant execute on function atl_private.hotel_access_v1(text,uuid,uuid,text,text) to atl_foundation_executor;
do $$ begin
 if current_setting('server_version_num')::integer>=160000 and not (select rolsuper from pg_roles where rolname=current_user) then
  execute format('revoke atl_access_guard from %I granted by %I',current_user,current_user);
 end if;
end $$;
commit;
