-- Dedicated empty ATELVIAN hosted staging project only. PostgreSQL 16+.
-- Disabled role shells: no credentials, no LOGIN, no direct schema or table grants.
begin;
do $$ begin
 if current_setting('server_version_num')::int<160000 then raise exception 'Requires PostgreSQL 16+'; end if;
 if exists(select 1 from atl_private.organizations) or exists(select 1 from auth.users) then raise exception 'Dedicated empty staging required'; end if;
 if (select count(*) from pg_roles where rolname in ('atl_identity_executor','atl_foundation_executor','atl_operations_executor','atl_rate_executor') and not rolcanlogin and not rolbypassrls and not rolsuper and not rolcreaterole and not rolcreatedb and not rolreplication)<>4 then raise exception 'Restricted executors required'; end if;
 if exists(select 1 from pg_roles where rolname in ('atl_stage_identity','atl_stage_foundation','atl_stage_operations','atl_stage_rate')) then raise exception 'Stage roles already exist; do not overwrite'; end if;
end $$;
create role atl_stage_identity nologin noinherit nocreaterole nocreatedb nosuperuser noreplication nobypassrls;
grant atl_identity_executor to atl_stage_identity with admin false, inherit false, set true;
create role atl_stage_foundation nologin noinherit nocreaterole nocreatedb nosuperuser noreplication nobypassrls;
grant atl_foundation_executor to atl_stage_foundation with admin false, inherit false, set true;
create role atl_stage_operations nologin noinherit nocreaterole nocreatedb nosuperuser noreplication nobypassrls;
grant atl_operations_executor to atl_stage_operations with admin false, inherit false, set true;
create role atl_stage_rate nologin noinherit nocreaterole nocreatedb nosuperuser noreplication nobypassrls;
grant atl_rate_executor to atl_stage_rate with admin false, inherit false, set true;
commit;
