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
- Render connector requested reauthorization; dashboard also requires sign-in. Existing documented origin https://atelvian-review.onrender.com. Browser health route showed Render Application Loading, not a proven healthy production service. Do not claim a new deployment.
- Cloudflare connected account: no zones; only a VETO Pages project and SOMI review Workers listed. Existing SOMI R35 and R35.1 review Workers preserved; SOMI PR #13 states inquiry intake is closed and handset uses demonstration state. Do not label them commercial.
- Current identity route uses Supabase password, verified getUser and PKCE; protected review uses synthetic provider and temporary role secrets. It must not expose real reset capability or accept real data.
- Factory site drafts use persistent DB; review profiles/media/intake/release journals use temporary local root, and the share links live in a process-local Map with 30-minute expiry. They are NOT commercial durable publication.

## Changes in this candidate
1. Reuse existing identity provider and handler. Add email password recovery request and dedicated PKCE callback, purpose-bound encrypted HttpOnly cookies, exact origin, CSRF, existing rate budgets, clean callback URL, matching verified email and recovery discriminator, password confirmation, no automatic staff sign-in, request global provider sign-out. Existing app sessions on other devices expire within their 15-minute lease; immediate global app-session revocation is not implemented. Hosted provider/SMTP and real email delivery still need E2E verification.
2. One-time founder activation SQL requires an actual confirmed Supabase identity for the explicitly designated founder email and refuses if an enabled synthetic founder remains. It never changes auth.users or passwords. Not executed on current review data.
3. Existing Founder Command and CRM CSS adopts Signature Olive (#414936, #F5F3ED, #222420, #929984). Other surfaces and hotel-specific design remain unchanged pending visual checks.
4. Node 24.24.0 focused test/identity-access.test.mjs: 7/7 (including 2 new recovery tests); mocks for external provider. Full release suite, real-mail E2E and physical device acceptance outstanding.

## Required commercial gates (existing modules, no duplicate rebuild)
1. Restore Render access and verify service/deploy/branch/config and separate live credentials. Choose isolated production DB or explicitly retire review access after backup while preserving existing data; do not promote review roles or fictional hotel data.
2. Compose production runtime with official Supabase identity, distinct restricted DB logins, commercial access and rate limits. Set confirmed site/recovery redirect URLs, authenticated email provider/SMTP and tested delivery. Owner sets own password using verified mailbox; verify UUID, execute guarded founder activation only after review isolation. Require real owner login, logout, reset, and tenant-negative tests. No shared credentials.
3. Reuse GENESIS/Hotel Factory, Founder Command (/studio/command), Inbox (/studio/inbox), Studio (/studio), Hotel Command (/team), Guest Intelligence (/stay). Add founder portfolio directory with explicit privilege/least-data review; do not bypass hotel membership for guest records. Existing synthetic founder route is not proof of permanent access.
4. Replace process-local publication/share with reviewed durable private store and release mapping; preserve existing media and master template. Require explicit publishing rights, domain ownership, rollback, recipient authorization and E2E restore/restart proof.
5. SOMI: keep its independent repository/database; reconcile approved hotel facts/profile/room inventory, verify contact/inquiry-only policy, approved owner identity, separate tenant, permanent guest QR and tested room access. No live reservation or payment changes without independent approval.
6. Verify full native/SQL/CI (previous startup_failure), security, authenticated isolation, restart/backup, mobile/Fold physical acceptance, current UI and production route smoke tests. Never advertise preview links as a commercial deployment.
