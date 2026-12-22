-- Owner-authorized one-time operation, NOT an application migration.
-- Run only against the verified commercial database after synthetic access
-- is isolated and the founder has confirmed their own email via Supabase.
-- No auth.users modification, password assignment, or email-based runtime grant.
begin;
do $$
declare founder uuid;
begin
 perform pg_advisory_xact_lock(hashtext('atelvian-founder-provisioning'));
 if exists(select 1 from pg_roles where rolname like 'atl_stage\_%' escape '\' and rolcanlogin)
    or exists(select 1 from pg_stat_activity where usename like 'atl_stage\_%' escape '\')
 then raise exception 'Staging database access remains active; isolate review first'; end if;
 select id into strict founder from auth.users
  where lower(email)='atelvian@gmail.com' and email_confirmed_at is not null
    and not coalesce(is_anonymous,false)
    and (banned_until is null or banned_until<=now());
 if exists (
  select 1 from atl_private.commercial_founders f
  left join auth.users u on u.id=f.user_id
  where f.enabled and (u.id is null or u.email_confirmed_at is null or coalesce(u.is_anonymous,false))
 ) then raise exception 'Enabled synthetic or unverified founder detected; isolate review before activation'; end if;
 if exists(select 1 from atl_private.commercial_founders where user_id=founder and not enabled) then
  raise exception 'Founder access previously disabled; explicit separate review required';
 end if;
 insert into atl_private.commercial_founders(user_id,enabled) values(founder,true)
 on conflict(user_id) do nothing;
 if not exists(select 1 from atl_private.commercial_founders where user_id=founder and enabled)
  then raise exception 'Founder not activated'; end if;
end $$;
commit;
