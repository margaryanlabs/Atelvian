-- Dedicated trusted identity executor. Never grant this group to browser roles,
-- general application SQL users, or a public API. No LOGIN role is created.
begin;
create role atl_identity_executor nologin nobypassrls noinherit;
grant usage on schema atl_private to atl_identity_executor;
grant select,insert,update on atl_private.staff_sessions,atl_private.stay_access to atl_identity_executor;
grant select(id,org_id,property_id,state,ends_at) on atl_private.stays to atl_identity_executor;
grant select(org_id,user_id,property_id,role) on atl_private.memberships to atl_identity_executor;
grant execute on function atl_private.actor_id() to atl_identity_executor;
create policy identity_staff_sessions on atl_private.staff_sessions to atl_identity_executor using(true) with check(true);
create policy identity_guest_tokens on atl_private.stay_access to atl_identity_executor using(true) with check(true);
create policy identity_stay_lookup on atl_private.stays for select to atl_identity_executor using(true);
-- Membership policy remains self-only. A verified upstream actor is required.
create index staff_sessions_actor_expiry on atl_private.staff_sessions(user_id,expires_at) where revoked_at is null;
create index stay_access_stay_active on atl_private.stay_access(stay_id) where revoked_at is null;
create function atl_private.vault_issue_staff(u uuid,h text,ttl_seconds integer)
returns timestamptz language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare expiry timestamptz;
begin
 if u is null or h is null or h !~ '^[0-9a-f]{64}$' or ttl_seconds is null or ttl_seconds not between 1 and 86400 then raise exception 'invalid session'; end if;
 perform pg_advisory_xact_lock(hashtextextended('staff:'||u::text,0));
 if (select count(*) from atl_private.staff_sessions where user_id=u and revoked_at is null and expires_at>clock_timestamp())>=20 then raise exception 'session capacity reached'; end if;
 expiry:=clock_timestamp()+make_interval(secs=>ttl_seconds);
 insert into atl_private.staff_sessions(token_hash,user_id,expires_at) values(h,u,expiry);
 return expiry;
end $$;
create function atl_private.vault_resolve_staff(h text) returns uuid
language sql volatile security invoker set search_path=pg_catalog,atl_private as $$
 select user_id from atl_private.staff_sessions where token_hash=h and revoked_at is null and expires_at>clock_timestamp()
$$;
create function atl_private.vault_revoke_staff(h text) returns boolean
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
begin
 update atl_private.staff_sessions set revoked_at=clock_timestamp() where token_hash=h and revoked_at is null;
 return found;
end $$;
create function atl_private.vault_issue_guest(p uuid,s uuid,h text) returns timestamptz
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare tenant uuid; expiry timestamptz;
begin
 if h is null or h !~ '^[0-9a-f]{64}$' then raise exception 'invalid token'; end if;
 perform pg_advisory_xact_lock(hashtextextended('stay:'||s::text,0));
 select org_id,ends_at into tenant,expiry from atl_private.stays where id=s and property_id=p and state='active' and ends_at>clock_timestamp();
 if not found or not exists(select 1 from atl_private.memberships m where m.org_id=tenant and m.user_id=atl_private.actor_id() and (m.role='owner' and m.property_id is null or m.role in ('manager','reception') and m.property_id=p)) then raise exception 'access denied'; end if;
 update atl_private.stay_access set revoked_at=clock_timestamp() where stay_id=s and revoked_at is null;
 insert into atl_private.stay_access(token_hash,org_id,property_id,stay_id,expires_at) values(h,tenant,p,s,expiry);
 return expiry;
end $$;
create function atl_private.vault_resolve_guest(h text) returns jsonb
language sql volatile security invoker set search_path=pg_catalog,atl_private as $$
 select jsonb_build_object('stayId',s.id,'propertyId',s.property_id,'expiresAt',least(a.expires_at,s.ends_at))
 from atl_private.stay_access a join atl_private.stays s on s.id=a.stay_id and s.property_id=a.property_id and s.org_id=a.org_id
 where a.token_hash=h and a.revoked_at is null and a.expires_at>clock_timestamp() and s.state='active' and s.ends_at>clock_timestamp()
$$;
create function atl_private.vault_revoke_guest(p uuid,s uuid) returns boolean
language plpgsql security invoker set search_path=pg_catalog,atl_private as $$
declare tenant uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended('stay:'||s::text,0));
 select org_id into tenant from atl_private.stays where id=s and property_id=p;
 if not found or not exists(select 1 from atl_private.memberships m where m.org_id=tenant and m.user_id=atl_private.actor_id() and (m.role='owner' and m.property_id is null or m.role in ('manager','reception') and m.property_id=p)) then raise exception 'access denied'; end if;
 update atl_private.stay_access set revoked_at=clock_timestamp() where stay_id=s and revoked_at is null;
 return found;
end $$;
revoke all on function atl_private.vault_issue_staff(uuid,text,integer),atl_private.vault_resolve_staff(text),atl_private.vault_revoke_staff(text),atl_private.vault_issue_guest(uuid,uuid,text),atl_private.vault_resolve_guest(text),atl_private.vault_revoke_guest(uuid,uuid) from public;
grant execute on function atl_private.vault_issue_staff(uuid,text,integer),atl_private.vault_resolve_staff(text),atl_private.vault_revoke_staff(text),atl_private.vault_issue_guest(uuid,uuid,text),atl_private.vault_resolve_guest(text),atl_private.vault_revoke_guest(uuid,uuid) to atl_identity_executor;
commit;
