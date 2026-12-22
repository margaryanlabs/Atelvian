# Production finalization — 2026-12-22
Status: release candidate work, production HOLD. No existing data deleted or moved.

## Source reconciliation
- main is cbadfd140cbc307b317984a7f69850f3df16febd, not the release candidate.
- Sovereign feature checkpoint PR #128: 8c40b217d97cd063b5e98ef64d28e1a86efa2308. Local historical report 882/882.
- Integration source: integration/sovereign-live-review-128 at 9ad34307b54bd607bb99b380be4ef1d3dbe335db, preserving the latest flagship and restored Private Collection. A separate branch avoids the #106/#107 ref accident. No force-push, merges, main edits, or changes to SOMI.
- Earlier integration evidence: docs/live-review/verification.json, 886/886 at ba043acaf29bb37f0c216542ea6a175afa2fec4a, not current-checkpoint evidence.

## Current checks
- Supabase project atelvian, hoiklwslvmxyeaarzgvd, ACTIVE_HEALTHY. 42 application migrations present, plus 2 operational role migrations. 41/41 atl_private tables with enabled AND forced RLS; no public tables. Seven restricted staging LOGIN roles exist with NOINHERIT and NOBYPASSRLS. 53 performance warnings for multiple permissive policies; no critical or warning security findings returned in that advisor snapshot, not an external security audit.
- Auth user count 0; founder account count 0; one enabled commercial founder has no verified auth.users match. Four property rows existed in the review database. Do not mix real hotel or guest records with synthetic founder access.
- Render connector reauthorized and inspected. https://atelvian-review.onrender.com/health returned status ok, mode isolated-staging, productionReady false after a free-tier cold start. No new deployment.
- Cloudflare connected account: no zones; only a VETO Pages project and SOMI review Workers listed. Existing SOMI R35 and R35.1 review Workers preserved; SOMI PR #13 states inquiry intake is closed and handset uses demonstration state. Do not label them commercial.
- Current identity route uses Supabase password, verified getUser and PKCE; protected review uses synthetic provider and temporary role secrets. It must not expose real reset capability or accept real data.
- Factory site drafts use persistent DB; review profiles/media/intake/release journals use temporary local root, and the share links live in a process-local Map with 30-minute expiry. They are NOT commercial durable publication.

## Changes in this candidate
1. Reuse existing identity provider and handler. Add email password recovery request and dedicated PKCE callback, purpose-bound encrypted HttpOnly cookies, exact origin, CSRF, existing rate budgets, clean callback URL, matching verified email and recovery discriminator, password confirmation, no automatic staff sign-in, request global provider sign-out. After provider password update, revoke all application staff sessions for the verified UUID under the same advisory lock as session issuance. Database permissions and lock prefix were checked on the existing Supabase project. If database revocation fails after password update, old sessions can survive until the 15-minute lease expires; real two-device recovery and failure handling still require live verification. Provider global sign-out is attempted, not confirmed. Hosted provider/SMTP and real email delivery still need E2E verification.
2. One-time founder activation SQL requires an actual confirmed Supabase identity for the explicitly designated founder email and refuses if an enabled synthetic founder remains. It never changes auth.users or passwords. Not executed on current review data.
3. Existing Founder Command and CRM CSS adopts Signature Olive (#414936, #F5F3ED, #222420, #929984). Other surfaces and hotel-specific design remain unchanged pending visual checks.
4. Node 24.24.0 focused test/identity-access.test.mjs: 7/7 (including 2 new recovery tests); mocks for external provider. Full release suite, real-mail E2E and physical device acceptance outstanding.

## Required commercial gates (existing modules, no duplicate rebuild)
1. Render access restored. Owner explicitly selected reuse of the existing Supabase with synthetic Review disabled before founder activation. Export/verify current database and ephemeral review media/journals, then suspend and drain Review, disable staging logins and revoke synthetic access via reviewed cutover SQL. Do not promote review roles or fictional hotel data.
2. Compose production runtime with official Supabase identity, distinct restricted DB logins, commercial access and rate limits. Set confirmed site/recovery redirect URLs, authenticated email provider/SMTP and tested delivery. Owner sets own password using verified mailbox; verify UUID, execute guarded founder activation only after review isolation. Require real owner login, logout, reset, and tenant-negative tests. No shared credentials.
3. Reuse GENESIS/Hotel Factory, Founder Command (/studio/command), Inbox (/studio/inbox), Studio (/studio), Hotel Command (/team), Guest Intelligence (/stay). Add founder portfolio directory with explicit privilege/least-data review; do not bypass hotel membership for guest records. Existing synthetic founder route is not proof of permanent access.
4. Replace process-local publication/share with reviewed durable private store and release mapping; preserve existing media and master template. Require explicit publishing rights, domain ownership, rollback, recipient authorization and E2E restore/restart proof.
5. SOMI: keep its independent repository/database; reconcile approved hotel facts/profile/room inventory, verify contact/inquiry-only policy, approved owner identity, separate tenant, permanent guest QR and tested room access. No live reservation or payment changes without independent approval.
6. Verify full native/SQL/CI (previous startup_failure), security, authenticated isolation, restart/backup, mobile/Fold physical acceptance, current UI and production route smoke tests. Never advertise preview links as a commercial deployment.

## Follow-up: confirmed Render access and portfolio candidate
Render was reconnected. Actual workspace belongs to atelvian@gmail.com. Seven web services; relevant services are free tier.
- atelvian-review: live dep-dclckelg1s2s73ai9h0g, SHA 9ad34307b54bd607bb99b380be4ef1d3dbe335db, manual deploy, start-review.mjs. Existing 7 staging pool variables and synthetic review identities confirmed. No changes.
- atelvian-platform: live dep-dcgt6gek1f9s73b6r95g, SHA 922e7fc5296ee210c45fa8d9dbeecc501f9122a2, genesis/cycle-001, automatic deploy. Not the current release.
- atelvian-private-staging: locked service at bf026ed8117abf04f51683c967063a22652b487c.
- atelvian-private-collection: live bf1ff215d6be0b6466d23ac90f292b0c9396336e, separate preserved master-template preview.
- No persistent disk is represented in these service configurations. Do not treat an ephemeral Render root as durable storage.
- Added an opt-in founder-only /studio/portfolio projection and links into existing command, Factory, CRM and settings. SQL migration 043 (not applied) grants only selected property metadata and uses a restrictive policy to deny even a non-founder hotel member under the commercial executor. The workspace only links to an editor if the independent owner membership exists; no arbitrary cross-tenant mutations. 034 rollback fixture authored, not executed. Node 24.24.0 focused identity and portfolio JS tests: 9/9. Portfolio remains off unless explicitly enabled by production composition after database review.
- Persistent application explicitly refuses simultaneous accessEnabled and commercialMode; this protects a private pilot boundary. Do not delete the check without auditing guest entitlement, pairing and existing stay/revocation operations. Existing publishing profiles, intake and handoff need a trusted persistent storage root and tenant-authorized dynamic binding before commercial release.

## Owner-confirmed cutover and recovery hardening
- Keep existing Supabase project and data; retire synthetic Review before founder activation (owner confirmed 2026-12-22). scripts/retire-synthetic-review.sql and activation preflight are prepared, NOT run. Review is kept up until verified data/media backup and replacement runtime are ready; suspension can otherwise discard ephemeral review files. No data deleted.
- Verified seven staging roles with LOGIN, zero visible staging connections at inspection, and the identity executor's existing SELECT/UPDATE privileges and RLS policy on staff_sessions. No new grants required for staff revocation. Existing entitlement read permission checked.
- Node 24.24.0 focused command, inbox, identity transaction, portfolio and identity access: 45/45 passed. SQL fixtures, provider SMTP, complete repository test suite, mobile browser and physical device checks remain outstanding. GitHub Actions run 51152263369 failed at startup (no jobs).
