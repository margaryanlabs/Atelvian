-- Owner chose reuse of the existing Supabase database. This is a deliberate
-- cutover operation, NOT an application migration and NOT run automatically.
-- First export/verify review media, journals and database backup; suspend review
-- services and drain all connections, verify no other workload uses these roles.
-- Preserve hotels, concepts, memberships, media, and commercial history.
-- Login disablement and founder state changes are reversible by reviewed admin.
begin;
do $$
declare role_name text;
begin
 perform pg_advisory_xact_lock(hashtext('atelvian-founder-provisioning'));
 if exists(select 1 from pg_stat_activity where usename like 'atl_stage\_%' escape '\')
 then raise exception 'Review connections remain active; stop and drain review services'; end if;
 foreach role_name in array array['atl_stage_budget','atl_stage_commercial','atl_stage_foundation',
  'atl_stage_identity','atl_stage_intake','atl_stage_operations','atl_stage_rate'] loop
  if not exists(select 1 from pg_roles where rolname=role_name)
  then raise exception 'Unexpected review role inventory'; end if;
  execute format('alter role %I nologin',role_name);
 end loop;
 if exists(select 1 from pg_roles where rolname like 'atl_stage\_%' escape '\' and rolcanlogin)
 then raise exception 'Unrecognized active review role'; end if;
 -- Only prior synthetic founder IDs with no Auth account; preserve their rows.
 update atl_private.commercial_founders f set enabled=false
 where f.enabled and not exists(select 1 from auth.users u where u.id=f.user_id);
 -- Revoke only old unbound staff credentials. No verified identity is affected.
 update atl_private.staff_sessions s set revoked_at=clock_timestamp()
 where s.revoked_at is null and not exists(select 1 from auth.users u where u.id=s.user_id);
end $$;
commit;
