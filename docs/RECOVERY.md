# Recovery and database gate — Cycle 012
No production connection, grants or credentials created. PostgreSQL 15+ disposable database required. Run scripts/verify-db.sh only against a newly created test database with ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE. SQL fixture roles need a privileged test operator. The adapter takes an injected pg-compatible pool; the application still uses memory. No arbitrary SQL API; transaction-local actor context is trusted backend only, not authentication. Session table is deny-all and has no issuer or resolver yet.
Backup plan: use authorized encrypted provider backup or pg_dump custom format with a dedicated backup operator, protect credentials and guest data, record database version and migration commit. Restore into a separate disposable database, compare scoped table counts and reservation/night invariants, validate roles/policies and run read-only smoke queries. Never restore over active hotel data. No backup or restore has actually been performed. RPO/RTO not measured.
SQL 004 adds cash recording and allocated room check-in, unique receipt idempotency, and session storage. Concurrent cross-booking receipt collision rejects via unique constraint; caller may retry safely. Check-in requires local arrival/departure dates and exact allocation. Remaining: transactional checkout, identity adapter, audit and cash refunds, session lifecycle, full persistent application, parallel DB tests, guest access. No production claims.

## SOV-24 · Disposable recovery rehearsal

Use the local Docker default context, a reviewed local postgres:16 image, Node 22 and the same prerequisites as verify:db:isolated. Run from the repository root.

```sh
ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE node scripts/verify-recovery.mjs
```

The script accepts no database URL, restore destination or backup path. The existing verifier runs all migrations and fixtures twice on separate fresh clusters. Both have networking disabled and no published ports or host mounts. The target uses its own migrations for cluster roles. The database restored from the archive is newly created from template0, with public CONNECT revoked before import. The custom-format archive remains in process memory. Both containers are removed on exit.

The source contains two fictional hotels, isolated site versions, a two-night allocation, an active stay, a pending invitation, audit, staff and guest sessions. Revocations deliberately occur **after** the snapshot. The verifier compares row counts, row fingerprints, policies and forced RLS at the snapshot boundary. A missing night aborts the transaction. The subsequent clean rehearsal quarantines old credentials, cancels outstanding invitations, disables founders and marks non-owner memberships revoked. Read-only role checks confirm separate owner scopes, preserved audit, no active invitation and no access for the former manager. It also checks the source remains unchanged by recovery.

Keep any real restored system offline. A snapshot can predate withdrawals, corrections, role changes, guest checkout, consent changes and entitlement suspension. Reconcile the authoritative later audit and operational events before admitting traffic. Reconfirm owners, grant fresh roles where approved, rotate credentials, verify terms and payment records. Restore the matching private asset store, reviews, profile decisions and publication/revocation journals under separate controls. Never reissue an invitation or republish from a backup alone.

This synthetic exercise does not test provider snapshots, encryption at rest, off-site retention, private filesystem recovery, production-scale consistency, point-in-time replay, RTO or RPO. The printed duration excludes cluster creation and backup. No production command or production authorization is implied.
