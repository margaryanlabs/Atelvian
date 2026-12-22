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

## Commercial quarantine after 023

Use the same two-cluster command above. The source now includes an independently reviewed, qualified presentation request with a corrected location, an owner association, a trial and a platform restriction. The source owner removes the association after the archive. The founder records consent withdrawal and trial suspension after that same snapshot. The restored database therefore holds older, more permissive facts. Compare the original and restored states before applying any controls.

The rehearsal checks all ATELVIAN roles in the offline target, receipt and term history, and property review sequence. It tests transactional rollback for a missing night, missing receipt event, missing term event, a review gap and unexpected executor connectivity. Restrictive RLS policies in the disposable target deny commercial reads and writes across eight tables. This preserves the archived facts without fabricating later customer decisions. Even a test reinstatement of a founder inside a rolled-back transaction cannot make that receipt visible. The owner cannot resolve the old association or use restored website allowances. Intake cannot accept fresh requests during this hold.

The hold is an isolated test, not a live recovery procedure. Superusers, backup administrators, database ownership and the private filesystem require separate controls. Keep the database disconnected, review all audit sources and reconcile withdrawals, entitlements and file journals before any traffic. Replaying post-snapshot changes, provider recovery and authorization to resume operations remain separate gates.

### Reception hold after migration 030

The rehearsal also seeds an owner-issued pending stay pairing. During quarantine cancel every outstanding challenge in `atl_private.stay_pairings` before restoring access, including those issued by owners. Retain redeemed and cancelled history. The smoke check fails if any pending challenge survives. Never rely on waiting for a code to expire or on staff revocation alone.

## Hospitality recovery rehearsal

Use the same isolated two-cluster command above after migration 039. The exercise runs entirely on synthetic reservations and service requests. The database is isolated throughout. Do not apply its target-only policies to a running hotel.

The source records GEL 40 in synthetic cash against a two-night GEL 200 quote. A later rate window makes those dates worth GEL 230 for a fresh request. A fulfilled order for GEL 25 is acknowledged before a new request for GEL 27.50. After the snapshot, the source declines that repeat request and withdraws the item. The restored archive still shows the earlier pending request. Reconcile every later decision with the source before dispatching work or reopening a menu.

Before quarantine, the check verifies one physical room throughout the stay, the allocation bounds, each dated quote line, the captured currency, total, recorded cash and order read versions. It rejects a missing or inconsistent nightly breakdown. Historical records without itemized quotes need separate reconciliation. Current prices cannot reconstruct what a guest accepted.

The rehearsal tests a shortened stay with excess inventory, a changed nightly amount, a duplicate date, a missing receipt and a future order acknowledgement. Each failed transaction must leave the archived rows and policies untouched. In the valid offline copy, restrictive policies prevent executor access to reservations, allocated nights, rates, recorded cash, the catalogue, service orders and read receipts. Probes check an owner read and rate write, and a revoked guest session. The repeat quarantine must preserve all evidence and leave the source intact.

Rollback · stop the disposable rehearsal and revert its script changes. The fixture has no application migration or external target. The production recovery plan, protected backups, asset restoration, post-snapshot reconciliation, RPO and RTO remain independent gates.

## Restoring private proposal decisions

Use the isolated recovery rehearsal with migrations 040 and 041. The synthetic owner approves a G19 edition through the existing presentation before the archive. The source owner then withdraws approval and removes the link. The source also records a separate withdrawal of contact consent and a suspended plan. Check the source independently after every restore.

Before quarantine, compare every restored row and policy to the archive inventory. Check the proposal against its hotel path, site version and language, verify the offer currency and disclosure interval, require the scope and terms, and recompute the original total from the recorded setup and monthly amounts. The drill injects seven inconsistencies and requires each failed transaction to leave the restored inventory intact.

A valid archive still predates the withdrawal. In the isolated target, keep the historical document, prevent the owner from reopening or changing it through the executor, and deny founder access to the timeline. Repeat quarantine and compare both inventories. Keep the target offline. Reconcile all later withdrawals, permissions, invitation rotations, protected files and operator evidence with the authoritative sources before any separately authorized recovery. Matching arithmetic cannot authenticate a proposal.

Rollback by reverting the rehearsal changes together. No production restore, credentials, live records, recovery service levels or external backup validation are part of this test.
