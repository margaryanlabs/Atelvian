#!/bin/sh
# Fresh disposable cluster only. Never point at production or a shared cluster.
set -eu
: "${ATELVIAN_DISPOSABLE_DATABASE_URL:?Set disposable database URL}"
[ "${ATELVIAN_CONFIRM_DISPOSABLE:-}" = "YES_DISPOSABLE" ] || { echo 'Disposable confirmation required' >&2; exit 1; }
command -v psql >/dev/null 2>&1 || { echo 'PostgreSQL client required' >&2; exit 1; }
export PGCONNECT_TIMEOUT="${PGCONNECT_TIMEOUT:-5}"
db_ok=$(psql -X -v ON_ERROR_STOP=1 -At "$ATELVIAN_DISPOSABLE_DATABASE_URL" -c "select current_database() ~ '^atelvian_test_[a-z0-9_]+$' and current_setting('server_version_num')::int >= 150000 and not exists(select 1 from pg_namespace where nspname='atl_private') and not exists(select 1 from pg_roles where rolname ~ '^atl_')")
[ "$db_ok" = "t" ] || { echo 'Expected fresh isolated PostgreSQL 15+ cluster and atelvian_test_* database; refusing migration' >&2; exit 1; }
for file in database/migrations/*.sql database/tests/*.sql; do
  printf 'Verifying %s\n' "$file"
  psql -X -v ON_ERROR_STOP=1 "$ATELVIAN_DISPOSABLE_DATABASE_URL" -f "$file"
done
echo 'Migration and fixture scripts completed; parallel concurrency, restore and deployment acceptance remain separate.'
