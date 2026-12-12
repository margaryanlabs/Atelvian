#!/bin/sh
# Explicit disposable test URL required. Never point at production.
set -eu
: "${ATELVIAN_DISPOSABLE_DATABASE_URL:?Set disposable database URL}"
[ "${ATELVIAN_CONFIRM_DISPOSABLE:-}" = "YES_DISPOSABLE" ] || { echo 'Disposable confirmation required' >&2; exit 1; }
for file in database/migrations/*.sql database/tests/*.sql; do
  psql -X -v ON_ERROR_STOP=1 "$ATELVIAN_DISPOSABLE_DATABASE_URL" -f "$file"
done
