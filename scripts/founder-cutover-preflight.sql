-- Read-only owner/admin preflight. No secrets, row content, or state changes.
-- Backup and restore evidence remains an external, mandatory gate.
select jsonb_build_object(
 'verified_founder_identity', (select count(*) from auth.users where lower(email)='atelvian@gmail.com' and email_confirmed_at is not null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=now())),
 'enabled_real_founder', (select count(*) from atl_private.commercial_founders f join auth.users u on u.id=f.user_id where f.enabled and lower(u.email)='atelvian@gmail.com' and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now())),
 'enabled_unverified_founders', (select count(*) from atl_private.commercial_founders f left join auth.users u on u.id=f.user_id where f.enabled and (u.id is null or u.email_confirmed_at is null or coalesce(u.is_anonymous,false) or u.banned_until>now())),
 'stage_roles', (select count(*) from pg_roles where rolname like 'atl_stage\_%' escape '\'),
 'stage_logins_enabled', (select count(*) from pg_roles where rolname like 'atl_stage\_%' escape '\' and rolcanlogin),
 'stage_connections', (select count(*) from pg_stat_activity where usename like 'atl_stage\_%' escape '\'),
 'production_logins', (select count(*) from pg_roles where rolname=any(array['atl_prod_identity','atl_prod_foundation','atl_prod_operations','atl_prod_commercial','atl_prod_rate'])),
 'production_logins_enabled', (select count(*) from pg_roles where rolname=any(array['atl_prod_identity','atl_prod_foundation','atl_prod_operations','atl_prod_commercial','atl_prod_rate']) and rolcanlogin),
 'private_tables', (select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='atl_private' and c.relkind in ('r','p')),
 'forced_rls_tables', (select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='atl_private' and c.relkind in ('r','p') and c.relrowsecurity and c.relforcerowsecurity),
 'portfolio_policies', (select count(*) from pg_policies where schemaname='atl_private' and tablename='properties' and ((policyname='commercial_founder_portfolio' and permissive='PERMISSIVE') or (policyname='commercial_founder_portfolio_guard' and permissive='RESTRICTIVE'))),
 'properties', (select count(*) from atl_private.properties),
 'site_versions', (select count(*) from atl_private.site_versions),
 'memberships', (select count(*) from atl_private.memberships),
 'storage_buckets', (select count(*) from storage.buckets),
 'storage_objects', (select count(*) from storage.objects)
) as cutover_inventory;
