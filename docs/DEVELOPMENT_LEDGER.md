## ALPHA · 2026-12-22 · Protected Live Review · founder acceptance pending

[Open Review Center](https://atelvian-review.onrender.com/review) · [Deployment handoff and access](DEPLOYMENT_HANDOFF.md) · [Verification](live-review/verification.json)

Branch integration/sovereign-live-review-128 from #128. Deployed code ba043acaf29bb37f0c216542ea6a175afa2fec4a. This documentation commit records the checkpoint. Synthetic data only. Local 886/886, PostgreSQL 17.12 migrations 42 and scenarios 33. Six online roles, guest QR, housekeeping, order and restart checked. CI startup_failure. Provider SSL enforcement, real identity, durable publishing, independent device and founder approval still open. Preserve all original roadmap items and the #106 / #107 incident below. No production release.

## ALPHA · Live review · [Draft #128](https://github.com/margaryanlabs/Atelvian/pull/128)

SOV-11 / 13 / 24A · V1 G26.01 · implemented-private · feature/sovereign-departure-order-review. Base b6430d6a4ade2441d3d31916396af07368d753de. Implementation b94079d2d746b3a7b3919fe267d7ec9ee9be1d79. The following documentation commit is the checkpoint. Verify the remote tip and read the #106 / #107 incident before integration.

Reconcile guest orders by reservation, including expired stays and prior fulfillment. Refresh after checkout to catch last-minute orders. Preserve turnover and revocation independently. [Evidence and rollback](UNITY.md#departure-order-review) · [Приёмка на русском](sovereign-26/commercial-rehearsal-ru.md).

Local checks · Node 24.22.3 npm run verify:release 882/882 and Node 22.24.0 node scripts/verify-release.mjs 882/882. Focused desk, vault and adapter checks 52/52. PostgreSQL 16 passed 42 migrations and 33 fixtures. TLS Chromium node scripts/verify-factory-postgres.cjs --hospitality-pilot, --handoff-pilot and --module-pilot passed including 12 departure viewports, order substitution denial, repeated checkout protection, proposal withdrawal and concurrent module overrides. Verified 13 acceptance guide links.

External gates · GitHub Actions startup_failure on implementation run 51012468418, zero jobs. Independent security, rights, devices, owner, timing, provider and domain approval remain open. No merge, delivery, payment, production or SOMI changes.

Owner directive · Pause feature work. Integrate this checkpoint for protected online review with synthetic hotels, verify infrastructure and working links, then wait for personal acceptance. Preserve all outstanding roadmap work. Check every remote head before creating a branch.

## ALPHA · Accelerated commercial execution · [Draft #127](https://github.com/margaryanlabs/Atelvian/pull/127)

SOV-11 / 12 / 13 / 24A · G14 / G17 / G26 · implemented-private · feature/sovereign-guest-order-withdrawal. Base 57ac35b38fbb909518a8e8105c818c2efa95d702. Implementation 54b0ce3c11dbf743222a7f437cbc896a84884d50. The next documentation commit is the checkpoint. Verify the remote tip and read the #106 / #107 incident in SOVEREIGN_P0_RESUME before integration.

Let a verified guest withdraw a pending service order. Reconcile the original price, version, read receipt, reception queue and owner totals. Preserve hotel decisions after acceptance.

Changed paths · database/migrations/042_guest_order_withdrawal.sql, database/tests/033_guest_order_withdrawal.sql, public/styles.css, scripts/verify-factory-staff.cjs, src/identity-vault.mjs, src/persistent-application.mjs, src/postgres-adapter.mjs, src/stay-services.mjs, src/unity-workspace.mjs, test/stay-services.test.mjs. [Evidence and rollback](PULSE.md#withdraw-a-pending-order).

Local checks · Node 24.22.3 npm run verify:release 878/878 and Node 22.24.0 node scripts/verify-release.mjs 878/878. PostgreSQL 16 passed 42 migrations and 33 fixtures. TLS Chromium node scripts/verify-factory-postgres.cjs --hospitality-pilot passed, including 24 new viewport checks, page 43 of the 517-order history and the simultaneous acceptance test. Disposable node scripts/verify-recovery.mjs passed on two isolated clusters including seven rejected proposal faults.

External gates · GitHub Actions startup_failure on implementation run 51011063412. Independent security, retention, physical devices, operator timing, provider identity, owner acceptance, rights and domain authorization remain open. Preserve outreach restrictions. No merge, production action, delivery, payment or SOMI change.

Next · SOV-11 / 13 · Connect reception departure review to outstanding service orders for the exact stay. Preserve access revocation and permit historical reconciliation after checkout. Check all remote heads before creating a branch. Use high reasoning for tenant access and commercial evidence.

## ALPHA · Accelerated commercial execution · [Draft #126](https://github.com/margaryanlabs/Atelvian/pull/126)

SOV-24 / 24A / 26 · G19 / G23 · implemented-private · feature/sovereign-proposal-recovery-quarantine. Base 47c9e74c34e8cf7e4cfa6f2297a33d92efc4bc09. Implementation e074f93c2b67d6bfbdfda8dfde11ee1c4218ee5a. The next documentation commit is the checkpoint. Verify the remote tip and read the #106 / #107 incident in SOVEREIGN_P0_RESUME before integration.

Rehearse recovery of a proposal after later approval withdrawal, unlink, separate consent withdrawal and plan suspension on the source. Validate historical terms and preserve the offline hold. No user interface change.

Changed paths · scripts/recovery-commercial.mjs, scripts/verify-recovery.mjs. [Evidence and rollback](RECOVERY.md#restoring-private-proposal-decisions).

Local checks · Node 24.22.3 npm run verify:release 876/876 and Node 22.24.0 node scripts/verify-release.mjs 876/876. ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE node scripts/verify-recovery.mjs passed on two networkless PostgreSQL 16 clusters, each with 41 migrations and 32 fixtures. Seven additional proposal faults rolled back. Offline reads and writes denied. Unchanged source and idempotent quarantine verified.

External gates · GitHub Actions startup_failure on implementation run 51009850315. Independent security, retention, physical devices, operator timing, provider identity, owner acceptance, rights and domain authorization remain open. Preserve outreach restrictions. No merge, production action, delivery, payment or SOMI change.

Next · SOV-11 / 12 / 13 · Let an active guest withdraw a pending service order before staff acceptance. Keep the guest receipt, staff queue, price and hotel day consistent. Check all remote heads before creating a branch. Use high reasoning for tenant access and commercial evidence.

## ALPHA · Accelerated commercial execution · [Draft #125](https://github.com/margaryanlabs/Atelvian/pull/125)

SOV-05 / 11 / 22 · G19 / G21 / G23 · implemented-private · feature/sovereign-approved-onboarding-checks. Base fb9bae9bdec3b58d8f608308157f68fa4d2218d9. Implementation 5864682c3601de58b5fc9f9e13e9a18cee1d6b63. The next documentation commit is the checkpoint. Verify the remote tip and read the #106 / #107 incident in SOVEREIGN_P0_RESUME before integration.

Owner overview, Activation and Launch review now recheck the linked proposal. Later withdrawal blocks earlier operator evidence and removal cannot silently restore the unlinked path. The decision does not change entitlements, free registration or the independent G19 display grant.

Changed paths · scripts/verify-handoff.cjs, src/factory-activation-http.mjs, src/factory-activation-view.mjs, src/factory-activation.mjs, src/factory-launch.mjs, src/factory-owner-view.mjs, src/factory-publishing-http.mjs, src/persistent-application.mjs, src/presentation-handoff.mjs, src/private-studio.mjs, test/factory-activation.test.mjs, test/presentation-handoff.test.mjs. [Evidence and rollback](GENESIS_PROFILES.md#linked-proposal-checks-before-onboarding).

Local checks · Node 24.22.3 npm run verify:release 876/876. Focused activation, owner, publishing and handoff 53/53. PostgreSQL 16 passed 41 migrations and 32 fixtures. TLS Chromium node scripts/verify-factory-postgres.cjs --handoff-pilot and --activation-pilot passed including 24 linked onboarding viewport checks, agreement and module tests, post-approval withdrawal, concurrent registration and invitation rotation.

External gates · GitHub Actions startup_failure on implementation run 51009177264. Independent security, retention, physical devices, operator timing, provider identity, owner acceptance, rights and domain authorization remain open. Preserve outreach restrictions. No merge, production action, delivery, payment or SOMI change.

Next · SOV-24 / 24A · Rehearse a restore with a saved proposal followed by a later owner withdrawal on the authoritative source. Preserve commercial quarantine. Check all remote heads before creating a branch. Use high reasoning for tenant access and commercial evidence.

## ALPHA · Accelerated commercial execution · [Draft #124](https://github.com/margaryanlabs/Atelvian/pull/124)

SOV-10 / 22 / 24A · G19 / G23 · implemented-private · feature/sovereign-founder-proposal-pipeline. Base 482e37bbc4661c1745fa9dedd558626e6c84978b. Implementation a68a0a34983d4d5c9a418409223287ca0788e5b5. The next documentation commit is the checkpoint. Verify the remote tip and read the #106 / #107 incident in SOVEREIGN_P0_RESUME before integration.

Founder Command reconciles pending, approved and withdrawn proposal decisions against each latest qualifying receipt. Historical timestamps only. Recheck access privately before onboarding.

Changed paths · database/migrations/041_proposal_history.sql, database/tests/032_proposal_history.sql, scripts/verify-founder-command.cjs, scripts/verify-handoff.cjs, src/founder-command.mjs, src/founder-inbox-view.mjs, src/founder-inbox.mjs, src/founder-review.mjs, test/founder-command.test.mjs, test/founder-inbox.test.mjs. [Evidence and rollback](FOUNDER_SOVEREIGN.md#proposal-decisions-in-founder-command).

Local checks · Node 24.22.3 npm run verify:release 873/873. Focused node --test --test-isolation=none test/founder*.test.mjs 42/42. Disposable PostgreSQL 16 passed 41 migrations and 32 fixtures. TLS Chromium node scripts/verify-factory-postgres.cjs --command-pilot and --handoff-pilot passed including queue counts, withdrawal, consent holds, receipt navigation and 24 proposal queue viewport checks.

External gates · GitHub Actions startup_failure on implementation run 51008308423. Independent security, retention, physical devices, operator timing, provider identity, owner acceptance, rights and domain authorization remain open. Preserve outreach restrictions. No merge, production action, delivery, payment or SOMI change.

Next · SOV-05 / 11 / 22 · Check the current linked owner decision across onboarding, Activation and Launch review. Preserve independent operator evidence and the free preview path. Check all remote heads before creating a branch. Use high reasoning for tenant access and commercial evidence.

## ALPHA · Accelerated commercial execution · [Draft #123](https://github.com/margaryanlabs/Atelvian/pull/123)

SOV-05 / 22 / 24A · G19 / G21 · implemented-private · feature/sovereign-owner-proposal-record. Base d750e2c2d703dcb7d27252823e82d7dc678d7df4. Implementation f9e7375f7bc0cd6d78ab299504ee2faa5017a307. The next documentation commit is the checkpoint. Verify the remote tip and read the #106 / #107 incident in SOVEREIGN_P0_RESUME before integration.

The linked owner can approve one exact edition, reopen the saved terms and withdraw permanently. Recheck authorization on every read. Resolve conflicting submissions under the existing locks. Preserve the independent G19 calculator and G23 checks.

Changed paths · database/migrations/040_owner_proposal.sql, database/tests/031_owner_proposal.sql, public/factory-proposal.css, scripts/verify-handoff.cjs, src/factory-proposal-view.mjs, src/factory-publishing-http.mjs, src/presentation-handoff.mjs, test/presentation-handoff.test.mjs. [Evidence and rollback](GENESIS_PROFILES.md#owner-decision-on-a-linked-proposal).

Local checks · Node 24.22.3 npm run verify:release 870/870. Disposable PostgreSQL 16 passed 40 migrations and 31 fixtures. TLS Chromium node scripts/verify-factory-postgres.cjs --handoff-pilot passed including the #116 return path, independent roles, two concurrent confirmations, grant removal, withdrawal, replay and 24 proposal viewport checks.

External gates · GitHub Actions startup_failure on implementation run 51007485739. Independent security, retention, physical devices, operator timing, provider identity, owner acceptance, rights and domain authorization remain open. Preserve outreach restrictions. No merge, production action, delivery, payment or SOMI change.

Next · SOV-10 / 22 · Reconcile approval, withdrawal and pending proposals in Founder Command without disclosing private terms. Check all remote heads before creating a branch. Use high reasoning for tenant access and commercial evidence.

## ALPHA · Accelerated commercial execution · [Draft #122](https://github.com/margaryanlabs/Atelvian/pull/122)

SOV-05 / 08 / 22 · G12 / G21 · feature/sovereign-private-inquiry-reply-preview · implemented-private. Base cb81e93be0f4619304c49be697b956ac39485b49. Implementation de64bbddbd39f40465c3834a8df29a86003e55db. Use the following documentation commit as the checkpoint. Verify remote heads before continuing.

A private fictional inquiry can recover from a room capacity mismatch. Owners see an approved category picture, qualifying options and a separate sample response in English or Russian. No delivery, live availability, payment or storage. Read the #106 / #107 branch incident in SOVEREIGN_P0_RESUME before integration.

Changed paths · public/factory-publishing.css, scripts/verify-inquiry.cjs, src/factory-inquiry.mjs, test/factory-inquiry.test.mjs. See [GENESIS](GENESIS_PROFILES.md#inquiry-correction-and-reply-preview) for review evidence and rollback.

Local evidence · Node 24.22.3 npm run verify:release 867/867. Node 22.24.0 passed 867/867 too. 38/38 focused. TLS Chromium --inquiry-pilot passed 60 inquiry viewport checks plus 12 launch checks. Disposable PostgreSQL 16 with 39 migrations and 30 fixtures. Site unchanged. Contact withdrawal, role loss and suspension denied access.

External gates · GitHub Actions startup_failure with zero jobs for PR / push 51004590641 / 51004566712 on the implementation. Independent device and security review, operator timing, owner approval, verified identity, rights, domain and provider access remain open. Preserve outreach exclusions. No merge, force push, production action, delivery, payment or SOMI change.

Next · SOV-05 / 22 · Review owner proposal handoff from the private hotel workspace, preserving the approved version and withdrawal checks. Keep real prospect outreach and provider authorization separate. Check the exact proposed branch name against all remote refs. Use high reasoning for rights and tenant access.

## ALPHA · Accelerated commercial execution · [Draft #121](https://github.com/margaryanlabs/Atelvian/pull/121)

SOV-24 / 24A / 26 · G15 / G23 · feature/sovereign-hospitality-restore-gate · implemented-private. Base f93b28605043cf873e75c3d77ad8319816855964. Implementation 76c97e401b44ccb7fdb52c57eb2a3e076c3d72af. Use the following documentation commit as the checkpoint. Verify remote heads before continuing.

Rehearse two-cluster recovery of captured nightly rates, cash records, pending repeat orders and historical receipts. Quarantine the restored records, reject five additional inconsistent cases and preserve the source. Integration warning · see the #106 and #107 ref incident in SOVEREIGN_P0_RESUME before any review or integration. The stored SHA comparisons preserve both original diffs.

Changed paths · scripts/recovery-hospitality.mjs, scripts/verify-recovery.mjs. See [Recovery](RECOVERY.md#hospitality-recovery-rehearsal) for review evidence and rollback.

Local evidence · Node 24.22.3 npm run verify:release 865/865. Node 22.24.0 also passed 865/865. Disposable PostgreSQL 16 source and target each passed 39 migrations and 30 fixtures. Recovery, restricted reads and writes, idempotent hold and source comparison passed. TLS Chromium onboarding and activation-pilot passed including three synthetic tenants, 24 denied foreign reads, owner terms and concurrent enrollment. Identity SDK responses local only.

External gates · GitHub Actions startup_failure with zero jobs for PR / push 51003760943 / 51003722109 on the implementation. Independent device and security review, operator timing, owner approval, verified identity, rights, domain and provider access remain open. Preserve outreach exclusions. No merge, force push, production action, delivery, payment or SOMI change.

Next · SOV-05 / 08 / 22 · Continue from the latest verified branch with the owner-reviewed inquiry and proposal journey. Check scope and existing routes first. Keep private hospitality access separate from commercial activation. Confirm a new branch name is unused on the remote. Use high reasoning for rights and tenant access.

## ALPHA · Accelerated commercial execution · [Draft #120](https://github.com/margaryanlabs/Atelvian/pull/120)

SOV-10 / 16 / 22 · feature/sovereign-inactive-plan-checks · implemented-private. Base 137d967bc8d56f2150eeecdda40363fe1caa6790. Implementation 0ae5d4a7dfa58f674a4d4cb3cdd9cb7d65aa0c08. Use the following documentation commit as the checkpoint. Verify remote heads before continuing.

Founder Command compares expired and suspended terms against owner-supplied IDs. No directory, automatic renewal or change of access. Branch incident · a normal fast-forward initially moved the existing #106 head from 2d8ec8805cea57007efc2e356402ae6f0407e9c9 to 0ae5d4a7dfa58f674a4d4cb3cdd9cb7d65aa0c08. Review #120 on its own branch. Check #106 before integration. Restoring its original ref requires separate explicit authorization.

Changed paths · scripts/verify-founder-command.cjs, src/commercial-bridge.mjs, src/founder-command.mjs, src/module-settings.mjs, src/persistent-application.mjs, test/founder-command.test.mjs, test/module-settings.test.mjs. See [MERIDIAN](MERIDIAN.md#review-inactive-terms) for review evidence and rollback.

Local evidence · Node 24.22.3 npm run verify:release 865/865. 24/24 focused. TLS Chromium --command-pilot on disposable PostgreSQL 16 with 39 migrations and 30 fixtures. Inactive terms at 12 sizes, suspension precedence, expiry, permissions and revocation passed.

External gates · GitHub Actions startup_failure with zero jobs for PR / push 51003070764 / 51002930523 / 51003044073 / 51002922182 on the implementation. Independent device and security review, operator timing, owner approval, verified identity, rights, domain and provider access remain open. Preserve outreach exclusions. No merge, force push, production action, delivery, payment or SOMI change.

Next · SOV-24 / 24A · Exercise backup and recovery with reservation and service receipts, night rates and pending orders under isolation. Check new branch names against every remote head. Use high reasoning for rights and tenant access.

## ALPHA · Accelerated commercial execution · [Draft #119](https://github.com/margaryanlabs/Atelvian/pull/119)

SOV-11 / 13 / 24A · G15 · feature/sovereign-nightly-rates · implemented-private. Base 005755abbb3e6c2aae3b58956fb0a4fa9b2112db. Implementation b0a0d094728e81990c0bcf51a0e7c2b97df5758a. Use the following documentation commit as the checkpoint. Verify remote heads before continuing.

Owners and managers compare proposed prices with current rates and approve one date range. Changes are atomic, audited and limited to new quotes. A concurrent edit requires review.

Changed paths · database/migrations/039_nightly_rate_review.sql, database/tests/030_nightly_rate_review.sql, scripts/verify-factory-staff.cjs, src/persistent-application.mjs, src/postgres-adapter.mjs, src/reception.mjs, test/reception.test.mjs. See [Reservations](RESERVATIONS.md#nightly-rate-windows) for review evidence and rollback.

Local evidence · Node 24.22.3 npm run verify:release 864/864. 24/24 focused. Fresh PostgreSQL 16 passed 39 migrations and 30 fixtures. TLS Chromium --hospitality-pilot passed with 12 rate comparison sizes, reception denial, stale review, reprice and preserved booking. No real hotel records.

External gates · GitHub Actions startup_failure with zero jobs for PR / push 51002411161 / 51002377452 on the implementation. Independent device and security review, operator timing, owner approval, verified identity, rights, domain and provider access remain open. Preserve outreach exclusions. No merge, force push, production action, delivery, payment or SOMI change.

Next · SOV-10 / 16 / 22 · Review expired and suspended terms from Founder Command using only owner-supplied IDs. Keep renewal and reactivation separate. Use high reasoning for rights and tenant access.

## ALPHA · Accelerated commercial execution · [Draft #118](https://github.com/margaryanlabs/Atelvian/pull/118)

SOV-11 / 13 / 24A · G15 · feature/sovereign-desk-quotes · implemented-private. Base 448f1750a87c9e68f8c62334b992b06552156f1d. Implementation da0f8e8ce2c07855fce4c92fd193f2fbe65a3140. Use the following documentation commit as the checkpoint. Verify remote heads before continuing.

Reception reviews walk-in or phone rates and continuous inventory before saving. A changed nightly quote rolls back and prompts for a new review. Room confirmation remains a separate decision.

Changed paths · public/styles.css, scripts/verify-factory-staff.cjs, src/persistent-application.mjs, src/postgres-adapter.mjs, src/reception.mjs, test/reception.test.mjs. See [Reservations](RESERVATIONS.md#reception-quote-review) for review evidence and rollback.

Local evidence · Node 24.22.3 npm run verify:release 862/862. 22/22 focused. TLS Chromium --hospitality-pilot passed including 12 quote sizes, no write on preview, stale rollback, edit, replay, overlapping and adjacent nights. Disposable PostgreSQL 16, 38 migrations and 29 fixtures.

External gates · GitHub Actions startup_failure with zero jobs for PR / push 51001677475 / 51001652321 on the implementation. Independent device and security review, operator timing, owner approval, verified identity, rights, domain and provider access remain open. Preserve outreach exclusions. No merge, force push, production action, delivery, payment or SOMI change.

Next · SOV-11 / 13 · Give owners and managers a reviewed nightly rate change for a bounded date range without repricing existing reservations. Use high reasoning for rights and tenant access.

## ALPHA · Accelerated commercial execution · [Draft #117](https://github.com/margaryanlabs/Atelvian/pull/117)

SOV-11 / 12 / 13 / 24A · G14 / G15 · feature/sovereign-repeat-service · implemented-private. Base 3ddf38dce3c31a1d77da580d307eb87dd56279f2. Implementation a9e190a868493785227409a5df5cdd20bc418ffc. Use the following documentation commit as the checkpoint. Verify remote heads before continuing.

Guests can request a fulfilled service again at the current price with a fresh confirmation. Receipts retain original amounts. Late checkout, withdrawn services and items with open requests have no repeat shortcut.

Changed paths · public/styles.css, scripts/verify-factory-staff.cjs, src/identity-vault.mjs, src/persistent-application.mjs, src/stay-services.mjs, src/unity-workspace.mjs, test/stay-services.test.mjs. See [PULSE](PULSE.md#repeat-a-fulfilled-service) for review evidence and rollback.

Local evidence · Node 24.22.3 npm run verify:release 861/861. 22/22 targeted. TLS Chromium --hospitality-pilot, receipt restart and offline guard passed. Disposable PostgreSQL 16 with 38 migrations and 29 fixtures. Synthetic evidence only.

External gates · GitHub Actions startup_failure with zero jobs for PR / push 51001042509 / 51001008371 on the implementation. Independent device and security review, operator timing, owner approval, verified identity, rights, domain and provider access remain open. Preserve outreach exclusions. No merge, force push, production action, delivery, payment or SOMI change.

Next · SOV-11 / 13 · Review a phone or walk-in quote at current nightly rates before submitting a reservation request. Keep room allocation separate. Use high reasoning for rights and tenant access.

## ALPHA · Accelerated commercial execution · [Draft #116](https://github.com/margaryanlabs/Atelvian/pull/116)

SOV-10 / 22 · G19 / G23 · feature/sovereign-sales-continuity · implemented-private. Base d98242b3ba410d8a1e4f329cf628deb2e0fed890. Implementation 18deb26716a72d805f1d0e8bda36609015ae22fb. Use the following documentation commit as the checkpoint. Verify remote heads before continuing.

Direct the selected receipt to qualification, verification, proposal preparation or owner decisions. Preserve its list and page after actions, including consent withdrawal and a shrinking queue. Keep navigation out of decision payloads. Independent receipts, address holds and geographic restrictions remain in force.

Changed paths · public/founder-inbox.css, scripts/verify-founder-command.cjs, scripts/verify-inbox.cjs, src/founder-inbox-view.mjs, src/founder-reply.mjs, src/founder-review.mjs, test/founder-inbox.test.mjs. See [Founder Command](FOUNDER_SOVEREIGN.md#continue-a-sales-review) for review evidence and rollback.

Local evidence · Node 24.22.3 npm run verify:release 859/859. 39/39 focused founder tests. TLS Chromium --command-pilot and --inbox-pilot passed on disposable PostgreSQL 16, 38 migrations and 29 fixtures. Verified page two through the last qualification, proposal navigation, stale decisions, consent withdrawal, holds, tenant denial and 12 viewport sizes.

External gates · GitHub Actions startup_failure with zero jobs for PR / push 51000095534 / 51000049603 on the implementation. Independent device and security review, operator timing, owner approval, verified identity, rights, domain and provider access remain open. Preserve outreach exclusions. No merge, force push, production action, delivery, payment or SOMI change.

Next · SOV-11 / 12 / 13 · Let guests request a previously fulfilled service again at the current approved price. Preserve the original receipt, explicit confirmation and independent desk decision. Use high reasoning for rights and tenant access.

## ALPHA · Accelerated commercial execution · [Draft #115](https://github.com/margaryanlabs/Atelvian/pull/115)

SOV-05 / 06 / 08 · G05 / G12 / G21 / G22 · feature/sovereign-room-collections · implemented-private. Base 059f0c55f649967f65aca95a6c8dbcd777816740. Implementation c18cc414360dd408aa9f35b725f5807ee621fa43. Use the following documentation commit as the checkpoint. Verify remote heads before continuing.

Extend the #57 Journal projection with six selectable room and gallery compositions. Resolve category photography against current inventory, file and rights approvals. Preserve ordered captions, release URLs, cover deduplication and information-only limits. Recheck website entitlement on recovery between editions. A changed profile projection needs new review evidence.

Changed paths · public/hotel-rooms.css, scripts/fixtures/genesis/profile.mjs, scripts/verify-factory-postgres.cjs, scripts/verify-journal.cjs, src/architect-permission.mjs, src/design-library-view.mjs, src/design-library.mjs, src/factory-intake-view.mjs, src/factory-profiles.mjs, src/factory-website-view.mjs, src/factory-website.mjs, src/private-studio.mjs, src/site-history-bridge.mjs, src/theme-manifest.mjs, test/architect-permission.test.mjs, test/design-library.test.mjs, test/factory-profiles.test.mjs. See [ARCHITECT](ARCHITECT.md#room-and-gallery-editions) and [GENESIS](GENESIS_PROFILES.md#category-photographs-in-the-design-library) for review evidence and rollback.

Local evidence · Node 24.22.3 npm run verify:release 857/857. 80/80 focused profile, intake, inventory, design, publication and website tests after correcting an invalid billing fixture. TLS Chromium --journal-pilot passed on PostgreSQL 16 with 38 migrations and 29 fixtures. Six designs at 12 sizes each plus double text, keyboard preview, owner save, manager and foreign denial, withdrawal, restoration and session revocation.

External gates · GitHub Actions startup_failure with zero jobs for PR / push 50971749265 / 50971729123 on the implementation. Independent device and security review, operator timing, owner approval, verified identity, rights, domain and provider access remain open. Preserve outreach exclusions. No merge, force push, production action, delivery, payment or SOMI change.

Next · SOV-10 / 22 · Guide a founder through qualification, property review and proposal preparation, then return to the correct page of the original queue. Use high reasoning for rights and tenant access.

## ALPHA · Accelerated commercial execution · [Draft #114](https://github.com/margaryanlabs/Atelvian/pull/114)

SOV-05 / 19 / 20 · G11 / G12 / G21 · feature/sovereign-discovery-sources · implemented-private. Base 9d3d01456f918b5d4882d7155d913007a3683137. Implementation c31e3a668fa713df30d4cbf03798ff869e0579d6. Use the following documentation commit as the checkpoint. Verify remote heads before continuing.

Compare all matching titles and excerpts in Launch review and inspect saved pages without losing an edit. Open visible question sources in Classic and Journal. Reuse the authorization and reapproval path from #104 and #105. No newer remote or local patch was available.

Changed paths · public/factory-publishing.css, public/ux-refinement.css, scripts/verify-handoff.cjs, src/factory-launch.mjs, src/factory-publishing-view.mjs, src/factory-website-view.mjs, src/private-studio.mjs, test/factory-publishing.test.mjs. See [AURORA](AURORA.md#compare-matching-pages) and [HORIZON](HORIZON.md#open-the-supporting-section) for review evidence and rollback.

Local evidence · Node 24.22.3 npm run verify:release 854/854. 38/38 publishing, website, editor and design tests. Restored the shared stylesheet after the initial stability check caught a changed digest. TLS Chromium --handoff-pilot and --information-pilot passed with disposable PostgreSQL 16, 38 migrations and 29 fixtures. Verified keyboard navigation, a separate saved proof, revocation, two rounds of approval, stale and foreign denial and 12 sizes.

External gates · GitHub Actions startup_failure with zero jobs for PR / push 50971118182 / 50971085506 on the implementation. Independent device and security review, operator timing, owner approval, verified identity, rights, domain and provider access remain open. Preserve outreach exclusions. No merge, force push, production action, delivery, payment or SOMI change.

Next · SOV-05 / 06 / 08 · Connect approved category photography to selectable room and gallery layouts through ARCHITECT and G22. Use high reasoning for rights and tenant access.

## ALPHA · Accelerated commercial execution · [Draft #113](https://github.com/margaryanlabs/Atelvian/pull/113)

SOV-05 / 11 / 16 · G14 / G19 / G23 · feature/sovereign-owner-readiness · implemented-private. Base 7b17dbb62c1aa9aadb3dd4141a866c6a6f18fa82. Implementation 5b25081985605f0d8a73c6daa9c03729db35943f. The following documentation commit is the checkpoint. Verify the PR head and active workstreams before branching. No concurrent claim.

Open unresolved hotel, approval, offer, inventory and service records from the owner overview. Explain preview registration, an expired or suspended term, capacity and unavailable modules. Follow operator items to their individual activation rows and return to the checklist. No change to enrollment or assignment authority.

Changed paths · public/factory-activation.css, public/factory-owner.css, scripts/verify-commercial-views.cjs, scripts/verify-factory-activation.cjs, src/factory-activation-http.mjs, src/factory-activation-view.mjs, src/factory-activation.mjs, src/factory-launch.mjs, src/factory-owner-view.mjs, test/factory-activation.test.mjs, test/factory-owner.test.mjs. See [OWNER_COMMAND](OWNER_COMMAND.md) for operating limits, screenshots and rollback.

Local evidence · Node 24.22.3 verify:release 852/852, activation, launch and owner tests 24/24. Commercial layouts at 390 and 1440 passed. TLS Chromium with PostgreSQL 16, 38 migrations and 29 fixtures. The activation pilot passed including six-page creation, checklist at 12 sizes, keyboard navigation and return, withdrawal of terms, expiry, role loss, simultaneous enrollment, invitation rotation and replay denial.

External gates · GitHub Actions startup_failure on 5b25081, runs 50969762064 and 50969746046 both returned zero jobs. See SOVEREIGN_P0_RESUME for earlier checkpoints. Shared security review, operator timing, independent devices, owner acceptance, verified identity, content rights, domains and live providers remain open. No merge, force push, external delivery, production deployment or SOMI change.

Next · SOV-05 / 19 / 20 · AURORA and HORIZON. Identify the exact matching pages in search copy review and open the visible source section for a traveler question within a current authorized release. Preserve information-only boundaries and existing approval checks. Use high reasoning for authorization and data review.

## ALPHA · Accelerated commercial execution · [Draft #112](https://github.com/margaryanlabs/Atelvian/pull/112)

SOV-12 / 24A / 26 · G13 / G15 · feature/sovereign-guest-receipts · implemented-private. Base e543266f28ae2ff27e5244a29ac40705ca0335cd. Implementation 1affc67fc017fc3fe7c5c87e3ab77f9cb37c7c9f. The following documentation commit is the checkpoint. Verify the PR head and active workstreams before branching. No concurrent claim.

Keep guests in My orders after acknowledging a decision. Preserve the filter and page, step back after the last unread item and offer the complete history when caught up. The guest card still returns to its inbox. Only order ID and version reach the receipt action. Guest change 978c127, followed by the owner rehearsal in the P0 browser matrix.

Changed paths · docs/sovereign-26/p0-browser/README.md, scripts/verify-factory-staff.cjs, scripts/verify-p0-browser.mjs, src/stay-services.mjs, src/unity-workspace.mjs, test/p0-browser.test.mjs, test/stay-services.test.mjs. See [PULSE](PULSE.md) for operating limits, screenshots and rollback.

Local evidence · Node 22.24.0 and 24.22.3 release 849/849 each. Stay services 15/15, browser matrix tests 2/2. Disposable PostgreSQL 16 with 38 migrations and 29 fixtures. TLS Chromium --hospitality-pilot passed with 517 orders, 504 → 503 → 502 unread decisions, page two, stale submissions, room and staff workflows and session revocation. Separate verify-guest-pulse.mjs restart and verify-stay-offline.cjs checks passed. WebKit WPE 26.5 --onboarding passed for three synthetic hotels and 24 denied foreign reads. See [QA environment and screenshots](sovereign-26/p0-browser/README.md#genesis-resumption-and-guest-order-history--112) for the local dependency probe exception.

External gates · Hosted Actions returned startup_failure with no jobs on 1affc67 (50968591110, 50968583287). See SOVEREIGN_P0_RESUME for earlier run IDs. Shared security review, operator timing, independent devices, owner acceptance, verified identity, content rights, domains and live providers remain open. No merge, force push, external delivery, production deployment or SOMI change.

Next · SOV-05 / 11 / 16 · G14 / G19 / G23 · Guide owners from each pending onboarding item to the relevant inventory, proposal, review or module screen, with clear reasons for plan coverage gaps. Reuse ownerOnboarding and activationBrief. Keep assignments and activation separately authorized. Use high reasoning for authorization and data review.

## ALPHA · Accelerated commercial execution · [Draft #111](https://github.com/margaryanlabs/Atelvian/pull/111)

SOV-11 / 05 · G14 · feature/sovereign-departure-balances · implemented-private. Base 66590f1d05226eb4e121adc93bd86b7939ab063a. Implementation 311c52118acde1d062bad9e4977cb06d3336d2a4. The following documentation commit is the checkpoint. Verify the PR head and active workstreams before branching. No concurrent claim.

Open scheduled departures with a balance, move between matching hotel dates and preserve the selected day through paging. Daily balances cover all confirmed matches in the 500-row window. The overall summary stays independent. No guest identity, checkout, reservation or payment changes.

Changed paths · public/factory-owner.css, scripts/verify-factory-owner.cjs, scripts/verify-factory-postgres.cjs, src/factory-owner-view.mjs, src/factory-owner.mjs, test/factory-owner.test.mjs. See [OWNER_COMMAND](OWNER_COMMAND.md) for operating limits, screenshots and rollback.

Local evidence · Node 24.22.3 npm run verify:release 847/847. Owner tests 9/9 including leap day, invalid dates, empty dates, settled balances and pagination. Disposable PostgreSQL 16 with 38 migrations and 29 fixtures, TLS Chromium verify-factory-postgres.cjs --owner-pilot passed across six states at 12 sizes. Verified owner scope, foreign and manager denial, partial cash, schedule, guest guide and unchanged draft. Scoped the room readiness assertion to its section after the first browser run found two columns groups.

External gates · GitHub Actions startup_failure on the implementation (50967870638, 50967849733). Shared security review, operator timing, independent devices, owner acceptance, verified identity, content rights, domains and live providers remain open. No merge, force push, external delivery, production deployment or SOMI change.

Next · SOV-12 / 24A · G13 / G15 · Preserve the selected guest order filter and page after acknowledging an update. Keep inbox actions, authorization and stale decisions separate. Use high reasoning for authorization and data review.

## ALPHA · Accelerated commercial execution · [Draft #110](https://github.com/margaryanlabs/Atelvian/pull/110)

SOV-10 / 22 / 24 · G19 / G21 · feature/sovereign-commercial-queues · implemented-private. Base 5de4d284646fdbc28274d6b9f8f6b7760de6827e. Implementation 411a82deda52033ee350fecd3b9ab2e2fa7b9b1b. The following documentation commit is the checkpoint. Verify the PR head and active workstreams before branching. No concurrent claim.

Founder Command now counts incomplete channel records, responses without owner decisions, current review handoffs, upcoming deadlines, expired and removed links. Share the channel and deadline rules with the inbox. No contact data, extra grants, outreach or changes to the original v1 overview.

Changed paths · scripts/verify-founder-command.cjs, src/founder-command.mjs, src/founder-inbox.mjs, test/founder-command.test.mjs. See [FOUNDER_SOVEREIGN](FOUNDER_SOVEREIGN.md) for operating limits, screenshots and rollback.

Local evidence · Node 24.22.3 npm run verify:release 845/845. Founder inbox, command and reply tests 33/33. Disposable PostgreSQL 16 with 38 migrations and 29 fixtures, TLS Chromium verify-factory-postgres.cjs --command-pilot passed. Compared each new total to its actual queue after two channels, revocation, new review, expiry, removal and address hold. Verified 12 viewport sizes and enlarged text.

External gates · GitHub Actions startup_failure on the implementation (50967340822, 50967295573). Shared security review, operator timing, independent devices, owner acceptance, verified identity, content rights, domains and live providers remain open. No merge, force push, external delivery, production deployment or SOMI change.

Next · SOV-11 / 05 · G14 · Review scheduled arrivals and departures by hotel date, including outstanding departure balances. Preserve the bounded ledger and separate financial scope. Use high reasoning for authorization and data review.

## ALPHA · Accelerated commercial execution · [Draft #109](https://github.com/margaryanlabs/Atelvian/pull/109)

SOV-05 · G20 / G21 · feature/sovereign-review-handoff · implemented-private. Base 0dae87b7f19a198a5b48032b72deda49ababa12b. Implementation 36d55394e7395418eaf862b2fb24e7e03cd617b6. The following documentation commit is the checkpoint. Verify the PR head and active workstreams before branching. No concurrent claim.

Open the first outstanding website observation from release checks. Operator review lists reported problems first and separates eligibility for sharing. After the ten website checks pass, authorized owners can return to the release checklist. No changes to required evidence, authority or protected file formats.

Changed paths · public/factory-publishing.css, public/factory-quality.css, scripts/verify-handoff.cjs, src/factory-publishing-view.mjs, src/factory-quality-review.mjs, src/factory-quality-view.mjs, src/factory-release.mjs, test/factory-publishing.test.mjs, test/factory-quality.test.mjs. See [GENESIS_PROFILES](GENESIS_PROFILES.md) for operating limits, screenshots and rollback.

Local evidence · Node 22.24.0 npm run verify:release 843/843 and Node 24.22.3 timing, quality and publishing suites 34/34. Disposable PostgreSQL 16, 38 migrations, 29 fixtures and TLS Chromium verify-factory-postgres.cjs --handoff-pilot passed. Verified keyboard focus on a reported issue, a pending tablet check, return to release review, 12 viewports, owner-only staging, withdrawal, replay denial, launch review and draft reapproval.

External gates · GitHub Actions startup_failure on the implementation (50966962299, 50966929413). Shared security review, operator timing, independent devices, owner acceptance, verified identity, content rights, domains and live providers remain open. No merge, force push, external delivery, production deployment or SOMI change.

Next · SOV-10 / 22 · Bring incomplete contact records and pending owner decisions into Founder Command with the same counts as the inbox. Keep personal data out of the overview. Use high reasoning for authorization and data review.

## ALPHA · Accelerated commercial execution · [Draft #108](https://github.com/margaryanlabs/Atelvian/pull/108)

SOV-05 · G01 / G03 / G20 · feature/sovereign-resume-preparation · implemented-private. Base ef5363a7d1c5690f167a1a3af7969c51b276874b. Implementation 89628475ccd7eedd98f4ca4aa35758acdc591904. The following documentation commit is the checkpoint. Verify the PR head and active workstreams before branching. No concurrent claim.

Resume a running preparation from Your hotels or the editor. Show only unmet checks on the latest saved draft. Recheck ownership and the originating account before returning a timer. Reuse migration 020 without new grants or changes to the start or finish transaction.

Changed paths · public/factory-quality.css, scripts/verify-onboarding.cjs, src/factory-timing.mjs, src/persistent-application.mjs, src/private-studio.mjs, test/factory-timing.test.mjs. See [GENESIS_PROFILES](GENESIS_PROFILES.md) for operating limits, screenshots and rollback.

Local evidence · Node 24.22.3 and 22.24.0 release preflight 841/841. Timing and Studio tests 11/11. Disposable PostgreSQL 16, 38 migrations and 29 fixtures. Chromium TLS verify-factory-postgres.cjs --onboarding exercised three synthetic hotels, logout and return, owner demotion, unchanged start, 12 viewport checks, completion races and cross-property denial. Corrected the login event assertion to include explicit sign-outs and reran the pilot.

External gates · GitHub Actions startup_failure on #107 (50961145422, 50961139065) and this implementation (50966303066, 50966268575). Shared security review, operator timing, independent devices, owner acceptance, verified identity, content rights, domains and live providers remain open. No merge, force push, external delivery, production deployment or SOMI change.

Next · SOV-05 · G20 / G21 · Highlight outstanding independent observations and open the exact record from release checks. Preserve the separate recipient decision. Use high reasoning for authorization and data review.

## ALPHA · Accelerated commercial execution · [Draft #107](https://github.com/margaryanlabs/Atelvian/pull/107)

SOV-10 / 22 / 24 · G19 / G21 · feature/sovereign-channel-evidence · implemented-private. Base 2d8ec8805cea57007efc2e356402ae6f0407e9c9. Implementation cd5c0a8c95ad8e77d8aa89a76393a437f71f47af. The following documentation commit is the checkpoint. Verify the PR head and active workstreams before branching. No concurrent claim.

Review attested sends with missing delivery or response evidence, separately for each latest email and WhatsApp approval. Open the specific receipt, distinguish current records from prior events, and preserve withdrawal, holds and geography controls. No sending, contact fields or new grants.

Changed paths · public/founder-inbox.css, scripts/verify-founder-command.cjs, src/founder-inbox-view.mjs, src/founder-inbox.mjs, src/founder-reply.mjs, test/founder-inbox.test.mjs, test/founder-reply.test.mjs. See [FOUNDER_SOVEREIGN](FOUNDER_SOVEREIGN.md) for operating limits, screenshots and rollback.

Local evidence · Node 24.22.3 · Founder inbox, command and reply suites 31/31. Disposable PostgreSQL 16 with 38 migrations, 29 fixtures and Chromium TLS verify-factory-postgres.cjs --command-pilot and --inbox-pilot passed. Rechecked the responsive layout at 12 sizes, independent outcomes, revocation, new approvals and new property checks. npm run verify:release 839/839 on both Node 22.24.0 and 24.22.3. External gates remain open for shared security review, hosted CI, operator and owner acceptance, devices, credentials, approved content and live providers. No merge, force push, external sending, production deployment or SOMI change.

Next · SOV-05 · G01 / G03 / G20 · Preserve prepared-session progress when the operator returns to a hotel and guide them directly to outstanding review checks. Reuse factory.timing and the owner-scoped quality report. Human timing and real activation remain separate. Use high reasoning for data and authorization review.

## ALPHA · Accelerated commercial execution · [Draft #106](https://github.com/margaryanlabs/Atelvian/pull/106)

SOV-10 / 16 / 22 · G23 · feature/sovereign-term-review · implemented-private. Base 41a48aabb412ece2cf9b04ea788ba810dce6967b. Implementation 25525d90cce628e8a5748f095b21d52473e9b181. The following documentation commit is the checkpoint. Verify the PR head and active workstreams before branching. No concurrent claim.

Open the seven-day calendar and match up to 20 owner-supplied IDs against current trial and active terms before opening platform settings. No directory, renewal, billing or contact. Both capabilities and founder RLS required.

Changed paths · public/module-settings.css, scripts/verify-founder-command.cjs, src/commercial-bridge.mjs, src/founder-command.mjs, src/module-settings.mjs, src/persistent-application.mjs, src/private-studio.mjs, test/founder-command.test.mjs, test/module-settings.test.mjs. See [MERIDIAN](MERIDIAN.md) for operating limits, screenshots and rollback.

Local evidence · Node 24.22.3 · Founder Command and module settings suites 14/14. npm run verify:release 837/837. Disposable PostgreSQL 16 with 38 migrations, 29 fixtures and Chromium TLS verify-factory-postgres.cjs --command-pilot passed, including trial, active, suspended, expired, out of range and revoked access, 12 sizes and enlarged text. Narrowed one test selector to distinguish owner and term deadlines. Repeated release on Node 22.24.0, 837/837. External gates remain open for shared security review, hosted CI, operator and owner acceptance, devices, credentials, approved content and live providers. No merge, force push, external sending, production deployment or SOMI change.

Next · SOV-10 / 22 · Review missing delivery and response evidence for the latest approved wording per channel, without inferring contact or prompting a resend. Use high reasoning for data and authorization review.

## ALPHA · Accelerated commercial execution · [Draft #105](https://github.com/margaryanlabs/Atelvian/pull/105)

SOV-05 / 18 / 19 · G08 / G19 / G21 · feature/sovereign-search-preview · implemented-private. Base be41f7145c0ca1a0a71912c808dfe1f029cf9cd8. Implementation e0a9205d06e3616f7c3bbef57de0aa44c4c5585f. The following documentation commit is the checkpoint. Verify the PR head and active workstreams before branching. No concurrent claim.

Compare proposed branded titles and excerpts with current draft copy and detect conflicts across pages. Refine, discard or explicitly save through the existing versioned editor. Preview leaves approvals intact and excludes information-only releases.

Changed paths · public/ux-refinement.css, scripts/verify-handoff.cjs, src/factory-launch.mjs, src/factory-publishing-view.mjs, src/factory-publishing.mjs, src/factory-website.mjs, src/growth.mjs, src/private-studio.mjs, test/private-studio.test.mjs. See [AURORA](AURORA.md) for operating limits, screenshots and rollback.

Local evidence · Node 24.22.3 · npm run verify:release 835/835. Disposable PostgreSQL 16 with 38 migrations, 29 fixtures and Chromium TLS verify-factory-postgres.cjs --handoff-pilot and --information-pilot passed. Verified 12 sizes, duplicate warnings, revision before save and invalidation on save. Repeated npm run verify:release on Node 22.24.0, 835/835. GitHub Actions failed before job creation (startup_failure). External gates remain open for shared security review, hosted CI, operator and owner acceptance, devices, credentials, approved content and live providers. No merge, force push, external sending, production deployment or SOMI change.

Next · SOV-10 / 16 / 22 · Open the seven-day term count in Founder Command and inspect individual terms in authorized platform settings. Keep extensions subject to separate approval. Use high reasoning for data and authorization review.

## ALPHA · Accelerated commercial execution · [Draft #104](https://github.com/margaryanlabs/Atelvian/pull/104)

SOV-05 / 18 / 19 / 20 · G11 / G19 / G21 · feature/sovereign-discovery-repairs · implemented-private. Base 2a4c32aa78cd05c03b7c5edc2e0ff16a774e2dda. Implementation 6f8ce3b86a978049beaea6031760d618d48c74fe. The following documentation commit is the checkpoint. Verify the PR head and active workstreams before branching. No concurrent claim.

Guide owners to the right approved section and compatible page, prioritize hidden placements, identify missing approvals and prevent stale draft links. Reuse the existing preview, save, suspension and independent release review. Restricted editions retain their separate controls.

Changed paths · scripts/verify-handoff.cjs, src/factory-launch.mjs, src/factory-publishing-view.mjs, src/factory-sections.mjs, test/factory-publishing.test.mjs, test/factory-sections.test.mjs. See [HORIZON](HORIZON.md) for operating limits, screenshots and rollback.

Local evidence · Node 24.22.3 · node test/factory-publishing.test.mjs 16/16. npm run verify:release 834/834. Disposable PostgreSQL 16 with 38 migrations, 29 fixtures and Chromium TLS verify-factory-postgres.cjs --handoff-pilot and --information-pilot passed. Verified 12 sizes, preview without writing, save, stale denial, reapproval and staged answer. Retested after correcting a browser selector. External gates remain open for shared security review, hosted CI, operator and owner acceptance, devices, credentials, approved content and live providers. No merge, force push, external sending, production deployment or SOMI change.

Next · SOV-05 / 18 / 19 · Compare proposed AURORA titles and excerpts with saved copy before writing a new draft and invalidating approvals. Use high reasoning for data and authorization review.

## ALPHA · Accelerated commercial execution · [Draft #103](https://github.com/margaryanlabs/Atelvian/pull/103)

SOV-12 / 24A · G14 / G15 / G21 · feature/sovereign-guest-order-history · implemented-private. Base 6ed43493f948e718469c75f013b8e0dcdf045853. Implementation 05571cc19947449f145006db7fbef017de5b5085. The following documentation commit is the checkpoint. Verify the PR head and active workstreams before branching. No concurrent claim.

Migration 038 keeps guest decisions visible across the whole active stay. Five notices on the card, full unread counts, hotel-local receipt history, versioned acknowledgement and paging. No new tables, credentials or delivery. Deploy the reviewed function before the client, roll back UI before the function.

Changed paths · database/migrations/038_order_history.sql, database/tests/009_aurora.sql, scripts/verify-factory-staff.cjs, scripts/verify-stay-offline.cjs, src/identity-vault.mjs, src/persistent-application.mjs, src/stay-services.mjs, src/unity-workspace.mjs, test/stay-services.test.mjs. See [PULSE](PULSE.md) for operating limits, screenshots and rollback.

Local evidence · Node 24.22.3 · node test/stay-services.test.mjs 13/13. npm run verify:release 832/832. Disposable PostgreSQL 16 with 38 migrations, 29 fixtures and Chromium TLS verify-factory-postgres.cjs --hospitality-pilot passed including 517 orders, 504 updates and 12 history sizes. verify-guest-pulse.mjs and verify-stay-offline.cjs passed. verify-recovery.mjs passed on two isolated clusters including founder and contact quarantine. External gates remain open for shared security review, hosted CI, operator and owner acceptance, devices, credentials, approved content and live providers. No merge, force push, external sending, production deployment or SOMI change.

Next · SOV-05 / 18 / 19 · Connect missing traveler answers in Launch review to an approved section, private preview and draft correction with fresh release review. Use high reasoning for data and authorization review.

## ALPHA · Accelerated commercial execution · [Draft #102](https://github.com/margaryanlabs/Atelvian/pull/102)

SOV-11 / 13 / 26 · G17 / G18 / G26 · feature/sovereign-daily-orders · implemented-private. Base ae88cab3acd7b832ae2374a275986782e0802892. Implementation 7feb5049b754da6e269326953894996367783693. The following documentation commit is the checkpoint. Verify the PR head and active workstreams before branching. No concurrent claim.

Owners and managers can review quantities, order counts and original amounts by current outcome and currency. Local calendar boundaries, counts, paging and filtered queues share one authorized statement. Reception keeps the all-date desk. No recognition of payments or change to staff privileges.

Changed paths · scripts/verify-factory-staff.cjs, src/factory-owner-view.mjs, src/postgres-adapter.mjs, src/stay-services.mjs, src/unity-workspace.mjs, test/stay-services.test.mjs. See [OWNER_COMMAND](OWNER_COMMAND.md) for operating limits, screenshots and rollback.

Local evidence · Node 24.22.3 · node test/stay-services.test.mjs 11/11. npm run verify:release 830/830. Disposable PostgreSQL 16 with 37 migrations, 29 fixtures and Chromium TLS verify-factory-postgres.cjs --hospitality-pilot passed with 12 review sizes, midnight, two currencies, scope, pagination and empty dates. External gates remain open for shared security review, hosted CI, operator and owner acceptance, devices, credentials, approved content and live providers. No merge, force push, external sending, production deployment or SOMI change.

Next · SOV-12 / 24A · Keep recent decisions on older orders visible in PULSE and provide paged guest receipts with unread filters. Use high reasoning for data and authorization review.

## ALPHA · Accelerated commercial execution · [Draft #101](https://github.com/margaryanlabs/Atelvian/pull/101)

SOV-10 / 22 / 24 · G21 / G23 · feature/sovereign-property-matches · implemented-private. Base eef88c1db06904ad0c3753d17638aae6d7852feb. Implementation 1df02921de4b5743fa06113f20b66455759f468e. The following documentation commit is the checkpoint. Verify the PR head and active workstreams before branching. No concurrent claim.

Compare qualified receipts across different mailboxes using the latest hotel, country and city checks. Suppress withdrawn, held, excluded and retracted records. Preserve the existing exact repeats filter and independent decisions. No contact fields, merge or outreach.

Changed paths · scripts/verify-inbox.cjs, src/founder-command.mjs, src/founder-inbox-view.mjs, src/founder-inbox.mjs, test/founder-inbox.test.mjs. See [FOUNDER_SOVEREIGN](FOUNDER_SOVEREIGN.md) for operating limits, screenshots and rollback.

Local evidence · Node 24.22.3 · node --test on the three founder inbox, command and reply suites passed. npm run verify:release 828/828. Disposable PostgreSQL 16 with 37 migrations, 29 fixtures and Chromium TLS verify-factory-postgres.cjs --inbox-pilot passed, including 12 sizes per match view, 200% text, stale links and pagination. External gates remain open for shared security review, hosted CI, operator and owner acceptance, devices, credentials, approved content and live providers. No merge, force push, external sending, production deployment or SOMI change.

Next · SOV-11 / 13 · Give authorized hotel management a hotel-local daily service order reconciliation with separate currencies, outcomes and follow-through to the desk. Use high reasoning for data and authorization review.

## ALPHA · Accelerated commercial execution · [Draft #100](https://github.com/margaryanlabs/Atelvian/pull/100)

SOV-11 / 13 / 26 · G14 / G15 pending order queues · feature/sovereign-order-queues · implementation e5efc9fbbe1e985f6b9268278e64c623bf2f6c78. The following documentation commit is the checkpoint. Verify the PR head before branching. No concurrent claim.

Base 0b0f2ba3fcc790b16b39e06caeb724e297647b4c. Changed paths in the implementation commit — scripts/verify-factory-staff.cjs,src/factory-owner-view.mjs,src/factory-owner.mjs,src/persistent-application.mjs,src/postgres-adapter.mjs,src/stay-services.mjs,src/unity-workspace.mjs,test/stay-services.test.mjs. Review with high reasoning for shared data or authorization changes.

Owner shortcuts open the authorized desk for new and accepted orders. PostgreSQL filters before paging, keeping older work visible. No stay identifiers or request keys in the desk projection. Guest history and catalogue limits unchanged. See UNITY.md and OWNER_COMMAND.md for screenshots and rollback. No hosted checks reported.

Evidence on Node 24.22.3 · 16 focused, npm run verify:release 826/826, 456 modules and 66 SQL sources. PostgreSQL 16 with 37 migrations and 29 fixtures. TLS Chromium verify-factory-postgres.cjs --hospitality-pilot and --handoff-pilot passed including 517 synthetic orders, old open work, pagination, owner shortcuts, 12 desk widths, completion and updated counts. Private candidate. External gates remain open for shared review, hosted CI, operator approval, devices, providers and real data. No merge, deployment, delivery or SOMI changes.

Next · SOV-10 / 22. Review potential duplicate CRM enquiries beyond exact mailbox matching. Use authorized hotel, country and city evidence, respect withdrawal and holds, and avoid automatic merges or outreach. Recheck active workstreams first.

## ALPHA · Accelerated commercial execution · [Draft #99](https://github.com/margaryanlabs/Atelvian/pull/99)

SOV-05 / 11 / 22 · G14 / G23 service coverage · feature/sovereign-launch-services · implementation cebb8f8cc3bc457e81776e6b89f2660bbe0de99b. The following documentation commit is the checkpoint. Verify the PR head before branching. No concurrent claim.

Base a6a1f7d6fc629b23f170ded16eeb389e8484a652. Changed paths in the implementation commit — scripts/verify-handoff.cjs,src/factory-activation-http.mjs,src/factory-inventory.mjs,src/factory-launch.mjs,src/factory-owner-view.mjs,src/factory-publishing-http.mjs,src/factory-publishing-view.mjs,src/private-studio.mjs,test/factory-activation.test.mjs,test/factory-publishing.test.mjs. Review with high reasoning for shared data or authorization changes.

Eligible pilot launches show totals alongside operations and link to the authorized comparison. Owner onboarding highlights gaps. Withdraw optional review panels together for rollback. No activation or publication authority. See OWNER_COMMAND.md for synthetic screenshots. No hosted checks reported.

Evidence on Node 24.22.3 · 47 focused, npm run verify:release 824/824. Disposable PostgreSQL 16, 37 migrations and 29 fixtures. TLS Chromium verify-factory-postgres.cjs --handoff-pilot and --information-pilot passed, 12 launch sizes each, owner price correction through to match, withdrawal and permission checks. Private candidate. External gates remain open for shared review, hosted CI, operator approval, devices, providers and real data. No merge, deployment, delivery or SOMI changes.

Next · SOV-11 / 13. Prioritize all open guest orders at the desk, including older work beyond the latest 500. Link owner counts to filtered queues and protect departed guests.

## ALPHA · Accelerated commercial execution · [Draft #98](https://github.com/margaryanlabs/Atelvian/pull/98)

SOV-11 / 12 / 24A · G14 price correction · feature/sovereign-catalogue-pricing · implementation c5a1fcf9de6790e742d3164dc218d03e51e3eae7. The following documentation commit is the checkpoint. Verify the PR head before branching. No concurrent claim.

Base 0ada33dd7157f107cbb6cdb31de79ae234cbaa96. Changed paths in the implementation commit — database/migrations/037_catalogue_price.sql,database/tests/009_aurora.sql,scripts/verify-factory-staff.cjs,scripts/verify-handoff.cjs,src/persistent-application.mjs,src/postgres-adapter.mjs,src/stay-services.mjs,test/stay-services.test.mjs. Review with high reasoning for shared data or authorization changes.

Authorized management corrects a service price with confirmation and version checks. Migration 037 logs the action. Guest replay keeps the original receipt. Existing prices on the website require separate approval. Withdraw route and editor before rollback. See UNITY.md for screenshots, retained records and limitations. No hosted checks reported.

Evidence on Node 24.22.3 · 11 focused, npm run verify:release 822/822, verify-factory-postgres.cjs --hospitality-pilot and --handoff-pilot passed with 37 migrations and 29 fixtures, owner and manager repricing, reception denial, stale guest and staff submissions, replay and matched GENESIS review. Rechecked the adjusted new service panel at 12 widths and repeated the release suite. Private candidate. External gates remain open for shared review, hosted CI, operator approval, devices, providers and real data. No merge, deployment, delivery or SOMI changes.

Next · Connect the comparison to eligible private Launch review and onboarding. Show missing, ambiguous or hidden services without disclosing offer or order details or changing publication permissions.

## ALPHA · Accelerated commercial execution · [Draft #97](https://github.com/margaryanlabs/Atelvian/pull/97)

SOV-05 / 11 / 22 · G01 / G14 service review · feature/sovereign-service-review · implementation cd815e0be822bb9f830c27c9ac82ba31df075723. The following documentation commit is the checkpoint. Verify the PR head before branching. No concurrent claim.

Base d2070dcf014e5cb907056997c9e09e4ed32ca9c3. Changed paths in the implementation commit — public/factory-owner.css,scripts/verify-handoff.cjs,src/factory-inventory.mjs,src/factory-owner-view.mjs,src/factory-owner.mjs,src/persistent-application.mjs,src/postgres-adapter.mjs,src/private-studio.mjs,test/factory-inventory.test.mjs. Review with high reasoning for shared data or authorization changes.

Owners can inspect active, hidden, missing and ambiguous offers, compare exact minor units and open the desk. Uses the property language only. No catalogue mutation. Withdraw the optional private comparison to revert. See OWNER_COMMAND.md for 390 and 1440 px evidence. No hosted checks reported.

Evidence on Node 24.22.3 · 20 focused, npm run verify:release 821/821. verify-factory-postgres.cjs --handoff-pilot and --information-pilot with 36 migrations and 29 fixtures each passed, including 12 review widths, manager and foreign owner denial and restricted edition checks. Private candidate. External gates remain open for shared review, hosted CI, operator approval, devices, providers and real data. No merge, deployment, delivery or SOMI changes.

Next · Allow owners and managers to correct a desk price explicitly. Preserve existing orders, deny stale price submissions and keep an audit event.

## ALPHA · Accelerated commercial execution · [Draft #96](https://github.com/margaryanlabs/Atelvian/pull/96)

SOV-12 / 24A · Personal preferences · feature/sovereign-stay-preferences · implementation 9da5b48e3d8acc584b4ed6d8c200437fd2330ae8. The following documentation commit is the checkpoint. Verify the PR head before branching. No concurrent claim.

Opt-in Concierge default language and hotel-time suggestions, no automatic selection, DND unchanged. Confirmed deletion and checkout purge use migration 011. The pilot shares preferences within a single stay. See GUEST_EXPERIENCE.md for expiry and rollback limits.

Evidence on Node 24.22.3 · 10 focused, verify:release 819/819 including 456 modules and 65 SQL sources. Chromium TLS --hospitality-pilot passed including 12 Personal sizes and an explicit language override. Offline forms stayed local without queuing. Disposable PostgreSQL 16 passed 36 migrations and 29 fixtures including a separate rerun for two-stay consent isolation and checkout deletion. Private candidate. External gates remain open for shared review, hosted CI, operator approval, devices, providers and real data. No merge, deployment, delivery or SOMI changes.

Next · Return to SOV-05 / 11 / 22. Compare approved GENESIS services with the active Hotel Command catalogue and prices in private owner review. Flag ambiguous or missing offers. Never auto-publish, infer equivalence across languages or change existing orders.

## ALPHA · Accelerated commercial execution · [Draft #95](https://github.com/margaryanlabs/Atelvian/pull/95)

SOV-12 / 13 / 24A · PULSE order notices · feature/sovereign-order-pulse · implementation 0b183dea3ad4f0cfa05e1a0cb47f787f578761e3. The following documentation commit is the checkpoint. Verify the PR head before branching. No concurrent claim.

Guest card displays the latest unread service decision, links to order history and stores one receipt per order version in migration 036. Private pilot only. See PULSE.md for limits and rollback. No hosted checks reported.

Evidence on Node 24.22.3 · 6 focused, verify:release 815/815 with 455 modules and 65 SQL sources. PostgreSQL 16 with 36 migrations, 29 fixtures, active neighboring stay isolation, checkout, restart and revoked capability passed. TLS Chromium hospitality pilot includes 12 inbox sizes, acceptance, fulfillment, cancellation, decline and stale read denial. Loopback offline checks passed. Private candidate. External gates remain open for shared review, hosted CI, operator approval, devices, providers and real data. No merge, deployment, delivery or SOMI changes.

Next · Use the existing consent and checkout lifecycle for stay-only Personal preferences. Apply choices to concierge language and housekeeping suggestions. No profiling or automatic service requests.

## ALPHA · Accelerated commercial execution · [Draft #94](https://github.com/margaryanlabs/Atelvian/pull/94)

SOV-11 / 12 / 13 / 24A · Stay service orders · feature/sovereign-stay-services · implementation 8987de45a8f7c8e9a0a46a5defd341273a69ac2c. The following documentation commit is the checkpoint. Verify the PR head before branching. No concurrent claim.

Private catalogue, quantity and total confirmation, order history, reception decisions and management visibility. Migration 035 audits staff decisions. See UNITY.md for rollback, preserved historical fulfillment and limits. No payment or extension. Hosted checks absent at inspection.

Evidence on Node 24.22.3 · 4 focused, verify:release 813/813 with 455 modules and 64 SQL sources. Disposable PostgreSQL 16 and TLS Chromium passed --hospitality-pilot with 35 migrations and 29 fixtures, 12 menu and 12 desk sizes, price tamper, replay, decision paths, restart, revoked and departed guests. Corrected a case-sensitive test for a styled status before rerunning. Private candidate. External gates remain open for shared review, hosted CI, operator approval, devices, providers and real data. No merge, deployment, delivery or SOMI changes.

Next · Integrate service decisions into the existing PULSE inbox with explicit versioned acknowledgment, scope isolation and offline recovery. Keep external delivery disabled.

## ALPHA · Accelerated commercial execution · [Draft #93](https://github.com/margaryanlabs/Atelvian/pull/93)

SOV-19 / 20 / 26 · AURORA and HORIZON · feature/sovereign-discovery-evidence · implementation 844320089a87818ebc9891727d989a20afdd2579. The following documentation commit is the checkpoint. Verify the PR head before branching. No concurrent claim.

Private Launch review checks final titles and excerpts, links to the editor and traces seven questions to visible approved sections. Exclude hidden phones from proposed Hotel data. Information-only scope preserved. Withdraw the new controls and checks together for rollback. No public indexing, SEO position or AI coverage implied.

Evidence on Node 24.22.3 · 14 focused, verify:release passed 809/809, 453 modules and 63 SQL sources. PostgreSQL 16 with 34 migrations and 29 fixtures and Chromium TLS passed --handoff-pilot and --information-pilot, 12 launch sizes each, including restricted edition and owner isolation. Private candidate. External gates remain open for shared review, hosted CI, operator approval, devices, providers and real data. No merge, deployment, delivery or SOMI changes.

Next · Continue Guest Intelligence and Hotel Command with stay-scoped service requests and staff decisions using existing adapters. Verify checkout and revocation with scheduled work. Preserve all commercial and security gates.

## ALPHA · Accelerated commercial execution · [Draft #92](https://github.com/margaryanlabs/Atelvian/pull/92)

SOV-05 / 11 / 22 · Launch operations · feature/sovereign-operations-review · implementation 38071b21d7c3984bf539e23ba12bc3077d2acc29. The following documentation commit is the checkpoint. Verify the PR head before branching. No concurrent claim.

Owner Launch review for an operations-enabled plan shows property-scoped register differences, turnover and eligible department counts with links to configured controls. No inferred availability, roster attendance or publication. Information-only scope excluded. Roll back the view and optional aggregate read together.

Evidence on Node 24.22.3 · 807/807 full, verify-owner-inventory and --handoff-pilot passed on disposable PostgreSQL 16 with 34 migrations, 29 fixtures, manager and foreign owner denial, 12 launch viewport checks and 24 handoff checks. Private candidate. External gates remain open for shared review, hosted CI, operator approval, devices, providers and real data. No merge, deployment, delivery or SOMI changes.

Next · Extend AURORA and HORIZON with actionable checks of staged titles, excerpts and traveler questions backed by visible approved sections.

## ALPHA · Accelerated commercial execution · [Draft #91](https://github.com/margaryanlabs/Atelvian/pull/91)

SOV-12 / 13 / 24A · Housekeeping visits · feature/sovereign-housekeeping · implementation 597c7b3dea5bf5a4afd91f789d60b9ac3b0cdaf5. The following documentation commit is the checkpoint. Verify the PR head before branching. No concurrent claim.

Care offers future half-hour windows over 48 hours within a stay. Display uses both hotel UTC offsets. Assignment confirms, guest or desk can cancel before start, and the PULSE clock accounts for scheduled time. See FLOW.md for limits and rollback. Verify operating hours, duration and migration 034 before integration.

Evidence on Node 24.22.3 · 3 focused, 806/806 full. Isolated PostgreSQL 16 and Chromium TLS hospitality passed 34 migrations, 29 fixtures, collision and privacy checks, visit request across 12 widths, confirmation, early start guard and cancellation. Private candidate. External gates remain open for shared review, hosted CI, operator approval, devices, providers and real data. No merge, deployment, delivery or SOMI changes.

Next · Align private launch review with the owner inventory and staffing evidence, then add actionable AURORA and HORIZON checks for approved pages.

## ACCELERATED COMMERCIAL EXECUTION · [Draft #90](https://github.com/margaryanlabs/Atelvian/pull/90)

ALPHA · feature/sovereign-pulse-offline · code deba7dc9ae0778eb1e542554ad4311e250af66a4. The next documentation commit is the state checkpoint. All earlier plans, variants, IDs and unverified gates remain in effect.

| Draft | Code | State | Increment |
| --- | --- | --- | --- |
| #87 | 538c76e | cabfbda | Approved terms and owner onboarding |
| #88 | 28372c0 | 40073dc | Pre-start shift handoff and reacceptance |
| #89 | 44e6437 | 487dedb | Guest follow-ups with original rating preserved |
| #90 | deba7dc | PR head | Offline PULSE and integrated acceptance |

Node 24.22.3 passed npm run verify:release with 803/803 tests, 452 syntax checks, 61 SQL sources and the QR reference. Chromium 156 passed the offline test and both TLS pilots with synthetic sessions. Each pilot used a disposable PostgreSQL 16 cluster, 33 migrations and 28 fixtures.

The first hospitality run flagged a 25.6 px follow-up summary. Its touch area now has a 48 px minimum. The repeated run passed the guest-to-team recovery journey, outgoing worker isolation, incoming acceptance, completion and persistent PULSE acknowledgement. The owner pilot checked price withdrawal, physical mismatch, plan expiry, role loss, invitation rotation and concurrent enrollment. Offline loopback used a stopped server and a denied session on return. The service worker never caches a stay response. See UNITY.md for retirement instructions.

```sh
npm run verify:release
CHROMIUM_PATH=/usr/bin/chromium node scripts/verify-stay-offline.cjs
ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE node scripts/verify-factory-postgres.cjs --hospitality-pilot
ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE node scripts/verify-factory-postgres.cjs --activation-pilot
```

External gates remain open. GitHub reported no checks on #87–90 at inspection. Review migrations 032–033 and receipt retention with OMEGA before integration. Physical QR, installation and offline checks on actual iOS and Android, hotel acceptance, approved identities, production HTTPS and provider permissions are outstanding. No live property or SOMI INN changes, external messages, payment, merge or deployment.

## ALPHA · Accelerated commercial execution · [Draft #89](https://github.com/margaryanlabs/Atelvian/pull/89)

SOV-11 / 12 / 13 · Guest recovery · feature/sovereign-guest-recovery · implementation 44e6437f1a02f22ccd854faa945fccd03ce238b3. The following documentation commit is the checkpoint. Verify the PR head before branching. No concurrent claim.

Migration 033 links one follow-up per completed task. Guest confirmation creates work on the same stay and room using server-sourced department. PULSE, team and owner navigation track follow-ups. Ratings and old completions remain intact. Hide new controls first for rollback.

Evidence on Node 24.22.3 · 18 focused, 802/802 full after correcting an incomplete test fixture. PostgreSQL 16 passed 33 migrations, 28 fixtures, end-to-end SQL recovery, restart and revoked guest checks. Offline Chromium 390/1440 passed. Private candidate. External gates remain open for shared review, hosted CI, operator approval, devices, providers and real data. No merge, deployment, delivery or SOMI changes.

Next · PULSE PWA offline fallback and safe online recovery. Preserve no-store and no background delivery. Continue scheduled housekeeping.

## ALPHA · Accelerated commercial execution · [Draft #88](https://github.com/margaryanlabs/Atelvian/pull/88)

SOV-13 / 24A · FLOW handoff · feature/sovereign-shift-handoff · implementation 28372c0f23cd6be68b72e23ecbf03eb4ed07220c. The following documentation commit is the checkpoint. Verify the PR head before branching. No concurrent claim.

Authorized desk staff can move assigned or accepted work to another eligible department member. Old access ends and acceptance resets. In-progress work is protected. Migration 032 prioritizes oldest open work in the 500-task window and records a management audit event. Member numbers remain roster-relative. Withdraw controls first for rollback.

Evidence on Node 24.22.3 · 799/799 full, PostgreSQL 16 passed 32 migrations and 28 fixtures including former worker isolation, stale and cross-property attempts. Offline Chromium 390/1440 required confirmation. Private candidate. External gates remain open for shared review, hosted CI, operator approval, devices, providers and real data. No merge, deployment, delivery or SOMI changes.

Next · Guest recovery through the existing stay session and FLOW assignment queue. Preserve rating history, DND, checkout and revocation.

## ALPHA · Accelerated commercial execution · [Draft #87](https://github.com/margaryanlabs/Atelvian/pull/87)

SOV-05 / 11 / 22 · Owner onboarding · feature/sovereign-owner-onboarding · implementation 538c76e4e31d366595172ec06cd42d1a15fd8ddd. The following documentation commit is the checkpoint. Verify the PR head before branching. No concurrent claim.

The daily owner overview reuses readActivation and independent price, plan and module evidence. Operational room mismatches and stale approvals block the private checklist. No CRM estimates or enrollment writes. Roll back by removing the overview panel and read.

Evidence on Node 24.22.3 · 18 focused, 798/798 full, offline Chromium 390 and 1440 including approved price and discrepancy navigation. Private candidate. External gates remain open for shared review, hosted CI, operator approval, devices, providers and real data. No merge, deployment, delivery or SOMI changes.

Next · Continue FLOW pre-start handoff with audited reassignment and fresh acceptance, then guest recovery from completed requests.

## ALPHA · Accelerated commercial execution · [Draft #86](https://github.com/margaryanlabs/Atelvian/pull/86)

SOV-10 / 22 / 26 · Presentation preparation · feature/sovereign-proposal-review · implementation e51dff617eeac583e5430b60578c8f361469933e. The following documentation commit is the checkpoint. Verify the PR head before branching. No concurrent claim.

Selected qualified receipts with eligible verification have goal-specific demonstrations and four public plan estimates for 1, 3, 6, 12 or 24 months. No saved decision, owner offer disclosure, activation or delivery. Hide the panel to roll back. The ledger lists reproduction commands.

Evidence on Node 24.22.3 · 15 focused, npm test 797/797, offline Chromium 390 and 1440 for proposals, inventory and inbox. PostgreSQL 16 owner inventory matched and housekeeping returned zero rows. Authenticated end-to-end and physical devices pending. Private candidate. External gates remain open for shared review, hosted CI, operator approval, devices, providers and real data. No merge, deployment, delivery or SOMI changes.

Next · Continue ACCELERATED COMMERCIAL EXECUTION. Verify the #86 tip and branch from it. Connect hotel-approved GENESIS offer review to onboarding readiness in Owner Command while keeping CRM estimates separate. Then extend FLOW shift handoff and guest service recovery. Preserve original SOV IDs and external gates.

## ALPHA · Accelerated commercial execution · [Draft #85](https://github.com/margaryanlabs/Atelvian/pull/85)

SOV-10 / 22 · Founder CRM · feature/sovereign-founder-pipeline · implementation 00ae0fb7e1ef572f8c1e39c772ea2854f66d7d9b. The following documentation commit is the checkpoint. Verify the PR head before branching. No concurrent claim.

Work by stage now separates responses without a decision, deadlines within 48 hours, past deadlines and removed links. UTC dates reflect records only. Holds and latest reviews govern eligibility. Roll back by reverting inbox read and view together.

Evidence on Node 24.22.3 · 14 focused, npm test 796/796, verify-founder-pipeline.mjs passed on disposable PostgreSQL 16 across 31 migrations and 27 fixtures. No hosted checks reported on #83 or #84. Private candidate. External gates remain open for shared review, hosted CI, operator approval, devices, providers and real data. No merge, deployment, delivery or SOMI changes.

Next · Review scoped demonstration and proposal preparation from verified CRM demand. Preserve contact restrictions.

## ALPHA · Accelerated commercial execution · [Draft #84](https://github.com/margaryanlabs/Atelvian/pull/84)

SOV-12 / 13 · FLOW / PULSE · feature/sovereign-pulse-inbox · implementation b8e6943ccd472b273c8ce551bf2a37c1e4c48c89. The following documentation commit is the checkpoint. Verify the PR head before branching. No concurrent claim.

Guest inbox displays the latest status per service request. Migration 031 stores stage receipts under stay RLS. Roll back application first and retain receipts. No external transport.

Evidence on Node 24.22.3 · 6 focused, npm test 795/795, verify-guest-pulse.mjs with YES_DISPOSABLE passed 31 migrations, 27 fixtures, restart, revocation, checkout and stale reads. Browser and retention review pending. Private candidate. External gates remain open for shared review, hosted CI, operator approval, devices, providers and real data. No merge, deployment, delivery or SOMI changes.

Next · Founder CRM pipeline and onboarding review. Keep provider transport gated.

## ALPHA · Accelerated commercial execution · [Draft #83](https://github.com/margaryanlabs/Atelvian/pull/83)

SOV-11 · feature/sovereign-inventory-review · implementation ebfa0b5bc77ffcb4266fb6d56ab7f7d8625c5853. The following documentation commit is the checkpoint. Verify the PR head before branching. No concurrent claim.

Owner property review compares approved category names, capacity, whole-unit rates in hotel currency against operational hundredths and registered counts. Duplicate names stay unresolved. No writes. Roll back by hiding the comparison.

Evidence on Node 24.22.3 · 7 focused, npm test 794/794. Live SQL and browser checks pending. Private candidate. External gates remain open for shared review, hosted CI, operator approval, devices, providers and real data. No merge, deployment, delivery or SOMI changes.

Next · SOV-13 PULSE stay inbox, then Founder CRM.

# Current development ledger — Cycle 054
Original full register preserved in DEVELOPMENT_LEDGER_V1.md and MASTER_PLAN_V1.md. No package fully accepted.
| Scope | State | Evidence |
|---|---|---|
| ARK ATL-00 | IN_PROGRESS | historical provenance; fresh SOMI backup/reuse audit pending |
| GENESIS ATL-01 | IN_PROGRESS | independent runtime, Docker, draft PR #1 |
| G01/G02/G09 | IN_PROGRESS | 20 SSR scenes, 12 reference collections, three composition modes, 14 page concepts; visual acceptance pending |
| G03/G04/G05 | IN_PROGRESS | 24-table SQL draft, scoped FKs, candidate RLS and trusted runtime context; no database applied, no real auth |
| G06/G07/G08/G11 | IN_PROGRESS | SiteSpec/history/restore, simulated publish, inspector, composer, Architect approvals, native router |
| G13/G25/G27 | IN_PROGRESS | memory reservations + candidate SQL room/night allocation, confirm/cancel/cash/check-in/check-out; NEXUS reference adapter registry and reconciliation; no live PMS |
| G14/G15/G16/G17 | IN_PROGRESS | service domain, stay capability, Concierge and schema; isolated local workspace wired to memory core; local QR specimen and pairing domain; no live guest gateway/realtime/production UI |
| G18/G23 | IN_PROGRESS | owner/founder isolated interactive local lab; guarded memory claim lifecycle; manual founder entitlement assignment |
| G19/G24/G26/G28 | IN_PROGRESS | SEO/GEO, ledger report, commerce, preferences/knowledge; partial schema |
| G21 QA | BLOCKED | Cycle 019 run 49049624013 startup_failure, zero jobs; native QR comparison 5/5 after correction; full native suite not run; 135 Node tests authored, ten SQL fixtures unexecuted |
| Activation | IN_PROGRESS | composition root, opt-in internal endpoint; separate persistent dispatcher with identity/foundation/operations adapters; not mounted in production |
| G20/G29 | IN_PROGRESS | proposed plan policy, opt-in commercial gating, four-language core vocabulary; no billing provider or complete localization |
| Imperial | IN_PROGRESS | local-only five-view interactive SSR lab, per-browser scenario, CSRF and allowlist; native HTTP and visual QA pending |
| G10 | IN_PROGRESS | 36 A5 SVG specimens, Brand Studio downloads; local QR encoder/specimen; verified public origin, NFC and print QA pending |
| Guest entry | IN_PROGRESS | short ASCII QR generator with independent fixture gate, one-time stay pairing reference, expanded mobile guest lab; PWA/gateway pending |
| PULSE ATL-20/24/36 | IN_PROGRESS | derived scoped inbox/read markers, SLA metrics, completion timestamps, maintenance carryover and demo controls; no durable delivery or real-time transport |
| NEXUS ATL-31 | IN_PROGRESS | reference connection registry, signed-event boundary, idempotency, sequence guard, mapping and conflict report; no provider activation |
| HORIZON ATL-14/28/29 | IN_PROGRESS | reference domain challenge/release gate, Hotel structured data, date-filtered staff-attributed booking channel report; no DNS/TLS/publication or live analytics |
| GUARDIAN | IN_PROGRESS | QR arithmetic fixed and native independent vectors verified; domain expiry and approval DNA guards; local release command; production gate closed |
| GUARDIAN II | IN_PROGRESS | bounded sessions, property staff revocation, task handoff, guest capability revoke/pairing invalidation, booking idempotency and currency guard; no durable auth or transactions |
| TITANIUM II | IN_PROGRESS | migration 005 checkout and reservation integrity, adapter checkout, 3 SQL fixtures; database not executed, runtime still memory |
| VAULT | IN_PROGRESS | migration 006 dedicated NOLOGIN identity group, hashed staff/guest tokens, rotation and revoke, isolated adapter and fixture; no upstream identity or runtime wiring |
| BRIDGE | IN_PROGRESS | migration 007, transactional onboarding and immutable draft versions, separate persistent dispatcher without memory fallback; SQL and operational grants pending |
| CONTINUUM | IN_PROGRESS | migration 008 operations executor, physical inventory, rates, request replay, persistent dispatcher actions; no SQL acceptance or task/UI integration |
| FLOW | IN_PROGRESS | migration 009 staff task assignment/advance/list and token-scoped guest view/request/DND/rating, adapter wiring; SQL acceptance and UI pending |
| SYNAPSE | IN_PROGRESS | migration 010 approved fact lifecycle, token-scoped exact-locale answers with evidence, full visible-task PULSE aggregate; no persistent outbox/AI/SQL acceptance |
| AURORA | IN_PROGRESS | migration 011 persistent catalog/order lifecycle, currency-grouped service value, consent/revoke and checkout preference purge; no actual payment or SQL acceptance |
| MERIDIAN | IN_PROGRESS | migration 012 manual entitlements and audit, founder executor, opt-in transactional gates for new activity; no billing provider or SQL acceptance |
| CONVERGENCE | IN_PROGRESS | local persistent HTTP gateway, five native HTTP fixture tests, guarded disposable database runner; full integration/SQL/UI acceptance remains blocked |
| GRAND ARRIVAL | IN_PROGRESS | commercial flagship L01–L20, pricing and experience routes; isolated render checks passed, native/browser acceptance pending; real registration and lead intake not enabled |
| GRAND ARRIVAL II | IN_PROGRESS | Living Hotel and Premium Reserve preview; isolated assertions passed with query adapter, native/browser acceptance pending |
| WELCOME EXPERIENCE | IN_PROGRESS | six-step concept journey and gated lead-intake contract; no auth, durable store or live CRM; isolated checks passed, native/browser acceptance pending |
| ARCHITECT IMPERIAL | IN_PROGRESS | two-pane guided creative workspace, 12 collections and 14 pages, before/after and mobile preview; deterministic SiteSpec edits; authenticated persistence/AI/browser acceptance pending |
| OWNER COMMAND | IN_PROGRESS | nine-view public read-only owner experience from independent synthetic application scenario; fixture renderer checks passed; native integration and authenticated persistent workspace pending |
| ART OF THE STAY | IN_PROGRESS | five guest views, isolated reference service replay, DND/rating/approved facts/catalogue; native and live integration pending |
| INTELLIGENT TEAM | IN_PROGRESS | five role-specific sample workspaces, scoped task replay and DND, reception/manager projections; restaurant read-only; native and live integration pending |
| GROWTH INTELLIGENCE | IN_PROGRESS | five-view growth preview, six readiness checks, reference distribution and scoped Fusion observation contract; live data/transport/native acceptance pending |
| FOUNDER SOVEREIGN | IN_PROGRESS | local concept pipeline and migration 013 durable intake candidate, founder-only projection/versioned audit; SQL/native/production acceptance and privacy retention pending |
| COMMERCIAL ACTIVATION I | IN_PROGRESS | protected private studio candidate, migration 014 project list, persistent onboarding and versioned editor wiring; upstream identity and SQL/native acceptance pending |
| UNITY | IN_PROGRESS | opt-in shared persistent task browser routes, scoped team projection migration 015; mock handler checks; upstream session, SQL/native/browser verification pending |
| IDENTITY & ACCESS I | IN_PROGRESS | opt-in account routes, verified provider exchange, encrypted cookie adapter and persistent browser composition; native/provider/identity acceptance, invitations and one-time guest pairing pending |
| SOVEREIGN INFRASTRUCTURE | IN_PROGRESS | staging config, partial role/function/RLS preflight, launcher with locked driver gate, global staging rate guard migration 016; network/lock/native/SQL/edge/provider acceptance pending |
| RELEASE VERIFICATION I | IN_PROGRESS | 5 targeted native Node tests passed with verified source blobs; HTTP failure boundary and release smoke/CI gates added; full repo/SQL/browser/provider and CI runner acceptance blocked |
| DEEP VERIFICATION I | IN_PROGRESS | targeted native suite 10/10; 41/41 migration declarations match staging preflight; identity transaction cleanup hardened; full checkout, actual SQL/RLS, browser, CI and provider acceptance pending |
| INTEGRITY I | IN_PROGRESS | migration 017 null-safe reservation/cash/check-in version guards; five negative SQL fixture scenarios authored; existing targeted Node suite 10/10 rerun; SQL and concurrent verification pending |
| GUARDIAN | IN_PROGRESS | migration 018 active-stay RLS scope, checkout token revocation and stay lock alignment; SQL fixtures authored and release NO-GO register; real SQL/concurrency/CI/privacy/provider/browser acceptance pending |
| ACTIVATION READINESS | BLOCKED | isolated local Docker verifier authored; targeted native tests 13/13; CI BuildFailed zero jobs, full source checkout and Docker/PostgreSQL unavailable; independent full acceptance requires source archive or working runner |
| FULL BUILD & INTEGRATION | BLOCKED | corrected fatal lexical error in unapplied 009_flow migration; added source guard and 3 native tests; targeted local tests 16/16; full checkout and actual SQL execution remain blocked |
| RENAISSANCE GRAND ARRIVAL | IN_PROGRESS | photo-based flagship hero, responsive header and Create/Operate/Grow paths; 20 scenes and 12 collection links retained; browser QA pending |
| COLLECTIONS ROYALE | IN_PROGRESS | 12 collection profiles and redesigned concept pages, six credited editorial reference images, reservation visuals; original routes preserved, browser/native acceptance and unique photo sets pending |
| LIVING INTELLIGENCE | IN_PROGRESS | six flagship scenes rebuilt, native disclosure controls, real studio and fixture growth projections, existing guest/owner routes retained; native and visual acceptance pending |
| PRIVATE WORLD | IN_PROGRESS | editorial onboarding/account/private draft, selected collection handoff through sealed authentication flow; real identity/database/browser acceptance pending |
| COMMAND REBORN | IN_PROGRESS | shared workspace visuals and status projections, owner navigation, Architect/guest photos, staff/Unity progress, Growth meter, founder empty states; browser and persistent acceptance pending |
| SOVEREIGN ACTIVATION | BLOCKED | new ATELVIAN Supabase project not visible; project-ref binding guard and mandatory Docker native release gate added; actual PostgreSQL/provider/lock/edge acceptance pending |
| HOSTED SCHEMA ACTIVATION II | IN_PROGRESS | ATELVIAN Supabase 18/18 applied, 27/27 FORCE RLS, 41/41 staging signatures + grants, zero security advisor lints; SQL runtime fixtures/concurrency/restore, drivers and private runtime still pending |
| HOSTED ROLLBACK VERIFICATION | IN_PROGRESS | 11/14 SQL fixtures passed on empty hosted database with rollback; 3 blocked by tool, zero residual records/grants; public project ref and URL saved in Render; runtime remains disabled |
| LOCKED RUNTIME DRIVERS | IN_PROGRESS | recovered npm-generated lock, pinned dependencies, offline driver smoke and audit gates, opt-in staging image; deployment verification and live runtime pending |
| RUNTIME BUILD REPAIR | IN_PROGRESS | fix unprivileged npm ci workspace ownership after observed EACCES; release checks retained |
| PRIVATE ACTIVATION GATE | IN_PROGRESS | external staging now requires independent SHA256 access digest + edge approval; HTTP boundary native tests authored; actual staging service, TLS/edge, credential provisioning and OAuth acceptance pending |
| PRIVATE SERVICE BOOTSTRAP | IN_PROGRESS | dedicated staging Dockerfile and locked default entry, no DB/provider access; explicit activation guard and tests; deploy verification pending |
| HOSTED CONNECTIVITY | IN_PROGRESS | both services live; locked health and /studio 503 verified externally; project-bound read-only Auth/TCP startup probe and tests added; actual network evidence and credentials pending |
| RENAISSANCE 2.0 / L01–L03 | TESTED | cinematic split arrival, linked sample devices, comparison and native Architect canvas controls; build and browser QA pending |
| RENAISSANCE 2.0 / L04–L07 | TESTED | native website page/device switching, collection scroll library, validated reservation entry and reused direct economics; build and browser QA pending |
| RENAISSANCE 2.0 / L08–L11 | TESTED | native guest navigation, paired guided service stages, real vector assets and brand previews; build and browser QA pending |
| RENAISSANCE 2.0 / L12–L16 | TESTED | actual isolated command/operations/commerce fixture projections, search and AI evidence demonstration, economic model; build and browser QA pending |
| RENAISSANCE 2.0 / L17–L20 | IN_PROGRESS | engine selectors, concept stories, Professional-first membership, finale and FAQ; build and browser QA pending |
| Remaining G/A/F | NOT_STARTED | no independent implementation evidence |
No live activation, SOMI changes or paid resources. Production gate unchanged.

## UX REFINEMENT R01 — video audit follow-through (2026-12-17)
Base: feature/magnum-grand-experience @ f207a33ea319c9d33d895eee33bca8afa4c989fb. Isolated review branch: feature/ux-renaissance-r01. No production, Render, paid resource, SOMI, data, rate, permission, database, booking, or provider changes. Stable L01–L20, room scenarios, all twelve collections, prices and calculation formulas are preserved. Current native renderer remains dependency-free and script-free on public pages.

| Audit scope | Cycle status | Evidence / outstanding acceptance |
|---|---|---|
| S00 / baseline | TESTED (native) | Materialized actual source/tree from exact GitHub base; 389/389 original Node tests on Node v24.24.0. Git CLI checkout unavailable; repository tree and branch ref verified through connector. Full browser baseline unavailable. |
| S01 / design system, accessibility | IN_PROGRESS | Scoped compact wizard, original brand tokens, hover/pressed/focus and reduced motion rules; 6 segment progress and responsive option grids. Need computed contrast, zoom, assistive tech and real-device verification. |
| S02 / global navigation | IN_PROGRESS | Added Discover handoff alongside existing Create/Operate/Grow/Pricing; public navigation only advertises sign-in when account handler is present. Existing 20 anchors and link gate preserved. Landing narrative pending. |
| S03 / guided concept and private access | TESTED (native) | F01–F05: six steps, 12 design options, concise summary, single primary action based on real runtime capability. Preview directs to existing design; enabled runtime retains collection handoff to register/login. Disabled request flows labelled honestly. Visual acceptance pending. |
| S04 / Architect, Website Studio, 12 Worlds, Brand Studio | IN_PROGRESS | F07/F12: deliberately non-scripted labeled media placeholder, existing credits and fixed dimensions; arrival guest reference gets low-priority eager loading. Doesn't detect decode failure, offer retry, or certify external media availability; browser QA and studio restructuring pending. |
| S05 / Reserve, accommodation, membership | NOT_STARTED | No business changes; existing native tests pass. |
| S06 / Guest Space, Synapse, Physical Collection | NOT_STARTED | Full-screen shell and presentation pending. |
| S07 / Command, Living Hotel, Commerce | NOT_STARTED | Existing workflow and DND semantics remain unchanged. |
| S08 / Growth, economics | NOT_STARTED | Existing ROI/Growth native tests pass; UI redesign pending. |
| S09 / Core, stories, finale | NOT_STARTED | Existing scenes preserved. |
| S10 / motion, performance and device QA | BLOCKED (browser) | Browser verification script now includes all six wizard states across its 10 viewport widths. Executed but reported Chromium exited before debugging; 0 screenshots or scene captures. Actual Desktop/Tablet/Mobile/Fold open-close, WebKit, contrast and field performance remain unverified. |

Native verification: `npm run verify:release` passed 217 module syntax checks, SQL delimiter guard for 32 source files, local QR reference match, 396/396 Node tests (0 failed/skipped/cancelled). Existing full 389-test baseline passed separately. Updated two existing tests to assert the intentional preview/auth-enabled branches rather than an unconditional unavailable sign-in, adding assertions for both paths; seven new R01 tests. Published-link gate checks 272 hrefs / 228 local HTTP destinations and fragments. Unchanged direct account endpoint returns 503 when disabled; public request POST remains closed by default; CSP unchanged. Native checks are not live or visual validation.

Files: src/welcome-experience.mjs, src/commercial-experience.mjs, src/render.mjs, src/experience.mjs, src/server.mjs, src/collections-royale.mjs, src/grand-arrival.mjs, public/ux-refinement.css, scripts/verify-magnum-browser.mjs, test/ux-refinement.test.mjs, test/imperial-cinematic.test.mjs, test/private-world.test.mjs and this ledger. Next: secure browser runner or authorized preview environment for current visual acceptance; continue workspace shell / gallery and navigation without claiming full 10/10 or stage acceptance.

## UX REFINEMENT R02 — Grand Arrival and experience navigation (2026-12-17)
Parent: R01 @ 27b8210292617c1dbc5ef128f088a868b0e46b02. Same isolated review branch / PR #8. No transaction, auth, permissions, pricing, databases, external provider, SOMI or production changes.

| Audit scope | Status | Evidence / acceptance |
|---|---|---|
| S00 baseline | TESTED (native) | R01 source parent verified. |
| S01 design system | IN_PROGRESS | Reused brand ink/forest/ivory/champagne, clearer typographic scale and scrim, scoped 44–52px actions, focus/active/hover, reduced motion and responsive grids; computed image contrast / browser verification pending. |
| S02 landing and navigation | TESTED (native), VISUAL PENDING | Simplified L01: two primary/secondary actions and one contextual product jump, retained original architectural credit and reference-device selectors, removed redundant numbered markers and duplicate chapter band. Create enters L03 rather than jumping to L01; consolidated four outcome cards, index retains all 20 links, and hub shortcut. /experience now has one h1, eight direct demo routes grouped by Create/Operate/Grow ahead of a separate optional guided hotel tour. Original route selection and account capability gates unchanged. |
| S03 guided concept | TESTED (native, R01) | No changes in R02. |
| S04 Architect, Website, Worlds, Brand | IN_PROGRESS | All remain reachable through direct links; individual full-size workspaces and media retry not yet implemented/accepted. |
| S05–S09 Reserve, Guest/Synapse, Command/Operations, Growth, Core/Finale | NOT_STARTED (UX redesign) | Existing business logic and tests preserved. |
| S10 accessibility, motion, performance and device QA | BLOCKED (visual) | Browser suite extended with R02 hero CTA geometry/reduced-motion, first-screen actions, directory destinations and eight direct demo cards before the tour; actual launch again failed before debugging (Chromium binary missing), zero screenshots. 320/360/390/430/600/768/829/1024/1440/1920 CSS viewport coverage authored, not executed. Physical Fold close/open, Safari, computed contrast and visual acceptance outstanding. |

Native release verification: 218 module syntax checks, SQL delimiter guard for 32 source files, local QR reference match; 401/401 Node tests, 0 failed/skipped/cancelled, including five new R02 tests. The original arrival assertion now checks chapter anchors in the consolidated flagship rather than the removed duplicate hero strip. This is not a visual 10/10 certification. Next: S04 individual studio/website gallery & fullscreen/return-state controls, then Reserve etc. No merge or deployment proposed without separate release authorization.

## UX REFINEMENT R03 — expanded studios and collection state (2026-12-17)
Parent: R02 @ e3051d91af8755edf7e3223194eeb07263dfd1ee. Same isolated review branch / PR #8. No production, SOMI, booking, inventory, billing, data, publishing, API, or identity-provider changes.

| Audit scope | Status | Evidence / remaining acceptance |
|---|---|---|
| S00 baseline | TESTED (native) | R02 exact branch SHA verified; source compared against its Git tree. |
| S01 design system / accessibility | IN_PROGRESS | Moved the authored Architect/Website/Twelve Worlds palette and crop variables out of inline styles that the existing CSP rejects, into a generated same-origin stylesheet. Added contrast-aware primary text (including Desert) and SVG token swatches. All 12 palette primary/background pairs with selected foreground meet 4.5:1 in numeric unit tests. Actual computed contrast on images, focus styling and assistive-technology acceptance pending. |
| S02 navigation | TESTED (native, R02) | Original L01–L20 plus native direct state parameters on L04, L05 and L11; 20 scene IDs retained. All current Twelve Worlds share links use validated query selection and L05 rather than a fragment that could show a second world. Legacy world fragment IDs still resolve; legacy :target behavior is unchanged. |
| S03 guided concept | TESTED (native, R01) | No new personal data or authentication. Architect advertises private activation only when actual account handler is available, matching R01; existing enabled route retained. |
| S04 Architect / Website / Twelve Worlds / Brand | TESTED (native), VISUAL PENDING | Architect expanded canvas preserves selected page, single-page draft/title/composition, device, compare and sample brief via validated GET links; exit restores same canvas anchor. Website has a single native GET expand/return control respecting all three selected dimensions, 36 combinations tested. New dedicated Brand specimen view and exact return to originating collection/card for all 60 downloadable A5 specimens; original SVGs unchanged. Query-based gallery and brand state survive direct links. Responsive controls and single-pane compact compare authored, no new JS or relaxed CSP. These are dedicated expanded browser pages, not OS fullscreen or a modal; unsaved edit fields and per-page cross-draft persistence are not introduced. Browser Back/scroll restoration, physical Fold resize, media retry/error and offline QA remain open. |
| S05–S09 Reserve, Guest/Synapse, Command/Operations, Growth, Core/Finale | NOT_STARTED (UX redesign) | Existing workflow logic and prior native tests preserved. Reserve is next. |
| S10 visual, accessibility and device QA | BLOCKED (visual) | Extended Chromium acceptance to cover expanded Architect, Website, Brand, application of stylesheet tokens and native GET state, across all 10 widths. Chromium launch failed before DevTools; zero screenshots or viewport captures. No visual 10/10 or live deployment claim. |

Native verification: `npm run verify:release` succeeded with 220 module syntax checks, SQL delimiter guard for 32 source files, local QR reference match and 406/406 Node tests (0 failed/skipped/cancelled). Published-link gate: 272 distinct published hrefs, 240 distinct local HTTP destinations. Five new R03 tests cover the URL round-trip, 36 Website combinations, twelve world/brand selections, 60 individual assets and actual same-origin HTTP/CSP plus numerical on-primary contrast. Existing assertions updated only for intentional new query-based permalinks, stylesheet-level palette rules and capability-aware account CTA, while preserving the original route, state and palette checks. No external image availability, live DB, real client data or activation verified. No paid resources, merge or production release. Next S05: Premium Reserve, accommodation, review, membership.

## PROJECT SOVEREIGN · ALPHA · SOV-01A / SOV-02 R04 (2026-12-18)

Review branch `feature/sovereign-flagship` from #8 `fe34dc2463a5049bdb5a8affb4107adac45fba61`. [Directive and protocol](https://github.com/margaryanlabs/Atelvian/tree/861873056b6a1d1a8ca396193a6e265d29448f0a/docs) in #24 remain separate. [Crosswalk](TASK_REGISTRY.md). R04 maps G02/G13, L06–07/L19, UX S05 F13/F14/F25. Status PARTIAL, native tests verified.

- `src/reserve-experience.mjs`, `public/ux-refinement.css`, `test/ux-renaissance-r04.test.mjs`. Removed the duplicate mobile overlay seen over room cards and photos at 344px. One responsive itinerary, stage-specific heading, guest and preferred room handoff between calendar, native entry, selection and review. Specific field errors, capacity checks, nightly and stay amounts, existing editorial sources. No hidden lounge image on subsequent steps. Existing 0% caveat and pricing scope made more legible. No changes to cents, plans, inventory, tenancy, permissions or transactions.
- Node 24.22.3, npm ci, npm run verify:release on base 406/406, after 411/411 including five new tests. Local Chromium before and after at 320, 344, 390, 720, 768, 1440 CSS px with dates, error, calendar, rooms, selected and review. Initial global verify:magnum:browser surfaced six failures outside Reserve in 2709 checks, concerning narrow fieldset measurements and Welcome at 320. Follow-up tracked separately. Owner / physical device and access technology acceptance open.
- Rollback by reverting the R04 commit on this review line. No release, outbound actions or environment changes.

### SOV-02 · R04 browser checkpoint · #25

Base dc8ef6c. The original fieldset test split the space inside minmax(0px, 1fr) into two tracks. scripts/verify-magnum-browser.mjs now also checks the actual map and detail rectangles. The second Welcome choice extended below 320 × 640. Tightened the short-screen gaps in public/ux-refinement.css while preserving font size and tap targets.

- CHROME_BIN=/usr/bin/chromium npm run verify:magnum:browser passed 2709 checks at ten widths, no browser exceptions. Node native gate 411 tests, 221 modules, QR match, 32 SQL source guards, 272 links / 240 destinations.
- RESERVE_SHOTS=artifacts/reserve node scripts/verify-reserve.cjs (existing Playwright, Chromium) passed 102 state/viewport combinations at 17 widths from 320 to 1920, including landscape 829 × 390. Keyboard traversal through leap day, resize ×10, Back, room capacity correction and restart passed. [Before and after](CURRENT_STATE.md). No field, physical Fold, iOS, owner approval or release claim.
- Revert the browser checkpoint and dc8ef6c to undo this increment. [Next](NEXT_ACTIONS.md).

### SOV-02 · L08 R05 · F15 · #25 · 2026-12-18

From 5063afd on feature/sovereign-flagship. TESTED_NATIVE, VISUAL_PENDING. src/guest-experience.mjs, src/guest-presentation.mjs, public/ux-refinement.css, test/ux-renaissance-r05.test.mjs and scripts/verify-guest.cjs. Replaced overlapping bottom navigation with a viewport shell, persistent room and privacy controls, SVG navigation, single status timeline and an unconfirmed service choice independent of the replay. The guest adapter, DND rules, fees and rating logic remain unchanged.

npm ci and npm run verify:release on Node 24.22.3, 411 baseline to 414 tests, 222 modules and 32 SQL source guards. GUEST_SHOTS=artifacts/guest node scripts/verify-guest.cjs passed 75 guest view/size pairs (320–1920 CSS px), history, ten resize cycles, keyboard navigation, service confirmation, rating, DND and quantity. [Evidence](CURRENT_STATE.md). Chromium only. Physical hardware, owner and wider browser review pending. No production change. Revert this commit to undo. Continue with L08 embedded guest preview, L09 SYNAPSE and L10 physical materials.

### SOV-02 · L08–L11 R05 · F15–F18 · #25

From cf8f20f. TESTED_NATIVE, VISUAL_PENDING. src/renaissance-guest.mjs and public/ux-refinement.css. The phone now keeps navigation separate from scrolling content and hands the selected view to the existing standalone route. One SYNAPSE timeline, separate perspectives at every width and exactly the supported staff handoff. The five digital mockups have full A5 inspection using native popovers and original downloads. Older engines without popover support keep the SVG links.

- test/ux-renaissance-r05.test.mjs and scripts/verify-guest-showcase.cjs. npm run verify:release passed 416/416 tests, 222 modules, 32 SQL guards. 60 originals and two QR responses matched their generated bytes and attachment names. No change to brand generators, QR targets, service logic, private access or billing.
- GUEST_SHOTS=artifacts/guest node scripts/verify-guest-showcase.cjs passed 50 embedded panels, 100 stage/perspective cases at ten sizes, 50 enlarged previews, five downloaded files, previous, next, replay and keyboard controls. [Screenshots](CURRENT_STATE.md). CHROME_BIN=/usr/bin/chromium npm run verify:magnum:browser passed 2709 checks with no broken images in the 390 and 1440 audits. Local landing samples at 390, 829, 1440 recorded LCP 228, 996, 552 ms respectively and CLS 0. No field performance claim.
- Chromium only. Physical scan, Safari, Android hardware and owner review remain pending. No deployment. Undo this increment independently by reverting its commit.

### SOV-02 · L12 R06 · F19 · #25

From 4da6a87 on feature/sovereign-flagship. TESTED_NATIVE, VISUAL_PENDING. src/owner-command.mjs, src/command-reborn.mjs, public/ux-refinement.css, test/ux-renaissance-r06.test.mjs and scripts/verify-command.cjs. Priorities now open the matching read-only task queue. Each inspector joins the room in the supplied projection and exposes privacy, occupancy and readiness independently. The same table cells reflow with their headers below 38rem of available panel width. At 344 the former 481 px ledger in 278 px now fits in 281 px. No changes to role grants, scenario, calculations or reservation state.

npm ci, npm run verify:release from 416/416 to 419/419 on Node 24.22.3, 223 modules and 32 SQL guards. COMMAND_SHOTS=artifacts/command node scripts/verify-command.cjs passed nine views across 16 sizes in Chromium, including keyboard inspection, filters, task lanes and navigation. [Evidence](CURRENT_STATE.md). Hardware and owner review pending. Revert this increment for rollback. Continue with L12–14 on the same PR.

### SOV-02 · L12–14 R06 · F19–21 · #25

From c37fd14. TESTED_NATIVE, VISUAL_PENDING. src/renaissance-command.mjs, src/commercial-experience.mjs, public/ux-refinement.css. Prioritized service reviews, moved the DND warning above the room state and preserved the accepted task and blocked guest request. Labelled the separate staff and owner fixtures. Recovered collapsed images and replaced the long service list with a selected service, unit price, conditions, quantity and immediate total from serviceQuote. The GET handoff and original illustrations remain. Older browsers without CSS :has retain the full catalog and server review. Replaced a missing arrow glyph in the shared link helpers.

- test/ux-renaissance-r06.test.mjs, test/magnum-release.test.mjs, scripts/verify-operations.cjs. The first native run found that the link audit treated the two ID references on output as one label target. Validate both references and retain single-target checks for labels. npm run verify:release passed 421/421 with Node 24.22.3 and separately Node 22.24.0, the latter installed outside the repository for local CI parity. 223 modules, 32 SQL guards, 272 links and 240 local HTTP destinations. GitHub Actions on the preceding [c37fd14 PR run](https://github.com/margaryanlabs/Atelvian/actions/runs/50300657905) reported startup_failure with no jobs.
- COMMAND_SHOTS=artifacts/command node scripts/verify-operations.cjs passed 50 command and 50 room states, 300 quote checks and all three guest → staff → guest trips. CHROME_BIN=/usr/bin/chromium npm run verify:magnum:browser passed 2709 checks. Local landing LCP 244/636/588 ms at 390/829/1440 and CLS 0. [Screenshots](CURRENT_STATE.md). No field data, physical hardware, Safari or owner acceptance.
- Rollback by reverting this commit independently, followed by c37fd14 for the owner workspace if needed. No live data, transactions, permissions, workflow or deployment changes.

### ALPHA · SOV-02 R07 entry gate · 2026-12-18
From #25 31fc22e on feature/sovereign-r07-intelligence. Previous F01–21 and #26 preserved. The earlier Actions result for #25 was startup_failure without jobs. Local npm ci --ignore-scripts and npm run verify:release passed 421 tests. Existing R07 baseline includes growth-passport, growth-experience, growth, horizon, magnum-growth-evidence, migration 011, auditSEO, distributionSummary, economics and service pricing. The unverified import validator is not evidence of a provider connection. No rewrite, release or customer access. Revert this documentation checkpoint independently.

### SOV-02 · ALPHA · R07 preflight and pilot · PARTIAL

#27 from R06. 4bde407 records the read-only audits, five pinned local excerpts, product boundaries and optional engine seams. src/growth-overview.mjs, growth-experience and scoped CSS replace the duplicate overview hierarchy. See VISUAL_ACCEPTANCE for eight paired browser frames and ATELVIAN_MASTER_PLAN for additive P0/P1 requirements. Next apply evidence and scenario work to F22–23. Revert the pilot commit to restore R06 presentation. No data changes.

### SOV-02 · ALPHA · R07 F22–23 · local implementation

Pilot ad1234c. Added five-surface research planning (36 prior + 9 Copilot combinations), three guest languages, owner report, action effort, native Hotel field and sitemap consistency checks, unverified API candidate parser and transparent sensitivity labels. Existing estimateROI, directEconomics, approval and distribution logic unchanged. 43 targeted Node tests passed including 16 economics cases. Chromium 4715 checks, 16 widths, 98 scene tiles and interactive captures per VISUAL_ACCEPTANCE. Public demo only. Real measurement and provider authorization remain open. Revert this increment to remove the report extensions. Continue R08 from existing finale, then R09.

### SOV-02 · ALPHA · R08 · local implementation

Parent 680f48f. Expanded the pilot hierarchy to L15, clarified L17–20, preserved module, story, FAQ and footer destinations. commercial-guidance and commercial-experience compare all ordered pairs of public proposals via GET. sovereign-membership tests and two real browser journeys documented in VISUAL_ACCEPTANCE. Node 22 verify:release passed 445/445. Initial browser gate identified undersized L20 heading, corrected in this change. Repeat full browser gate with R09. No entitlement changes. Revert this commit for previous presentation.

### SOV-02 · ALPHA · R09 · PARTIAL

Parent b089661 on #27. Updated renaissance-worlds, collections-royale, growth evidence glyphs, scoped refinement CSS and the browser/test gates. Six Website Studio frame widths with theme and page handoff across 108 native combinations. Descriptive photo subjects, explicit manual GET recovery and read-only rights metadata. Node 22.24.0 verify:release passed 446/446, 228 modules, 32 SQL source checks and local QR match. Chromium 4811 checks passed, including the repaired finale masthead. See VISUAL_ACCEPTANCE and sovereign-r09/diagnostics.json. GitHub Actions startup_failure with zero jobs on b089661. Local results do not certify remote CI. Revert this increment to restore the two-mode control. Continue the independent SOV-04 scenarios on the #26 lineage while keeping physical, owner and approval gaps open.

### SOV-05 · ALPHA · Hotel Factory #23 · browser form recovery

Parent 16f5ec9. Read #23, genesis/cycle-001 922e7fc (ancestor), onboarding, private-studio, SiteSpec, acquisition, foundation bridge and migration 007. The separate #26 lineage already owns private profile CLI init/issue/revoke/status and session isolation. Preserve those contracts. The current Studio delegates hotel.onboard, site.get and site.save through authorized server actions. A cold browser POST under no-referrer sent a null Origin and returned 403. Changed only private Studio document responses to same-origin referrers. Exact Origin, Host, CSRF, property checks, no-store, public no-referrer and closed default preserved. No database or permission changes.

Node 24 private-studio tests 3/3. scripts/verify-studio-browser.cjs exercises native browser form submissions with a test-only local TLS server, fixed synthetic session and in-memory foundation contract. Three separate hotel drafts created with the browser at 156.0.8078.79, seven widths, isolated reference reads. No real account or PostgreSQL exercised. Original UI screenshots were taken after the form correction. Next connect structural review and page organization. Revert this increment to restore the previous response policy and known 403.

### SOV-05 · Draft #29 · G01 / G11 / G20
Based on #27 at 16f5ec9. After bf11981, enabled catalogue additions, reordering with edits and structural review through existing SiteSpec v2 and Growth Passport. Scoped collection previews and paired captures in VISUAL_ACCEPTANCE. No live booking, deployment, publication, schema or entitlement change. Node 22.24 release 451 passed. Local Chromium created three isolated fictional projects and reached version 4 on one via add, move and edit, with the others still at version 1. Keyboard navigation, focus, responsive reflow and image decode checked. Browser timings cover only scripted input.

### SOV-05 · Draft #29 · G07 / G12 · private design review
Following 9306872, read-only preview added inside the existing private studio. It uses hotel.get and site.get, rejects a mismatched hotel, checks the requested current version and never posts a trial collection. Twelve directions exercised via HTTP. Chromium exercised navigation, restoration, stale version and an independent write to v5. Public regression at the previous checkpoint passed 4811 checks. Final npm run verify:release on Node 22.24.0 passed 452/452. See VISUAL_ACCEPTANCE. No OMEGA contract or stored schema change. Recovered SOVEREIGN_EXECUTION.md verbatim from #24 at 8618730 as historical baseline.

### SOV-05 G16 · owner report · Draft #29
Reused Growth Passport and R07 ownerActions from the independent Observatory. Private report reads the current authorized SiteSpec, shows structural findings and related pages, states evidence gaps, and separates illustrative labour ranges from business results. Optional rate via same-origin CSRF-protected POST, current version check, no draft write or provider call. Node 22.24 npm run verify:release 453/453. Targeted 31/31, TLS Chromium scripts/verify-studio-browser.cjs succeeded including the print media check. No claim of production persistence or marketing evidence.

### SOV-18–21 · Markarian Technologies source reuse
Owner authorized reuse of first-party PROMPTENCE code. Rechecked main b43e2d2. Pinned offline port in src/promptence and test/promptence with a local Git regeneration script. Source and destination private. Twelve upstream suites adapted to node:test, 68/68 passed. One registry for v2 and the new analytics path. No external calls, worker, migrations or new runtime dependencies.

### SOV-19–20 · HORIZON evidence replay
Following 7b67145. Project the pinned measurement_runs and measurement_observations shape into hotel-level results. Scope, model, provenance, fixed/adaptive sampling and completion are checked before demand analysis. Reused reportEvidence competitor aggregation. Comparative results require distinct ordered runs with an unchanged fixed portfolio and matching per-question coverage. Four targeted Node tests pass using non-linguistic test tokens. No live observation, forecast, query execution or provider-authentication claim.

### SOV-18 / SOV-20 · AURORA and private owner evidence
Added offline approved capture review, hotel discovery ordering, local stdin command and optional precomputed evidence index. Private report uses the authenticated hotel ID on GET and rate POST. Origin checks, no requests to inspected hosts, no database writes. Unprovided discovery files excluded from ZERO checked count. Node 22 release 531/531. Chromium QA exercised the isolated private report at twelve widths and verified two other properties have no capture. Only synthetic HTML was used for this browser check.

### SOV-18–21 · Audit Orchestrator and hotel acquisition economics
Following a0bbb34, ported audit draft preparation, Query Universe, queue diagnostics and paid demand assessment. Separated source matches from mixed search and citation fields. Booking CPA, CAC and ROAS use explicit denominators. The existing OTA scenarios are unchanged. Reviewed adapted tests and maintenance import. Node 22.24 release 545/545, including 77 upstream cases and 15 ATELVIAN integration tests. Chromium private QA passed, including the 16 English draft queries on Juniper Court. Public Chromium run passed 4811 checks. See VISUAL_ACCEPTANCE and PROMPTENCE_INTEGRATION. No live provider or database acceptance.

### #30 checkpoint
Reproduced pinned import at 4f6f3a3 on Node 24.22.3 with no generated differences. CLI seasonal smoke returned 18 draft questions without dispatch. GitHub Actions 50408688669 startup_failure, zero jobs. No hosted CI success claimed. Continue from CURRENT_STATE and NEXT_ACTIONS on feature/sovereign-promptence-core.

### SOV-05 · G01 / G05 · profile bridge
From 9a0c366 after #23, #28 at 16b02f0, registry and SOV-05 review. Reuse #28 private profile validator, plans, CLI, sample, WebP dimension reader and generated fictional QA artwork only. The access reader now accepts a bounded local file reader. Explicit property binding and private studio-review.json tie contact and inventory approvals to exact profile bytes, and media rights to each WebP digest. No public grant, shared schema, billing or upstream writes. Baseline studio Chromium passed on three fixtures. Five targeted Node tests passed covering CLI, scope, file changes, rotation, expiry and revocation. Integration in the native studio follows.

### SOV-05 · G01 / G05 / G20 / G21 · Draft #31
Following bfd708e, added optional authenticated hotel review, private editorial covers and approved details in saved previews. Guard both profile and media with the existing hotel.get and site.get. Revalidate on each request. Preserve unbound drafts, user copy and versions. Native studio and profile tests 10/10. Chromium caught a narrow cover overflow, corrected and rerun on twelve viewport sizes with three fictional properties. Expiry, withdrawal, different contacts and zero external requests during bound profile review checked. No delivery to prospects.

### SOV-05 · G01 / G05 / G09 · localized stay evidence and focal points
After c55fc47, added independent EN and RU approvals for location, policy, breakfast, checkout and each priced service. The saved preview uses only its primary language. No Wi-Fi instructions, guest data, offer terms or AI answers imported. Added responsive focus presets and byte duplicate detection across approved preview files. Node 22.24.0 release passed 554/554, 288 syntax checks, 32 SQL source guards and local QR. Chromium 156.0.8078.79 private flow passed with three fictional properties and 12 viewport sizes. Actions 50410298078 at c55fc47 reported startup_failure and zero jobs.

### SOV-05 · #31 visual evidence
33 matched editor, private review, stay and room captures from 7f5248e indexed in VISUAL_ACCEPTANCE. Actions 50410540197 ended before any jobs started. No hosted test result.

### SOV-05 · G05 · private preparation
Adapted the local #28 preparation path for a pending per-hotel media inventory. Separate private staging, EXIF orientation, metadata removal, decoded duplicate detection, no enlargement, WebP re-decode and quality gates. No automated approval, live profile edits or public writes. Four offline tests passed with Pillow 13.0.0. Chromium public regression at 7f5248e passed 4811 checks.

### SOV-05 · G05 / G20 · reviewed responsive delivery
Following 806c107, added 640 and 1280 WebP candidates to private review and authenticated media delivery. Parent rights, exact primary and derivative bytes, dimensions, lifetime and version checked. Node 22.24.0 release 555/555 with 10 profile tests. The first new browser assertion used the matrix's last landscape width. Corrected it to perform a fresh navigation at 344 CSS pixels. Chromium 156.0.8078.79 then passed the full three-project run and selected lake.640.webp with 57,642 bytes compared with lake.webp at 106,166 bytes. A missing 1280 candidate and the revoked small URL returned 404. The new QA derivative comes from the fictional #28 lake study. No customer media used.

### SOV-05 · G20 · migration 007 and role evidence
At 9042219 public Chromium passed 4811 checks. [Actions 50444627642](https://github.com/margaryanlabs/Atelvian/actions/runs/50444627642) reported startup_failure with zero jobs. Obtained and reviewed the official Docker Hub library/postgres:16 linux/amd64 manifest sha256:93ae0bbaa24901043cb60b584589bc6b899e162bce714b9a78b2d4db5bbce11a, PostgreSQL 16.16. The existing isolated verifier ran all 18 migrations and 14 fixtures in a fresh local cluster. Added 015_genesis_profiles.sql. A second disposable run passed 18 migrations and 15 fixtures. Verified three fictional properties, two owner contexts, distinct request scope, matching DNA and saved versions, foreign access denial and historical isolation. Both containers removed. No shared schema, role or production change. See [full verifier output](sovereign-05/profiles/postgres-16.txt). Actual account sessions, browser-to-PostgreSQL integration, restore and concurrency remain separate.

### SOV-05 · #31 checkpoint
Implementation through 9042219, database fixture and evidence through 79dbf59. Final local release preflight under Node 22.24.0 passed all 555 tests, 288 module syntax checks, 33 SQL source guards and QR reference. Optional Pillow QA 4/4. The 35 visual artifacts are fictional QA. The comparison and handoff distinguish simulated browser sessions from the isolated database fixtures. No merge, deployment or remote provider activation. Continue from the remote head as recorded in CURRENT_STATE and NEXT_ACTIONS.

### SOV-05 · G01 / G03 / G05 · private candidate data
From 295b608, baseline browser exercise passed. Added a separate opt-in proposal store for incomplete properties, contacts, independent EN and RU facts and seven image slots. Reused existing private directory, bounded file and WebP header checks. No permission to grant approval. Parallel saves, stale proof, property scope, image removal and replacement tested. Profile and candidate modules passed 14/14 targeted tests. Browser integration follows.

### SOV-05 · #32 · private form integration
Following 639e093, signed-in project editors with an enabled workspace can add or amend a WebP, compare 16/9 and 4/5 crops, adjust its focal point and save independent facts for review. Existing approved content stays in its original reader. 18 targeted Node tests passed. Local TLS Chromium 156.0.8078.79 passed three fictional hotel flows, twelve layouts, keyboard access, photo substitution and re-focus, RU breakfast proposal, unchanged EN and saved draft, withdrawal and permission checks. The first desktop form clipped long references. Changed to a single form column and reran the browser matrix.

### SOV-05 · G20 · joined browser and database verification
At 46a0672 the public Chromium regression passed 4811 checks. Added optional after-fixture exercise to the existing disposable runner. New QA script uses three distinct least-privilege test logins, the real pg driver over Docker stdio to container loopback, persistent application, vault and encrypted staff cookies, loopback TLS and Chromium. The first driver run needed stream.ref and unref support. The interrupted test container was identified and removed. Repeated successfully under Node 24.22.3 and 22.24.0 with no remaining QA container. 18 migrations and 15 fixtures, two synthetic actors, onboarding, email proposal, photo upload and decode, unchanged saved and approved data, cross-owner rejection and session revocation. Upstream verification of real identities remains untested. See [output](sovereign-05/intake/postgres-studio.txt).

### SOV-05 · G01 / G03 / G05 · review and visual evidence
Added a side-by-side proposal summary with approved sources, pending entries, edit links, focus alignment and a recheck notice after a saved version or profile revision changes. Existing bound proposals stay closed if the approved reader disappears. 32 fictional browser captures in VISUAL_ACCEPTANCE include desktop, laptop, tablet, mobile and Fold simulations. Node 22.24.0 release 562/562, 292 modules, 33 SQL source checks, QR matched. Offline photo preparation 4/4. The private Chromium matrix and joined PostgreSQL exercise were repeated after the summary change. [Actions 50447136085](https://github.com/margaryanlabs/Atelvian/actions/runs/50447136085) on 9768bda concluded startup_failure with zero jobs.

### #32 checkpoint
Implementation through c47f562. Public Chromium regression 4811 checks, zero failures. GitHub [Actions 50447410909](https://github.com/margaryanlabs/Atelvian/actions/runs/50447410909) reported startup_failure before any job started. All evidence is local. Handoff in CURRENT_STATE, TASK_REGISTRY, NEXT_ACTIONS and GENESIS_PROFILES. No active test container, new production service, real hotel data, external send, merge or deployment.

### SOV-05 · structured inventory and service proposals
Resumed at 520d54f. Baseline three-property Chromium exercise passed. Added positional room categories and localized services to the existing scoped intake with the #28 integer price and capacity bounds. Hotel DNA supplies the currency and target room count. Partial work is allowed. Duplicates, missing positions, mismatched totals and service translations require correction before handoff. First inventory and intake tests 10/10. The approved reader, roles and published behavior are unchanged.

### SOV-05 · #33 · workspace and review request
After aff551a the private operator editor supports a room split, counts and reference rates, service prices and locale-specific descriptions. The request stores an explicit revision on the pending manifest only. Changes withdraw it and operators can also withdraw without losing entries. Eleven targeted tests and the three-property TLS browser matrix passed. Chromium exercised an initial 16/18 mismatch, reconciliation to 18/18, a bilingual menu price correction and a six-entry review request followed by withdrawal. No approved data changed.

### SOV-05 · G03 / G05 / G09 / G20 · inactive review package
Following 882a624, added the offline prepare and verify commands in scripts/factory-candidate.mjs. The package holds the submitted changes only, with no access grant, template or live activation. Full WebP decode, independent per-entry source references, photo rights references, review expiry and the still-current request are checked. The Node 22.24 release passed 570/570, 296 syntax and 33 SQL source checks plus QR. Offline media tests 4/4. The [PostgreSQL run](sovereign-05/inventory/postgres-studio.txt) passed 18 migrations, 15 fixtures and the additional TLS Chromium flow with two synthetic actors. It exercised a room rate and service edit, missing photo rights, completed synthetic review and withdrawal. No production connection or real owner approval.

### SOV-05 · #33 · assemble a private profile draft

After 3f96c26 the offline assemble command rechecks the current submission, evidence and image bytes before writing a separate profile-draft.json once. The active profile remains untouched and every approval starts false. Added a jump to the form for long inventories, a 40-category case and a clearer locale label in review. Verified with Node 22.24.0 (571/571, 296 modules, 33 SQL checks and QR), Pillow (4/4), the three-property Chromium matrix, 4811 public Chromium checks and the [joined PostgreSQL exercise](sovereign-05/inventory/postgres-studio.txt) including assembly and withdrawal. [Actions 50451018501](https://github.com/margaryanlabs/Atelvian/actions/runs/50451018501) on 3f96c26 returned startup_failure with zero jobs. Review evidence is a manual attestation, with the saved version supplied by the trusted operator.

### SOV-05 · #33 · verify exported draft

3069e3a saved the private draft. Added a separate verify-draft action to check that exported file against the current reconstructed projection. The regression covers a missing file, a changed price, an exact match and a withdrawn request. Repeated Node 22.24.0 release 572/572 and the [PostgreSQL and Chromium exercise](sovereign-05/inventory/postgres-studio.txt) with assembly, verification and revocation. [Actions 50451364854](https://github.com/margaryanlabs/Atelvian/actions/runs/50451364854) on 3069e3a stopped before any job started.

### #33 checkpoint

Implementation through 725c22e. [Visual comparison](VISUAL_ACCEPTANCE.md#genesis-inventory-review) includes 32 checked links and the locale label correction. Public Chromium passed 4811 checks on the final UI. [Actions 50451497115](https://github.com/margaryanlabs/Atelvian/actions/runs/50451497115) returned startup_failure with zero jobs. Updated the master plan, workstreams, registry, current state, rollback and remaining gates. No production or client data, external delivery, merge or deployment.

### SOV-05 · private adoption from 1883658

Extracted the deterministic projection and review checks from the offline CLI to share with private studio decisions. Intake can record a server-supplied editor, submitter and explicitly withdrawn revisions. Legacy offline proposals remain readable. Node 22.24.0 candidate, intake and inventory suites passed 16/16. No active profile changes.

### SOV-05 · Draft #34 · private versions

After 0c29b03 added a separate property-scoped adoption service. The current property and site come from a trusted authorization callback. Selection binds exact offline bytes, reviewer identity and the current authorized profile. Decisions use the intake lock and append a linked record. Rollback checks archived bytes and original review lifetime. Node 22.24.0 test/factory-adoption.test.mjs passed 4/4 including competing saves, cross-property rejection, invalidation and recovery after restart. Studio integration follows.

### SOV-05 · #34 · reviewer workspace

Following 1971be8 connected the private version reader to the existing staff vault, project list, hotel and site reads. Separate reviewer assignment is required in addition to project membership. The PostgreSQL 16.16 verification passed 18 migrations, 15 fixtures and the TLS browser workflow with a synthetic owner, a manager and an outside account. Chromium selected revisions 5 and 7, restored 5 and cleared the selection. Stale POST, foreign origin, invalid CSRF, injected actor, outside account and revoked session checks passed. The saved site and original approved profile stayed unchanged. Local release passed 576/576, 300 modules, 33 SQL guards and QR. Offline media 4/4. Existing three-project browser matrix passed.

### SOV-05 · #34 · compare before rollback

Retained 1e103bb with the owner amendments to SOV-02 and SOV-12. Added inline differences between private versions before acceptance or rollback. The browser verified a nightly rate change from GEL 610 to 640 and the reverse when restoring. The mixed composition keeps existing intake available for properties outside adoption. Media reads check the requested version only. Staff and project checks now precede the intake lock. Local release 576/576 and public Chromium 4811 checks passed. Repeated isolated PostgreSQL with three synthetic identities and 12 viewport fixtures at each decision state. [Actions 50452953379](https://github.com/margaryanlabs/Atelvian/actions/runs/50452953379) on 55c2168 failed at startup with zero jobs.

### SOV-05 · G22 · recovery and withdrawals

After 3ac19b5 added explicit withdrawal markers, rejected missing or older intake against the decision journal, and checked removal of reviewer assignments and journal gaps. Node 22.24.0 passed 578/578 with 300 syntax checks, 33 SQL guards and local QR match. [Isolated PostgreSQL 16.16 and TLS Chromium](sovereign-05/adoption/postgres-studio.txt) passed again with three synthetic identities. No migration, production session or external identity provider. [Actions 50477674619](https://github.com/margaryanlabs/Atelvian/actions/runs/50477674619) recorded startup_failure with zero jobs. See [recovery boundaries](GENESIS_PROFILES.md#storage-and-recovery).

### #34 checkpoint

Implementation through a47709d. Saved [35 captures](VISUAL_ACCEPTANCE.md#genesis-private-adoption) with before and after comparisons at seven dimensions. Confirmed all image links. Public Chromium 4811 checks, trusted studio fixture matrix and [persistent PostgreSQL run](sovereign-05/adoption/postgres-studio.txt) were local. [Actions 50477843066](https://github.com/margaryanlabs/Atelvian/actions/runs/50477843066) on a47709d concluded startup_failure with zero jobs. No changes to external repositories, real hotel data, live grants or production. No deployment or PR merge.

### SOV-05 · G01 / G03 / G05 / G09 · private content

Continued from 763521e. Existing #28 brand.story and room descriptions now have separate, pending grants per language. Added structured amenity proposals, shared usage terms, scoped room description and photo slots, and a logo slot. The draft projection omits the content extension when empty to preserve previous evidence. Existing 39 Factory tests passed before adding the new cases. No change to active guest content.

### SOV-05 · #35 · private authoring and restore

After a7be974 the studio accepts English and Russian hotel stories, amenity names and conditions, category descriptions, WebP room images and a full logo. Verified all 43 Factory tests then added two cases for escaping and discarded room slots. The 11 inventory tests passed. The first PostgreSQL browser run stopped on a closed category chooser. The new check opens the chooser by keyboard before selecting the image. A repeated [PostgreSQL 16.16 run](sovereign-05/content/postgres-studio.txt) passed 18 migrations, 15 fixtures and the joined studio workflow including revision 15 with 12 changes and rollback to 5. The earlier three-property studio run and media tests 4/4 passed. [Actions 50478294062](https://github.com/margaryanlabs/Atelvian/actions/runs/50478294062) on a7be974 reported startup_failure with zero jobs. No live grant or public content changed.

### SOV-05 · #35 · working profile composition

Following 37fd85e grouped each reviewed room photograph with its category, rate and localized descriptions and moved the uncropped logo to the hotel identity. Preserved compact inventory for legacy versions. Local Node 22.24.0 release passed 584/584, 301 modules, 33 SQL guards and QR. Repeated [PostgreSQL and Chromium](sovereign-05/content/postgres-studio.txt) with placement assertions and the full rollback flow. Public Chromium 4811 checks passed before the final scope-specific private layout change. [Actions 50478701738](https://github.com/margaryanlabs/Atelvian/actions/runs/50478701738) reported startup_failure with zero jobs. Verified 344 and 720 CSS pixel room compositions using the same fictional profile.

### #35 checkpoint

Implementation through d3069be. Repeated the three-hotel studio exercise after the layout change. [Visual evidence](VISUAL_ACCEPTANCE.md#genesis-hotel-content) contains 49 checked links including the earlier layout and the revised room grouping. No physical device or WebKit acceptance. [Actions 50478856949](https://github.com/margaryanlabs/Atelvian/actions/runs/50478856949) reported startup_failure with zero jobs. Updated the master plan, active workstreams, registry, setup, compatibility and G11 continuation. No changes to SOMI INN, PROMPTENCE, live profiles, production or paid services.

### SOV-05 · G11 · section model from 2e13996

Confirmed that the existing JSONB bridge stores a complete spec and checks the property, owner or manager role and expected version. Added an optional section list per page without changing the empty SiteSpec v2 shape. The model validates types, IDs, visibility, profile compatibility, lengths, internal targets and operation boundaries. Visible authored text participates in structural checks. Node 22.24.0 passed 20/20 tests across sections, private studio, Factory review and foundation including round trips across the twelve collections. No SQL migration or change to the publisher.

### SOV-05 · #36 · G11 private section editor

Following bc41b2f, the project editor can create, preview, edit, reorder, hide, restore and remove typed sections. Profile references resolve again on each request. An explicit placement replaces the matching automatic detail block, including when hidden. Site writes stay on the established versioned bridge. No migrations or runtime dependencies. The first isolated PostgreSQL/Chromium pass exercised ten saves and rights withdrawal. Visual review caught split sequence numbers on the narrowest screen and a missing diagonal arrow glyph. Switched to an unbroken ordinal and the existing CSS arrow. Focused Node suite 56/56, Python media 4/4. [Hosted run on bc41b2f](https://github.com/margaryanlabs/Atelvian/actions/runs/50482378963) returned startup_failure with zero jobs.

### SOV-05 · #36 · section acceptance evidence

After da55718, updated the old studio test to select the preview by its accessible name because the editor now has two links. Added three-property previews for contact, services and geography and a test combining all 11 section types with temporary collection navigation. Final Node 22.24.0 release 593/593. Three synthetic hotel flows passed. Isolated PostgreSQL, 18 migrations and 15 fixtures passed with five section states across 12 Chromium viewport sizes. [37 images and verification log](VISUAL_ACCEPTANCE.md#genesis-section-builder) include the first narrow-screen issues and the corrected compositions.

The first public browser run reported six empty I07 Signature panel selections at 1024 px. The unchanged full suite then passed 4811/4811. A separate diagnostic repeated the landing and pricing routes five times at 1024 px with 591 passing checks. Cause unconfirmed. Keep this observation for regression review. [Actions on da55718](https://github.com/margaryanlabs/Atelvian/actions/runs/50483115193) failed to start with no jobs. No merge, deployment, production data or external integration.

### #36 checkpoint

Implementation and evidence through eca88be. Verified all 38 linked section artifacts. [Hosted run](https://github.com/margaryanlabs/Atelvian/actions/runs/50483435554) returned startup_failure and no jobs. G12 handoff in NEXT_ACTIONS. Preserve original pages, approved source boundaries and the [downgrade precautions](GENESIS_PROFILES.md#section-storage-and-rollback). No release or Factory-wide signoff.

### SOV-05 · G12 website projection from 9a5696e

Reviewed the G11 proof, the public fictional hotel renderer, native profile overlay, collection recipes and current handoff. Website composition reuses SiteSpec and current profile grants. A separate optional operator review covers authored page copy for one version. Hidden sections, unavailable sources and links to excluded pages stay out of the reading view. No publication path or new database permission. Focused Node 22 run on acquisition, Factory, section and private studio tests passed 65/65.

### #37 · G12 private website interface

Following 4c5c4ac, added a private server-rendered hotel document linked from both the editor and the versioned proof. The reader supports the 11 G11 types, current private rooms and authorized copy, four sets of interface labels, collection-specific layout, image-free fallback, keyboard navigation and no external resources. Gallery checks reserve the detail image for the later feature. The unchanged profile and studio workflows plus website checks passed on three fictional hotels in Chromium 156.0.8078.79. All 12 collection choices ran at four widths and 200% root text on a 320 px viewport. Focused Node suite 68/68, Python media 4/4. [Hosted run](https://github.com/margaryanlabs/Atelvian/actions/runs/50499076734) on 4c5c4ac failed to start with zero jobs.

### #37 · G12 website evidence

Visual review after 83aa128 found that the alternate cover repeated the same lake view in the Heritage gallery. Reserved the alternate for responsive use and paired the main shot with the leading feature instead. Saved 38 images and the [joined verification log](VISUAL_ACCEPTANCE.md#genesis-private-hotel-website). The initial browser harness counted hidden disclosure links and sometimes decoded images during responsive source selection. It now checks visible targets and waits for layout before decoding every image. The final TLS run passed five website states at twelve widths with 18 migrations and 15 SQL fixtures. The unchanged G11 data, reviewed navigation, withdrawal and unrelated identity checks passed. Node 22 release 599/599, Python media 4/4 and public Chromium 4811/4811. [Actions on 83aa128](https://github.com/margaryanlabs/Atelvian/actions/runs/50499768010) returned startup_failure with zero jobs.

### #37 checkpoint

[38 images and TLS run](VISUAL_ACCEPTANCE.md#genesis-private-hotel-website). Local release 599/599, media 4/4, public Chromium 4811/4811, 12 collections, three synthetic hotels and isolated PostgreSQL. [Hosted run](https://github.com/margaryanlabs/Atelvian/actions/runs/50517840351) returned startup_failure with no jobs. The handoff keeps the section-aware G11 writer and separate profile decisions. No deployment or merge.

### SOV-05 · G13 from 79ab0dc

Audited the synthetic guest replay, native intent router, property profile overlay, knowledge service, staff pairing, persistent guest dispatcher and authenticated /stay. Reused the native router and approved profile projections for read-only questions. Never use a staff cookie to read a guest stay or submit requests. Guest guide, entry, experience and Unity checks passed 11/11 locally.

### SOV-05 · G13 private guest guide · Draft #38

Mounted the authenticated guide on 37fc005. Shared G12 collection tokens, hotel labels, profile media and guest icons. Verified the first render with 603 Node tests, four media checks, 4,811 public checks, three synthetic studios and a disposable PostgreSQL run including twelve browser sizes. Inspection on the narrow Russian services and question screens prompted a clearer search action, inset service focus ring and content-sized localized tabs. No real stays, provider calls or database changes.

### G13 · keyboard and visual acceptance after bbfca9b

The inset outline reached the disclosure marker. Restored the outside ring and added space before the service description. Confirmed the revised 344 px frame. Saved [42 images and TLS evidence](VISUAL_ACCEPTANCE.md#genesis-private-guest-guide). Rechecked Node 603/603 and three synthetic hotels at enlarged text, then disposable PostgreSQL with 18 migrations and 15 fixtures including G11–13 and withdrawal. No write to SiteSpec. The [hosted workflow](https://github.com/margaryanlabs/Atelvian/actions/runs/50518742208) stopped at startup without jobs.

### SOV-05 · Draft #38 handoff from 5888616

[42 images and TLS run](VISUAL_ACCEPTANCE.md#genesis-private-guest-guide). Local Node 603/603, media 4/4, public Chromium 4811/4811, three synthetic hotels, four locales and disposable PostgreSQL. [Hosted run](https://github.com/margaryanlabs/Atelvian/actions/runs/50519011610) stopped at startup with zero jobs. Verified 43 evidence paths. Audited the G14 entry points. The existing studio report uses private-growth-report. The public owner-experience creates an independent reference scenario. The persistent bridge_projects in migration 014 lists owner and manager projects, and unity_properties in 015 includes additional staff roles. Neither listing proves exclusive ownership. Preserve the current scope and obtain authoritative role checks for any restricted data. No merge, deployment or real property change.

### SOV-05 · G14 from eac3e28

Audited /report, Owner Command, the public scenario, UNITY, CONTINUUM, SYNAPSE and existing grants. Added a restricted operational snapshot. The same SQL statement checks the owner role and reads room readiness, service aggregates and at most 500 latest reservations. No grant or schema change. Reused the confirmed booking and payment formula. Local targeted tests passed 16/16. The isolated PostgreSQL exercise accepted the owner and denied both an assigned project manager and an unrelated actor, including a forged input role.

### G14 · Owner workspace on 9c65b09

Mounted the read-only overview, filterable ledger and digital property review in the private studio. Shared the owner table, currency formatter and G12 theme. The initial TLS run passed at twelve Chromium sizes with five states. Three isolated synthetic properties passed at 200% root text on the narrow view. G11–G13 and the persistent studio exercise remained green. [First hosted run](https://github.com/margaryanlabs/Atelvian/actions/runs/50519944198) ended before any jobs ran. Visual follow-up for the unpopulated ledger remains open.

### G14 · Visual review on 48573a5

Replaced the empty money columns with a setup link and an explanation. Kept genuine zero amounts and financial scope visible. Confirmed stale version denial, withdrawal of the approved cover and unchanged SiteSpec. [Comparison and database evidence](VISUAL_ACCEPTANCE.md#genesis-private-owner-overview) includes seven widths with 42 images. Node 22 release 608/608, media 4/4, public Chromium 4,811/4,811. Three studio projects, five states across 12 Chromium sizes, disposable database 18 migrations and 15 fixtures. [Hosted CI](https://github.com/margaryanlabs/Atelvian/actions/runs/50520366634) could not start any jobs. Real identities and physical devices remain open.

### SOV-05 · Draft #39 handoff from 9d85249

[42 images and TLS run](VISUAL_ACCEPTANCE.md#genesis-private-owner-overview). Node 22 release 608/608, media 4/4, public Chromium 4811/4811, three fictional studio projects and disposable PostgreSQL. [Hosted CI](https://github.com/margaryanlabs/Atelvian/actions/runs/50520558296) returned startup_failure with zero jobs. All 43 evidence paths checked. The existing UNITY workspace uses a property queue for management and assigned tasks for workers. Retain that separation for G15. No merge, deployment, third-party integration, paid service or real guest data.

### SOV-05 · G15 from a74c873

Reused UNITY property and assigned task scopes, FLOW transitions and the existing service progression. Added bounded service and queue selections plus an allowlisted preview without task, worker or stay identifiers. Targeted model and UNITY checks passed 5/5. Captured the existing team route on the parent implementation with three synthetic guest requests. The browser's native assign form returned 403 in the TLS harness. Verify the same-origin form policy and retain origin, CSRF and database checks.

### G15 · UNITY browser integration on 797320e

Mounted Staff preview from the authenticated editor and the new service queue at the original team route. Kept database functions, role policies and task transitions unchanged. Scoped Referrer-Policy to same-origin on UNITY to allow native same-site forms to supply the exact Origin required by the server. Tested a separate stay cookie, guest requests, manager assignment, worker acceptance, DND denial, completion, guest refresh and rating through TLS. Wrong department, stale version, missing CSRF authorization and foreign origin denied. Three synthetic hotel previews reflowed at 200% text. [Hosted run](https://github.com/margaryanlabs/Atelvian/actions/runs/50561566509) ended at startup before any jobs.

### G15 · Visual and workflow review after e7c6915

Moved the member warning above assignments, showed eligible department counts in the preview and removed duplicate step labels. The first narrow history frame split a word. Verified the revised 320 px layout and all four status labels at normal and double text size. Added a wrapping regression check. A new persistent application instance read the completed task after guest feedback. The database and connection pools remained running. Tested manager, housekeeping, maintenance, owner, unrelated staff identity and a separate guest stay. [43 images and two logs](VISUAL_ACCEPTANCE.md#genesis-staff-workspace). Local release 613/613, media 4/4, public Chromium 4811/4811, three studio hotels, disposable database 18 migrations and 15 fixtures. [Hosted workflow](https://github.com/margaryanlabs/Atelvian/actions/runs/50561924091) could not start.

### SOV-05 · Draft #40 handoff from 14928ba

[43 screenshots and TLS logs](VISUAL_ACCEPTANCE.md#genesis-staff-workspace). Node 22 release 613/613, media 4/4, public Chromium 4811/4811, three studio projects and isolated PostgreSQL. [Hosted CI](https://github.com/margaryanlabs/Atelvian/actions/runs/50562260865) returned startup_failure with zero jobs. All 45 evidence paths verified. G16 next. Extend the existing private growth report, Growth Passport, ownerActions and offline PROMPTENCE port. Check the #29–30 implementation and PROMPTENCE_INTEGRATION before adding missing hotel-specific observations or action history. Preserve source provenance, authorization and unavailable metrics. Keep G17 economics and SOV-13 runtime acceptance distinct. No merge, production deployment, external identity issuance, provider calls or new paid service.

### SOV-05 · G16 · offline monitoring from 89bf162

Verified the read-only PROMPTENCE HEAD b43e2d2af51432fe292b61c6e83da898996b6169 against the #30 pin. Ported demandInterventions and rootCauseIntelligence with ten upstream tests. Added matched longitudinal and separate cross-API comparisons, replay protection, intent reviews and seven-day expiry for new hypotheses. Local Node 22 hotel and upstream tests 104/104. No raw provider text retained, live integrations or external calls.

### SOV-05 · G16 · private Growth Observatory after cb8e63c

Shared action list and cost report, five collection-aware views, manager and owner access, saved draft comparisons through the existing RLS role. Initial disposable PostgreSQL pass across 12 sizes and 12 saved versions. Three hotels with normal and doubled text. Initial Node release 625/625 followed by two additional passing scoped tests. Narrow navigation and repetitive unchanged history rows identified for refinement. No permissions or schema changes.

### SOV-05 · G16 · review after 382d88a

Refined compact navigation, grouped unchanged findings and measured disappearance and recurrence in the latest 12 of 14 disposable drafts. Reused buildShareOfDemandSummary alongside buildAnswerPresenceSummary and exposed question-level uncertainty with no original text. Retained nullable legacy previous. Node 22 release 628/628 including 87 original PROMPTENCE tests, media 4/4, public Chromium 4811/4811 and three studio hotels. Isolated PostgreSQL completed 18 migrations and 15 fixtures. [43 images and two logs](VISUAL_ACCEPTANCE.md#genesis-growth-observatory). [Hosted run](https://github.com/margaryanlabs/Atelvian/actions/runs/50566394886) failed at startup with zero jobs. No live measurement, deployment, merge or PROMPTENCE write.

### SOV-05 · Draft #41 handoff from c98eb42

* G16 [Growth Observatory](GENESIS_PROFILES.md#g16-growth-observatory) at cb8e63c, 382d88a and c98eb42. Five private studio views, RLS-backed draft changes and matched offline monitoring. The [PROMPTENCE port](PROMPTENCE_INTEGRATION.md) reuses two more pure modules and ten original tests from b43e2d2. No provider calls, verified customer data, public release or new database grants.
* [43 images and two logs](VISUAL_ACCEPTANCE.md#genesis-growth-observatory). Node 22 release 628/628 including 87 ported tests, media 4/4, public Chromium 4811/4811, three studio projects and isolated PostgreSQL. [Hosted run](https://github.com/margaryanlabs/Atelvian/actions/runs/50566669529) on c98eb42 returned startup_failure with zero jobs.
* Verified all 52 evidence links including the seven previous report screenshots. Branch feature/sovereign-factory-growth on #40 at 89bf162. No merge or deployment.
* G17 Revenue next. Reuse revenue.mjs, distribution.mjs, hotel-acquisition-economics.mjs, owner snapshot and existing scenario formulas. Check which fields the persistent ledger actually supplies. Preserve unknown channels, attribution, dates, currency, guest privacy and owner-only authorization. Separate booking value, receipts, recognized revenue and estimates. Keep G18 scenarios, G19–24, SOV-13 and operator acceptance open.

### SOV-05 · G17 · acquisition from 60d85c3

Verified the PROMPTENCE HEAD and schema against the existing b43e2d2 pin. Reused aggregatePaidAiPerformance and four upstream tests. Added bounded, disjoint paid snapshots with a trusted demand-cluster binding. Kept G16 current period, missing values and spend authorization unchanged. Hotel and upstream Node 22 suites 114/114. No source writes, SDKs or external traffic from the adapter.

### SOV-05 · G17 · owner revenue review after de12169

Reused the owner predicate in a dedicated RLS statement. Grouped reservations before returning aggregates, avoiding the 500-row owner preview limit. Shared confirmedAmounts, channel attribution, owner money formatting, service order totals and the L07/L16 direct contribution formulas. Added English owner views, date filters and CSRF-protected, non-persistent cost estimates. Initial release 639/639. G17 disposable PostgreSQL browser pass at 12 sizes including empty, filtered, manager denial and unchanged ledger. First inspection found duplicated single-day dates and an oversized focus outline on the estimate.

### SOV-05 · G17 · calendar review after b0e2980

Corrected the duplicated single-day date, booking labels and focus outline. The full-month case showed GEL 12.75 after setup and GEL 263.00 for twelve identical months on explicit test inputs. The 501 additional disposable requests left confirmed totals intact. Rechecked role denial, stale values and doubled text. Node 22 release 642/642, media 4/4, public Chromium 4811/4811, isolated PostgreSQL and three studio projects. [57 images and two logs](VISUAL_ACCEPTANCE.md#genesis-revenue-intelligence). [Hosted run](https://github.com/margaryanlabs/Atelvian/actions/runs/50569576161) failed to start with zero jobs.

### SOV-05 · Draft #42 handoff from e87113d

* G17 [Revenue Intelligence](GENESIS_PROFILES.md#g17-revenue-intelligence) at de12169, b0e2980 and e87113d. Private owner reports use complete scoped arrival groups, channel mix, separate service totals and explicit direct costs. The [PROMPTENCE adapter](PROMPTENCE_INTEGRATION.md#g17--paid-performance-in-42) adds aggregatePaidAiPerformance and four upstream cases at b43e2d2. No provider spending, accounting recognition, new permissions or production writes.
* [57 screenshots and two logs](VISUAL_ACCEPTANCE.md#genesis-revenue-intelligence). Node 22 release 642/642 including 91 ported tests, media 4/4, public Chromium 4811/4811, three studio hotels and isolated PostgreSQL including 501 extra requests. [Hosted CI](https://github.com/margaryanlabs/Atelvian/actions/runs/50569845836) on e87113d returned startup_failure with zero jobs.
* All 59 evidence paths verified. Branch feature/sovereign-factory-revenue on #41 at 60d85c3. No merge, provider connection or deployment.
* G18 Scenario Simulator next. Reuse directContribution, economicsSensitivity, scenarioComparison, G17 owner totals and the paid evidence boundary. Preserve L07 and L16 formula parity. Apply conservative, base and optimistic labels according to the margin direction. Keep missing costs, currency, dates and uncertainty explicit. Separate estimates from receipts and verified outcomes. Preserve G19–24 and SOV-13.

### SOV-05 · G18 · shared economics from 7450feb

Extracted the existing L16 shift points and 30-day convention. Private scenarios use the G17 contribution estimate and the same owner inputs. Custom shift bounds, reverse margins, duplicate labels, no volume and the inclusive setup threshold are covered. Confirmed PROMPTENCE HEAD b43e2d2. Its planBaselineBudgetForecast estimates model requests and web-search spend, outside the hotel distribution calculation. Keep the G17 paid evidence boundary unchanged. 37/37 targeted Node tests. Owner UI integration follows.

### SOV-05 · G18 · private scenario comparison in #43

From 414662b, integrated the owner comparison with G17, including transfer, custom shifts, costs, plan mode, reset, scope checks and keyboard disclosures. The first Chromium comparison exposed an asymmetric one-cent difference relative to the displayed base. Differences now use displayed amounts. Added a regression for a floating residual at monthly break-even that could produce an incorrect payback date. The formula and pricing remain unchanged. Targeted revenue and scenario tests 14/14, Node 22 release 649/649. Final browser pass and evidence follow.

### SOV-05 · G18 · comparison evidence

Rechecked 4093e06 and corrected the wrap inside a date at 344 px. The Chromium harness verifies each date occupies one line at that width. Compared G17 and G18 with identical monthly inputs. Captured [35 final screens, one intermediate and two logs](VISUAL_ACCEPTANCE.md#genesis-scenario-simulator). Release 649/649 on Node 22.24.0, Python 4/4, public Chromium 4811/4811, private Chromium on three studio projects, isolated PostgreSQL 18 migrations and 15 fixtures. No physical Fold, WebKit or operator sign-off. [Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50589324832) returned startup_failure with zero jobs on 4093e06.

### SOV-05 · G18 · handoff on feature/sovereign-factory-scenarios

* G18 [Scenario Simulator](GENESIS_PROFILES.md#g18-scenario-simulator) at 414662b, 4093e06 and c1cab2a. Private comparison from G17 costs or a separate 30-day hotel plan. Defaults follow L16. Includes owner-set bounds, inverse margins, coincident shifts, setup-inclusive recovery threshold and monthly payback. No saved scenario, attribution joins, new provider calls, permissions, schema or pricing changes.
* [36 images and two logs](VISUAL_ACCEPTANCE.md#genesis-scenario-simulator). Node 22 release 649/649, media 4/4, public Chromium 4811/4811, three studio projects, twelve viewport sizes and isolated PostgreSQL with 18 migrations and 15 fixtures. [Hosted CI](https://github.com/margaryanlabs/Atelvian/actions/runs/50589583577) on c1cab2a returned startup_failure with zero jobs. Physical devices, WebKit and independent operator acceptance remain open.
* Checked all evidence paths. Draft #43 on #42 at 7450feb. No merge, deployment or external delivery.
* G19 Proposal next. Review private-collection/hotels.mjs offer validation, public-offers.mjs, commercial-guidance.mjs and the G14 owner access boundary. Keep approved hotel terms separate from proposed public USD pricing, G18 assumptions and entitlements. Preserve profile grants, expiry and withdrawal. No automatic sending, publication, payment or activation. Preserve G20–24 and SOV-13.

### SOV-05 · G19 · commercial boundary from 3c3b8da

Reused private collection validation, publicPlans, offerPair and commercialComparison. Added a separate pending owner disclosure bound to one property, exact profile, current issuance and language. Missing explicit prices, missing approvals, expired access and mismatched revisions suppress the offer. Existing profile inspection and adoption hashes stay unchanged. Targeted Node 22 profile, owner and proposal tests 22/22 including 80 public comparison cases. Owner interface and browser evidence follow.

### SOV-05 · G19 · proposal and catalog in #44

After bc8ae09, added the owner-only EN/RU document, five periods, public plan comparison, private site and G18 links, print layout and browser exercises. Node 22 release 657/657, public Chromium 4811/4811, Python media 4/4. Three synthetic hotels rendered the two new views at 320 px and doubled text. Fixed the first isolated browser assertion to recognize the existing noindex, nofollow response. Hosted [Actions on bc8ae09](https://github.com/margaryanlabs/Atelvian/actions/runs/50593353043) returned startup_failure without jobs. Disposable browser evidence follows.

### SOV-05 · G19 · keyboard and visual review

After 90a68c7, moved fragment focus from the full panel to the comparison caption or the recalculated estimate. Rebalanced the location at narrow widths. The owner browser sequence asserts focus and tests both approval languages, hidden pending prices, manager and cross-property denial, plan changes, print media and withdrawal. Preserved 35 final images and two intermediate captures in [visual acceptance](VISUAL_ACCEPTANCE.md#genesis-private-hotel-proposal). Release 657/657, public Chromium 4811/4811, media 4/4, three studio hotels. [Hosted CI](https://github.com/margaryanlabs/Atelvian/actions/runs/50593753664) on 90a68c7 returned startup_failure before any job.

### SOV-05 · G19 handoff from #44

* G19 [Private hotel proposal](GENESIS_PROFILES.md#g19-private-hotel-proposal) at bc8ae09, 90a68c7 and f33e421. EN/RU owner terms use explicit offer prices and a separate, issuance-bound per-language permission. Public USD comparison, operating currency, G18 inputs and entitlements remain independent. No acceptance, outreach, payment, provider call or activation.
* [37 screenshots and two logs](VISUAL_ACCEPTANCE.md#genesis-private-hotel-proposal). Node 22 release 657/657, Python 4/4, public Chromium 4811/4811, three studio hotels and twelve viewport sizes. Disposable PostgreSQL 18 migrations and 15 fixtures. [GitHub Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50593979383) on f33e421 returned startup_failure with zero jobs. Hardware and operator acceptance remain open.
* Verified 40 evidence links, including the G14 reference. Branch feature/sovereign-factory-proposal on #43 at 3c3b8da. No merge or deployment.
* G20 QA next. Reuse inspectSite, the studio structural review, G12 page approvals, profile permissions, G14 access checks and the existing Chromium and disposable PostgreSQL harnesses. Consolidate per-hotel checks with actionable links. Separate automated checks from visual approval, rights, timed operator review and recipient eligibility. Retain the under-15-minute prepared-assets target and four device classes, G21–24 and SOV-13. Do not publish or activate.

### SOV-05 · G20 · quality checks from 6236ab3

Reused inspectSite, Growth Passport, G12 composition and G13 guide facts. Grouped one finding per cause and page, distinguishing hidden placements from unavailable material and links omitted in reviewed mode. Added a separate optional operator record bound to the effective profile, hotel and exact saved draft. No publication or activation authority. Targeted Node 22 quality, profile, review and website tests 31/31. The first complete-copy fixture used an older draft and correctly withheld the review. Corrected the fixture to read the matching version. Studio integration and browser evidence follow.

### SOV-05 · G20 · private studio · Draft #45

Integrated 33ea8a9 with the structural review and G14 owner overview. Four views cover priority and repair links, G12 page composition, G13 language coverage and independent observations. The first disposable PostgreSQL pass checked 18 migrations, 15 fixtures, roles, withdrawal and 12 viewport sizes. After inspecting the first screenshots, separated the two studio links and added a spacing assertion. Rejected malformed observation rows even beside a valid pass. Node 22 release checks after the fixes passed 667/667. No dependency or schema changes.

### SOV-05 · G20 · evidence and handoff

* G20 [Hotel quality review](GENESIS_PROFILES.md#g20-hotel-quality-review) at 33ea8a9, 65b0b87 and ee6b128. Open Review draft → Quality review or use the owner overview. Read-only studio findings, approved sources, language coverage and a separately scoped operator record. Withdrawing a source or changing the version invalidates the associated observations. No permission, deployment or activation changes.
* [50 screenshots and two logs](VISUAL_ACCEPTANCE.md#genesis-hotel-quality-review). Local Node 22 release 667/667, Python media 4/4, public Chromium 4811/4811. Three studio hotels, 12 viewport sizes in the disposable PostgreSQL suite, 18 migrations and 15 fixtures. [GitHub Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50597298230) on ee6b128 returned startup_failure with zero jobs. Independent visual and hardware acceptance, WebKit and a real prepared-assets session under 15 minutes remain open.
* Verified all 52 evidence links and decoded the image headers. Retained the G19 baseline from 6236ab3, first G20 spacing issue and corrected studio entry. The protected record test used synthetic observations including a deliberate miss at 900 seconds. The GitHub workflow also stopped before any job on [65b0b87](https://github.com/margaryanlabs/Atelvian/actions/runs/50597200567). The cause remains unknown. No merge, deployment or external service changes.
* G21 Publishing next. Inspect the owner-only simulatePublish in foundation.mjs, Growth Passport readiness, G12 reviewed composition, G20 findings and the #28 invitation lifecycle. Keep local simulation separate from release authority. Scope a private release candidate to the exact hotel and version. Require independent owner, domain, content, rights and booking evidence. Verify expiry, revocation, stale versions and tenant isolation. Keep public release, real delivery and deployment disabled. Retain G22 recovery, G23 activation, G24 optional AI and SOV-13.

### SOV-05 · G21 · release checks from 233293b

Reused G12 reviewed composition, G20 scope and manual observations, the #28 invitation and existing private file protections. Six independent attestations bind a prospective host to an exact candidate. Owner decisions are serialized and rechecked before atomic local journal writes. Revoke remains available after access expiry. Node 22 targeted publishing, quality, profiles and website checks passed 33/33. No live hosting, domain, payment or entitlement changes. Studio integration follows.

### SOV-05 · G21 · owner publishing workspace · Draft #46

Integrated 223763c into the opt-in identity runtime. The owner overview and G20 link to Overview, Checks and History. Staging and revocation use the existing session, same-origin and CSRF boundaries. Candidate links, pages and WebP requests require current owner access. The initial browser run found a 23 px checkbox. Increased its target to 44 px. The three-hotel studio passed after comparing property names before CSS capitalization. Node release 673/673, Python media 4/4 and public Chromium 4811/4811. Full PostgreSQL lifecycle verification follows.

### SOV-05 · G21 · candidate integrity and visual review

The end-to-end run on f447222 passed staging, owner checks, CSRF, replay, navigation, evidence loss, image withdrawal, revocation and a new release after restart of the decision flow. Added a separate journal head to detect loss of trailing records and verified the expiry boundary independently of the invitation. Display the proposed host at confirmation and retain a 44 px target with a smaller visible checkbox. The compact candidate showed two adjacent links to Accommodation. Routed the second to the next distinct destination on short pages. Targeted tests 35/35 and Node 22 release 675/675.

### SOV-05 · G21 · evidence and handoff

* G21 [Private publishing](GENESIS_PROFILES.md#g21-private-publishing) at 223763c, f447222, 674304c and 85f1966. In an enabled hotel use Owner overview or Quality review → Publishing. Authorized owners can stage, inspect and revoke a private version. A stale link, changed scope, missing evidence or expired invitation closes access. The operator supplies independent attestations. No public routing, DNS, service calls, activation, billing or release authority.
* [66 screenshots and two logs](VISUAL_ACCEPTANCE.md#genesis-private-publishing). Node 22 release 675/675, targeted 35/35, Python media 4/4, public Chromium 4811/4811. Three studio hotels, 12 sizes in isolated PostgreSQL, 18 migrations and 15 fixtures. [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50619071760) on 674304c returned startup_failure with zero jobs. Real devices, WebKit, timed operator acceptance and independent real-world verification are open.
* All 68 evidence links verified. The final run exercised keyboard confirmation and doubled text, owner and manager separation, unrelated identity denial, origin and CSRF rejection, stale replay, withdrawal of pages and assets, explicit revocation and staging a distinct link. The sample authorization, hostname, operator session and rooms belong to local fixtures. The journal requires one protected filesystem. Review the recovery limits before use. No merge, deployment, schema change, production data or SOMI work.
* G22 Versions and rollback next. Review foundation.restoreDraft, the RLS-backed site_versions history and bridge_save_draft, the G16 twelve-version summary and the separate G03 working-profile journal. Compare a selected saved site against the current version and restore it as a new version after an explicit owner decision. Test concurrent saves, tenant isolation, lost permissions and stale release links. Preserve G12 approvals, G20 scope, G21 revocation and the distinct G23 activation, G24 optional AI and SOV-13 work. No automatic release or public deployment.

### SOV-05 · G22 · site version recovery from 7754879

The G16 structural summary retains its 12-version window. Added owner-scoped paginated history and comparison of exact saved SiteSpecs. Reuse the existing RLS role, advisory lock, version conflict check and save function to append a draft and a source-to-destination audit event. No request can provide a replacement spec to the restore action. Unsupported shapes fail closed. Targeted Node 22 bridge, site history and private publishing tests passed 18/18. PostgreSQL and Studio verification follow.

Connected the G22 timeline, comparison, historical G12 preview and explicit confirmation in Studio. Shared the native decision controls with G21. The first full run exposed an ISO date display error. Added a local-midnight regression and reran the suite with the fix. Local Node 22 release 685/685, public Chromium 4811/4811, Python media 4/4. PostgreSQL and Chromium passed including a replay, concurrent save and restore, and stale candidate denial. Added a further role-loss check for the final run.

### SOV-05 · G22 · [Draft #47](https://github.com/margaryanlabs/Atelvian/pull/47)

* G22 [Website history](GENESIS_PROFILES.md#g22-website-history) at 20f0aa1, 1c433af and fd95692. Open Website history from Studio or Owner overview → Digital property. Owners can browse all saved versions, compare pages and sections, preview and explicitly restore a changed version as a new private draft. Original drafts remain available. Recheck G12 and G20. G21 links stay bound to the old version. No new migrations, dependencies, grants, activation or public release.
* [63 screenshots and two logs](VISUAL_ACCEPTANCE.md#genesis-website-history). Local Node 22 release 685/685, Python media 4/4, public Chromium 4811/4811. Three synthetic hotels. Disposable PostgreSQL with 18 migrations, 15 fixtures and 12 viewport sizes. [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50621087930) at fd95692 returned startup_failure with zero jobs. Physical devices, WebKit, independent visual review and real operator acceptance remain open.
* The final run confirmed restored V12 content as V17 and preserved V16. One of two simultaneous restores created V18. One of a save and a restore created V19. A demoted owner with a valid session could no longer restore. Withdrawn media remained inaccessible. Old candidate links failed even after matching content returned. Checked all 65 evidence links, decoded 63 images and checked their widths. No merge, deployment, real data, billing or SOMI work.
* G23 Activation next. Reuse MERIDIAN, migrations 012 and 014, persistent billing.get and billing.enroll, founder entitlement controls and the existing claim flow. Verify current owner authority, invitation status, entitlement boundaries and audit before exposing any private activation decision. Keep enrollment distinct from payment, provisioning and release. Test role loss, stale versions, repeated requests and tenant isolation in the disposable harness. Preserve G24 optional AI, SOV-13 and SOV-24A. No production activation, payments or deployment.

### SOV-05 · G23 · owner preview enrollment from 4afecae

Reuse MERIDIAN enrollment and plan limits. The guarded operation serializes against site edits and entitlement assignments, rechecks ownership, version and expiry, and records the preview decision in the same transaction. A separate operator record binds an agreement, contact verification, rights and module tests to the invitation, current site, approved terms and plan. The in-memory claim service cannot establish a persistent owner role. Targeted activation and MERIDIAN checks passed 8/8. Persistent verification and UI follow.

Connected Owner overview → Activation with native confirmation, plan status and independent hotel and operator checks. Local Node 22 release 689/689 and Python media 4/4. The first integrated run passed concurrent enrollment and separate founder transitions. A focused PostgreSQL rerun also rotated an invitation while the request waited for the property lock. The guarded operation rechecks the active profile after both locks. The narrow trial view now explains a room limit conflict before the photo. A database-clock expiry case is in the final verification run.

### SOV-05 · G23 · [Draft #48](https://github.com/margaryanlabs/Atelvian/pull/48)

* G23 [Private activation](GENESIS_PROFILES.md#g23-private-activation) at 4a5df4a, 50871ff and 21d48e3. Owner overview → Activation. Free preview registration, assigned plan and limits, local expiry, module coverage and independent operator checks. Studio requires an active private profile and current owner role. It cannot assign a plan, accept an offer, collect payment, provision access or release a site.
* [71 new images and three logs](VISUAL_ACCEPTANCE.md#genesis-private-activation), plus seven G22 comparison frames. Node 22 release 693/693, targeted 12/12, Python media 4/4. Disposable PostgreSQL with 18 migrations and 15 fixtures, 12 Chromium sizes and three Studio hotels. Public Chromium passed 4811/4811 on repeat after six initial 344px Signature failures. A separate 180-click cover run passed. Cause unconfirmed. [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50623593477) at 21d48e3 returned startup_failure with zero jobs. WebKit, physical devices, timed operator review and independent acceptance remain open.
* The final integrated test exercised approval withdrawal, manager and unrelated account denial, owner demotion, stale versions, rotation during an actual database lock wait, revocation and concurrent enrollment. One registration event survived two competing requests. A separate fixture founder assigned an over-capacity trial and a covering plan, then a short trial that expired by database time, followed by suspension. All four entitlement events remained visible only to the authorized founder.
* Checked 81 links including all 78 image widths. The first public I07 run returned empty visible selections on six Signature pages at 344px. No flagship change was made. Ten cycles of actual pointer clicks and a full rerun passed. Track reproducibility under concurrent browser workloads. No physical device, production user, payment, deployment, merge or SOMI work.
* Next P0 · SOV-06 ARCHITECT. Inspect the twelve existing collection recipes, design-engine, studio-theme-css, architect and architect-studio. Reuse the current tokens, SiteSpec, G11 sections and G12/G13 projections for a versioned theme manifest and compatibility checks. Verify web and guest previews without changes to stays, billing or publication. Keep G24 optional AI later, the G20 acceptance gates, SOV-10 founder authority and SOV-24A shared controls separate. No provider or live activation.

### SOV-06 · ARCHITECT · registry from 9c34f05

Compiled an immutable theme manifest from all 12 existing design profiles, world compositions and Royale references. Preserved Avant-Garde's distinct offset reference and gallery website. Studio and website stylesheet digests match #48. Reused the native Architect change commands and G11 validation to project 36 design combinations across website and guest previews. Local manifest, Studio, G12/G13 and composition tests passed 19/19 after correcting a test link fixture missing the required passage.

### SOV-06 · Draft #49 · Private Hotel Design Studio

* [Hotel Design Studio](ARCHITECT.md) at db0d53a, 4fb6c4b and 096a445. Open Studio → Design studio. Manifest v1 compiles all twelve existing collections. One in-memory SiteSpec powers both the website and guest guide. Review a layout against the saved page. A covered owner can append a private version with an audit record. An active bound profile permits trying other collections only. An unbound draft also permits an eligible collection change. G22 restores a prior design as a new version.
* [70 screenshots and four logs](VISUAL_ACCEPTANCE.md#architect-design-studio). Node 22 release 700/700, focused 20/20, media 4/4, public Chromium 4811/4811. Separate cover test passed 180 selections at 344×882. Three Studio hotels, 12 sizes, four guide languages and 36 collection / layout projections. Disposable PostgreSQL passed 18 migrations, 15 fixtures and TLS scenarios including concurrent saves, stale decisions and recovery. No changes to stays, billing or release authority.
* [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50654485433) at 096a445 returned startup_failure with zero jobs. Cause unconfirmed. WebKit, hardware, independent design review and operational acceptance remain open.
* Next P0 · SOV-06 ARCHITECT. Handle collection changes for a hotel with a bound approved profile. Inspect G03 profile selection, the current collection check in factory-profiles, G12 copy approval, G21 evidence and G22 recovery. Require a compatible approved target, owner review, current authority and safe recovery across the profile file and the versioned draft. Test interrupted writes, concurrent profile changes and revoked access. Keep collection publishing, Intelligent Architect and seasonal scheduling separate. Preserve G24 optional AI, SOV-10 and SOV-24A.

The first tablet composition had unequal caption heights, and a desktop split stopped short of the guide. The final browser harness checks both edges. The initial keyboard test looked for an exact mobile return label, which includes an additional private indicator. Retained the indicator and tested the link by its accessible prefix. The subsequent full Studio runs passed. The earlier G23 cover issue did not recur. No new dependency, migration, service, deployment or merge.

### SOV-06 · Profile-bound design transitions from 1d613e9

Added a pending-only operator template and an optional, property-specific permission per alternate collection. The original G03 profile and invitation stay read-only. A changed permission rotates only the alternate projection’s revision. The base projection keeps the original revision algorithm. Profile tests passed 12/12 under Node 22, including wrong property, stale recipe, media invalidation, withdrawal and expiration.

### SOV-06 · Draft #50 · Approved profile designs and recovery

* [Approved collection transitions](ARCHITECT.md#approve-an-additional-collection) at c9f9096, 43123d4, 8bdb3cf and 2bc6d33. A private operator grants one additional recipe for an exact profile. The current owner can switch the website and guest guide in one private draft after checking MERIDIAN coverage. G22 can return to the original with a valid profile even if alternate permission lapses. Pages, rates, stays, G03 selection, billing and invitations remain independent.
* [49 screenshots and eight logs](VISUAL_ACCEPTANCE.md#architect-approved-collections). Node 22 release 704/704, focused tests 36/36 and media 4/4. Chromium on three Studio properties. The V1 pilot and full isolated PostgreSQL run cover 18 migrations, 15 fixtures, 12 viewport sizes, interrupted audit, competing withdrawal, denied replay, alternate withdrawal and recovery with and without the original hero. No new dependency or migration.
* Public Chromium passed 4811/4811 on repeat. The first run missed 12 Signature selections at 412 and 1440 px. An independent cover test passed 180 selections. Additional reload and navigation checks did not reproduce the issue. [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50656295410) at 8bdb3cf returned startup_failure with zero jobs. Both causes remain unconfirmed. WebKit, hardware, motion comfort and independent visual and operational acceptance remain open.
* Next · SOV-07 Cinematic Engine. Reuse the SOV-06 manifest and existing G12, G13 and ARCHITECT motion. Verify a private scene with reduced motion, static fallback, approved image focus and narrow-screen performance before expanding. Preserve G21 stylesheet fingerprints and the full SOV-08 library, SOV-09 scheduling, SOV-10 permissions, SOV-24A controls and optional G24 scope. Do not infer live privileges or installed Markarian engines.

An early full run loaded an older review before its new photograph was available. A later assertion expected a guest hero even after G22 withdrew it. Corrected the assertion to verify the approved G12 interior, its subsequent revocation and the precise G13 hero permission. Retained both the clean profile pilot and the full workflow. File authorization is read before the SQL write and again during future access. The filesystem is outside the database transaction.

### SOV-07 · Private Cinema from 071ba3e

The existing G12 arrow transition, G13 arrival and ARCHITECT guide study are local effects. None sequences an authorized site and guest guide. Captured the prior Juniper Court V1 paired view on seven sizes. Reused the SOV-06 recipe and selected G12 page, optional room projection and G13 guide with the same version, collection and approved roles. Selection, absent media, hidden room inventory, cross-property and round-trip tests passed with the existing suites, 20/20 on Node 22.

### SOV-07 · [Draft #51](https://github.com/margaryanlabs/Atelvian/pull/51) · Playback and validation

Private scene composer e9c757e, browser integration 6a6d329, isolated checks ff4bb90 and enlarged type and immersive direction b37c284. The first compact capture showed a one-letter wrap in Accommodation. Changed the split title scale and checked all twelve collections at 320 and 720 px. The first 200% text sample passed overflow checks but crowded the header and chapters. Added a narrow text container rule, vertical chapters and visible full excerpts. A mid-fade pause now completes the dissolve. [Before and after evidence](VISUAL_ACCEPTANCE.md#private-cinema).

Node 22.24.0 release 708/708, focused Cinema and ARCHITECT 17/17, media 4/4. Public Chromium 4811/4811, cover 180 selections, three Studio hotels. The V1 pilot and complete separate GENESIS test passed with PostgreSQL 16, local TLS, 18 migrations and 15 fixtures each. The pilot checked current profile, unrelated identity, owner and manager access, stale version, session revocation, per-file withdrawal and unchanged V1. The full test repeated G21, G22, G23 and SOV-06 transitions. Hosted Actions at b37c284 stopped before any job. Independent hardware, WebKit and motion review are still outstanding.

### SOV-08 · [Draft #52](https://github.com/margaryanlabs/Atelvian/pull/52) · Openings and navigation

Parent 38302c3 included five image openings, two website navigation modes, a missing-photo fallback and a separate guide. The registry (a049345) and renderer (6d21208) added seven openings and four website modes. The trial keeps the page independent of the page being read. The original automatic behavior stays canonical. Existing G21 evidence uses the same base stylesheet and unchanged HTML in the three-page fixed test. Additional styles enter the page hash through the digest in the URL. Review binds this path as well.

The first enlarged sample clipped native selections while passing the width check. The revised single-column control layout (1d171b9) and [comparison](VISUAL_ACCEPTANCE.md#design-library) preserve readable values. The isolated pilot checked proposed settings, rejected tampering and replay, blocked manager bypasses through ordinary saves and restored a navigation-only change from history. The follow-up (e93f484) exercised manager editing with both selections intact and all twelve populated openings. A withdrawn photograph left a readable title.

Node 22.24.0 release 714/714, focused 44/44, media 4/4. Chromium 156.0.8078.79. Public 4811/4811, separate cover 180 selections, three Studio properties. Three isolated runs for full GENESIS, Cinema and Library. Hosted workflow at e93f484 returned startup_failure without jobs. No merge, deployment, new dependencies, migrations or SOMI changes.

### P0 · SOV-01 / SOV-05 / SOV-24A / SOV-26 · [Draft #53](https://github.com/margaryanlabs/Atelvian/pull/53)

ALPHA · feature/sovereign-p0-identity. Initial snapshot 62 remote branches, 51 PR heads locally resolvable, 48 open, 3 closed (#3,5,6). genesis/cycle-001 922e7fc is an ancestor of #52. #26 and #28 stay separate. Somiinn HEAD remains 134c461. Only d311056 followed #52 631a422, adding the approved order. No changes to the full plan or prior ledgers. See TASK_REGISTRY for per-ID dependencies.

72f660a · src/account-access.mjs, test/identity-access.test.mjs and scripts/verify-{factory-postgres,onboarding}.cjs. Native Chromium sent Origin null on sign-in under no-referrer and got 403. Account forms now use same-origin like Studio. Callback retains no-referrer. No opaque or foreign Origin accepted. Node 22.24.0, npm ci --ignore-scripts, node --test test/identity*.test.mjs test/private-world.test.mjs 14/14 after completing the cookie test double. npm run verify:release 715/715. CHROME_BIN=/usr/bin/chromium npm run verify:magnum:browser 4811/4811. Chromium 156. [Hosted run](https://github.com/margaryanlabs/Atelvian/actions/runs/50721267435) startup_failure, zero jobs. Cause unknown.

ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE CHROME_BIN=/usr/bin/chromium node scripts/verify-factory-postgres.cjs --onboarding passed against local postgres:16 with 18 migrations and 15 fixtures. Real SDK, mocked HTTP, unconfirmed user denied, three separate users and isolated database roles in one cluster, three UI-created properties, operator bindings simulated with reviewed fixtures, four viewport sizes per property (1440/768/390/344), 24 foreign reads denied, expiry, revocation and sign-out replay. Automated form-to-QA runs 2280/2106/1965 ms, no human benchmark or G20 timing grant. No external sends, LLM, hosted identity, deployment or SOMI edits. Roll back code to d311056 without data changes. Continue with scoped invitations and independent operator evidence.

### P0 · SOV-05 / 10 / 24 / 24A · [Draft #54](https://github.com/margaryanlabs/Atelvian/pull/54)

feature/sovereign-p0-access from #53 a16c11a. c0b8893 adds [hotel.access.v1](IDENTITY_ACCESS_I.md#private-studio-hotel-access-v1--54), migration 019, fixture 016, Studio actions and tests. Private opt-in only. Existing access keys are account-scoped, and assigned tasks reference memberships, so revocation hides the membership through restrictive RLS and preserves history. The full GENESIS exercise now invites its manager, housekeeper and technician via the dispatcher. Its separate ownership demotion test still uses privileged synthetic setup. No live grants.

Node 22.24.0 · node --test test/hotel-access.test.mjs test/identity*.test.mjs test/bridge.test.mjs 19/19. npm run verify:release 718/718. With ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE and CHROME_BIN=/usr/bin/chromium, npm run verify:db:isolated, node scripts/verify-factory-postgres.cjs --onboarding and node scripts/verify-factory-postgres.cjs each used a new network-isolated postgres:16 container. 19 migrations, 16 fixtures each. Pilot passed including wrong account and role, CSRF, concurrent acceptance (303/403), existing session after revocation, sibling project unaffected. Full regression passed 26 groups including G21–23 and ARCHITECT. ACCESS_QA captures [five sizes](sovereign-05/access) before invitation. No bearer material retained. [Hosted run](https://github.com/margaryanlabs/Atelvian/actions/runs/50722079193) startup_failure with zero jobs. Next SOV-24 recovery drill. Shared review, dedicated abuse limits, operator timing and all external gates remain open. See IDENTITY_ACCESS_I for rollback.

### P0 · SOV-24 / SOV-26 · [Draft #55](https://github.com/margaryanlabs/Atelvian/pull/55)

feature/sovereign-p0-recovery from #54 at 026e681. cfe3841 scripts/verify-recovery.mjs. Node 22.24.0 npm run verify:release 718/718. Without confirmation the rehearsal refused to start. ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE node scripts/verify-recovery.mjs passed with two networkless postgres:16 clusters each bootstrapped with 19 migrations and 16 fixtures. Restored a custom archive into a new database. Compared contents and RLS, rejected a missing night with rollback, quarantined grants predating revocation, confirmed owner isolation and separate source integrity. Restore plus checks 1528 ms in the final synthetic run. No service RTO claim. [Hosted run](https://github.com/margaryanlabs/Atelvian/actions/runs/50722568630) startup_failure. No UI or live changes. Rollback drops only the rehearsal code from the branch. Full operational gates in RECOVERY.md.

### P0 · SOV-05 G20 / SOV-24A · [Draft #56](https://github.com/margaryanlabs/Atelvian/pull/56)

ALPHA · feature/sovereign-p0-timing from #55 f03c5a1. acc7e1a · factory-timing, persistent dispatcher and bridge, private Studio, G20, migration 020, fixture 017, tests and browser pilot. Optional, no automatic approval. Disable timing and revert application to #55 while retaining 020 evidence.

Node 22.24.0. Focused timing + quality 14/14, npm run verify:release 722/722. Disposable --onboarding ran 20 migrations and 16 fixtures. Three native creation and editing flows through reviewed G12 V4, synthetic content approvals, four viewport sizes each. PostgreSQL measured automated runs of 6699, 8243 and 5659 ms. Concurrent completion returned 303/409. Replay, stale version and changed scope denied. Independent timing remained pending. Recreated runtime preserved results. Role tests passed. Subsequent ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE node scripts/verify-recovery.mjs passed with 20 migrations and 17 fixtures in each cluster including the new timing isolation fixture. [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50723140934) startup_failure. [Evidence](sovereign-05/timing) contains no account codes or review scopes. Human operator and provider acceptance remain open.

### P0 · SOV-08 / 06 / 07 · [#57](https://github.com/margaryanlabs/Atelvian/pull/57)

feature/sovereign-p0-room-gallery from #56 2cff077 · 3a7a6f6. [Private website evidence](sovereign-08/journal). Node 22.24.0 release 724/724. PostgreSQL 16 with 20 migrations, 17 fixtures, Chromium 156. Library pilot passed 144 cases and 24 populated checks. Journal pilot passed owner save, manager and unrelated account denial, reset, 12 sizes, double text, keyboard contact, G22 both directions, withdrawal and revocation. Fixed a split heading after inspection. Classic candidate digest unchanged. [Actions startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50724066424). Roll back the selection through G22 to a reviewed Classic version. Retain support for historical versions. No real bookings, publication, external contact or live changes.

### P0 · SOV-16 / 24A · [#58](https://github.com/margaryanlabs/Atelvian/pull/58)

feature/sovereign-p0-module-controls f1b03c1 from #57 f50cd7c. 021 policy log and 018 fixture, application and commercial/foundation bridges, ARCHITECT, G22, G23, recovery seed. Full PostgreSQL browser regression on #57 passed 26 groups. Node 22.24.0 npm run verify:release 727/727 on #58. Initial SQL fixture caught a permissions error after switching executors. Converted the policy reader to PL/pgSQL and reran 21 migrations and 18 fixtures. Disposable --module-pilot passed role separation, simultaneous decisions, stale design rejection, G23 rendering, rollback, category creation and suspension. --journal-pilot passed including G22. Two-cluster verify-recovery.mjs passed including restoration of a platform restriction. [Actions startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50724689719). Revert policy via a new same-layer event, preserve historical roles and records. Keep commercial deployment gated. No live system changed.

### P0 · SOV-10 / 22 · [#59](https://github.com/margaryanlabs/Atelvian/pull/59)

feature/sovereign-p0-inbox 6481c28 from #58 4695a31. Commercial bridge and founder-inbox projection, native private Studio forms, pilot, tests and [synthetic evidence](sovereign-22/inbox). Release 732/732 on Node 22.24.0. Chromium 156 and PostgreSQL 16 with 21 migrations and 18 fixtures. --inbox-pilot passed separate intake credentials, replay, normalized duplicates, same-name different email, separate receipt history, founder gate and revocation, CSRF, stale decision 409, no delivery action, 36 viewport checks, double text, pagination, withdrawal and reply draft. --onboarding passed again on the cumulative branch with three hotel owners and 24 denied foreign reads, account SDK with local responses, invitations, session revocation and automated prepared timings of 4582, 4407 and 3245 ms. Human target remains unverified. Hosted [startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50725294042) before jobs. Roll back by removing inboxEnabled and retaining the existing requests and audit. No new schema or external delivery.

Final reconciliation on this stack found 69 heads and 58 PRs, 55 open and 3 closed, with every head locally resolvable. Only the sequencing overlay and #53–59 descend beyond 631a422. Unchanged approved master plan and overlay. No merge, force push, SOMI mutation, real account invitation, production deployment or charge.

### P0 · SOV-10 / 22 / 24A · [Draft #60](https://github.com/margaryanlabs/Atelvian/pull/60)

ALPHA · feature/sovereign-p0-provenance · 04f3a15 from #59 f7020aa. 013 receipts → 022 founder review log and [private form](FOUNDER_SOVEREIGN.md#property-checks). Location and method are manual attestations. No verified external document or ownership inferred. Node 22.24.0 npm run verify:release 735/735 with loopback enabled after sandbox EPERM. PostgreSQL 16 --inbox-pilot passed 22 migrations, 19 fixtures, RLS, conflicting corrections, withdrawal, double text and 48 Chromium viewport checks. [Synthetic captures](sovereign-22/review). Disable inboxEnabled to roll back and retain the journal. Hosted CI [startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50731046346). Connect a reviewed request to the designated owner, current G21 candidate and approved G19 terms. Require contact evidence and revocation. Keep CRM separate from tenant permissions.

### P0 · G19 / G21 / SOV-10 / 22 / 24A · [Draft #61](https://github.com/margaryanlabs/Atelvian/pull/61)

ALPHA · feature/sovereign-p0-handoff · 157e2f3 from #60 e943a5e. 022 reviewed receipt → 023 owner association, [private Publishing and G19](FOUNDER_SOVEREIGN.md#owner-presentation-handoff). Independent owner, approved mailbox and geography, recipient check and current website entitlement required. No delivery, new tenant access or activation. Node 22.24.0 npm run verify:release 739/739. Disposable PostgreSQL 16 --handoff-pilot and --inbox-pilot passed 23 migrations and 20 fixtures each. Chromium 24 + 48 viewport checks, replay, cross-role isolation, consent and offer withdrawal. [Synthetic captures](sovereign-22/handoff). File and database changes are separate. Remove associations and disable inboxEnabled to roll back. Hosted CI [startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50731689245). Continue SOV-16 native platform and hotel settings with MERIDIAN v1. Keep commercial prices provisional. Require separate verification of ownership, recipient handling, contact and evidence of delivery before any manual outreach.

### P0 · SOV-16 / 10 / 24A · [Draft #62](https://github.com/margaryanlabs/Atelvian/pull/62)

ALPHA · feature/sovereign-p0-plan-settings · 6a9ab44 from #61 6a05fdd. 012 and 021 → [private settings](MERIDIAN.md#studio-plan-settings). Owners and platform can restrict modules and restore their layer. Managers read only. Confirmed trial assignment and suspension are manual. Legacy codes and catalogue offers remain separate. Node 22.24.0 npm run verify:release 744/744. PostgreSQL 16 with 23 migrations and 20 fixtures per run. --settings-pilot and --module-pilot passed. [Chromium](sovereign-16/settings) 36 viewport checks, double text, role boundaries, stale form, rollback, revoked founder. Disable settingsEnabled after restoring any intended restrictions. Somiinn unchanged at 134c461 on read-only recheck. Hosted CI [startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50732301879). Continue private inquiry readiness for G12 / SOV-08 and SOV-23. Keep the hotel informational pending approved scope, do not modify SOMI or contact recipients. Review operator evidence, price and quota mapping, shared access and commercial enforcement separately.

### P0 · G12 / G21 / SOV-08 / 23 · [Draft #63](https://github.com/margaryanlabs/Atelvian/pull/63)

ALPHA · feature/sovereign-p0-inquiry · dfe4203 from #62 e9253fb. Private [inquiry rehearsal](GENESIS_PROFILES.md#g12-and-g21-private-inquiry-rehearsal) for explicitly selected fictional properties. Owner, current release, room, approved email and plan gates. No message or guest record. SOMI unchanged, real pilot still blocked on owner-approved scope. Node 22.24.0 npm run verify:release 748/748. PostgreSQL 16, 23 migrations and 20 fixtures in each of --inquiry-pilot and --handoff-pilot. [Chromium EN/RU](sovereign-23/inquiry) 36 + 24 viewport checks. Fixed the zero-height photo and date field decoration, verified at three widths. Remove inquiryRehearsals to disable. Hosted CI [startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50732810825). Extend the SOV-24 recovery exercise to cover post-snapshot withdrawal of CRM receipts, owner associations and trial suspension. Require approved recipient, delivery, retention and external pilot verification separately.

### P0 · SOV-24 / 10 / 22 / 16 · [Draft #64](https://github.com/margaryanlabs/Atelvian/pull/64)

ALPHA · feature/sovereign-p0-commercial-recovery · b496803 from #63 631ae40. Two-cluster [commercial quarantine](RECOVERY.md#commercial-quarantine-after-023) includes receipt correction, post-snapshot withdrawal, owner unlink and suspension. Recovery script only. No live database change. Node 22.24.0 npm run verify:release 748/748. ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE node scripts/verify-recovery.mjs passed with 23 migrations and 20 fixtures on each PostgreSQL 16 cluster. Five fault cases rolled back. Repeat hold preserved evidence. Restore and checks 3039 ms in this run, no production RTO inferred. Discard the disposable clusters to roll back. Hosted CI [startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50733166447). Fix the observed Chromium 403 during native presentation form submission and trace the authorized Flagship request to CRM. Preserve exact Origin and the default intake-off behavior.

### P0 · SOV-02 / 10 / 22 · [Draft #65](https://github.com/margaryanlabs/Atelvian/pull/65)

ALPHA · feature/sovereign-p0-flagship-intake · 3d2709c61e8a93ec718f01b389a1e92142a94caf from #64 df4d6ff. Opt-in presentation form with separate writer, native HTTPS Origin fix and idempotent retry after ambiguous save. Remove presentation to disable without affecting the private inbox. Node 22.24.0 verify:release 750/750. PostgreSQL 16 with 23 migrations and 20 fixtures. Local TLS Chromium [Flagship](sovereign-22/flagship/) pricing → 429 → 201 → founder qualification, 24 viewport checks, replay, consent, isolation, remount and disable. Three-hotel onboarding passed with local SDK responses. Hosted CI [startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50733615584). Complete withdrawal and privacy controls, approve retention and abuse policy, rehearse trusted grants and independent identity before enabling real leads.

### P0 · SOV-10 / 22 / 24 · [Draft #66](https://github.com/margaryanlabs/Atelvian/pull/66)

ALPHA · feature/sovereign-p0-consent · 19a39e45a17fe14c67a7158b4da4d6d3064e37be from #65 2ba1805. Migration 024, [founder receipt withdrawal](sovereign-22/consent/), atomic proof reference and isolated custodian clearance of name, hotel and email. Disable inbox and remove custodian grants to suspend. No erasure of historical backups or related records. Policy and identity verification remain external. Node 22.24.0 verify:release 752/752. PostgreSQL 16 with 24 migrations and 21 fixtures. TLS Chromium 60 inbox and 24 handoff viewport checks, stale decisions, receipt replay, independent sibling and suspended association. Two-cluster restore and quarantine passed (2412 ms for restore and checks on synthetic records). Hosted CI [startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50734177281). Verify P0 journeys in WebKit. Keep cross-channel suppression, privacy policy, restoration reconciliation and independent review of 024 before real intake.

### P0 · SOV-05 / 07 / 08 / 23 / 26 · [Draft #67](https://github.com/margaryanlabs/Atelvian/pull/67)

ALPHA · feature/sovereign-p0-webkit · ae04de46b71293f9d9a55548e6a669c58f44c4d4 from #66 3c1624c. [Cross-engine QA](sovereign-26/p0-browser/) now runs serially. Explicit browser selection and isolated volume cleanup. Omit FACTORY_BROWSER to retain Chromium. User confirmed SOMI may show information and contacts only. No inquiry, booking, payment or outbound messaging for SOMI. Node 22.24.0 verify:release 754/754, 431 modules. All nine scenarios individually passed in WebKit WPE 27.2 with disposable PostgreSQL 16 (24 migrations and 21 fixtures each) after temporary disk pressure and correcting the saveData fixture. Chromium 156 settings passed, unchanged anonymous volume count. Physical device and live identity checks remain open. Hosted CI [startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50735295767). Bind the confirmed informational mode to private release review and test withdrawal on synthetic records. No changes to the separate hotel repo, live contact, real data or deployment.

### P0 · SOV-23 / 05 · G21 · [Draft #68](https://github.com/margaryanlabs/Atelvian/pull/68)

ALPHA · feature/sovereign-p0-information · 5e620d151b5594f4cd8c3a5ea139bd6d942c7fae from #67 24a23af. User confirmed SOMI [information and contacts only](sovereign-23/information/). New private projection requires fresh approval, server selection, both reviewed contacts and scoped images. Revoke before changing mode. Prior inquiry, reservation, payment and delivery work stays deferred for SOMI. No real tenant bound, no Somiinn changes. Node 22.24.0 verify:release 756/756. Chromium 156 and WebKit WPE 27.2 information-pilot passed 12 sizes each plus enlarged text, conflicting inquiry denial, role isolation, contact withdrawal and revocation. PostgreSQL 16 with 24 migrations and 21 fixtures each. Hosted CI [startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50774563204). Complete the scoped Founder Command overview from real receipt and plan states without inferring payment or delivery. Verify actual pilot contact and media rights, operator time and owner acceptance separately.

### P0 · SOV-10 / 16 / 22 · [Draft #69](https://github.com/margaryanlabs/Atelvian/pull/69)

ALPHA · feature/sovereign-p0-command · 33ecddd1f060dd1eb4f05204c1ee0476d6520891 from #68 cbb6c4f. [Founder Command](sovereign-10/command/) at /studio/command. Founder-only aggregate of non-withdrawn receipt states, reviews, AM exclusions and effective plan deadlines. No customer identifiers, payment or delivery estimates. Disable inboxEnabled to remove access. Node 22.24.0 verify:release 760/760. Chromium 156 and WebKit WPE 27.2 command-pilot passed 24 sizes each plus enlarged text, repeated leads, scope, expiry, suspension, withdrawal and founder revocation. PostgreSQL 16 with 24 migrations and 21 fixtures each. Hosted CI [startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50775082865). Add durable cross-worker budget enforcement for opt-in presentation intake while retaining independent source protection. Review grants and operating thresholds before real use.

### P0 · SOV-22 / 24 · [Draft #70](https://github.com/margaryanlabs/Atelvian/pull/70)

ALPHA · feature/sovereign-p0-intake-budget · aa99d77903a75717fa3d29d27334fea40da92fa0 from #69 38bc893. Migration 025. [Shared presentation budget](FOUNDER_SOVEREIGN.md#shared-presentation-budget) with explicit operator capacity and trusted source check. Disable presentation to suspend. Keep per-source controls and policy approval separate. Node 22.24.0 verify:release 763/763. PostgreSQL 16 with 25 migrations and 22 fixtures. Chromium and WebKit each passed flagship-pilot with 24 viewport checks, 5 accepted of 12 concurrent synthetic attempts, configuration mismatch, new worker, form 429 and end-to-end request qualification. Hosted CI [startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50775542538). Verify actual commercial, intake and budget database roles and reject overlapping credentials before processing opted-in requests.

### P0 · SOV-22 / 24A / 26 · [Draft #71](https://github.com/margaryanlabs/Atelvian/pull/71)

ALPHA · feature/sovereign-p0-pool-isolation · 13c1944c9973ca3cbd9e3ef6de7ff7d449761248 from #70 1d5d83c. [Resume and full P0 stack](SOVEREIGN_P0_RESUME.md). Each commercial, budget and intake transaction checks the actual login, memberships, role and private table RLS before business queries. Disable affected features before rotating roles. Independent grant and provider review remain open. Node 22.24.0 verify:release 765/765. PostgreSQL 16 with 25 migrations and 22 fixtures. Five Chromium pilots passed (Flagship, command, inbox, handoff and settings). WebKit WPE 27.2 Flagship passed. Simulated overlapping credentials, schema and column grants, and unforced RLS blocked. Hosted checks still fail before tests. Hosted CI [startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50776438336). Bind manual CRM reply decisions to an exact receipt and versioned text. Revalidate current consent, latest non-AM review and scope. No automatic sending, contact disclosure or delivery claims.

### P0 · SOV-22 / 24 / 26 · [Draft #72](https://github.com/margaryanlabs/Atelvian/pull/72)

ALPHA · feature/sovereign-p0-replies · 24e23a910d16a8c3799dc39247073f36d9e9ef24 from #71 27276e5. [Cross-account handoff and complete stack since #59](SOVEREIGN_P0_RESUME.md). Migration 026 and [channel-specific draft decisions](sovereign-22/replies/) with scoped evidence references, revalidation and revocation. No automatic delivery or inferred permission. Disable inboxEnabled to suspend. User-confirmed SOMI scope is information and contacts only. Node 22.24.0 verify:release 769/769. PostgreSQL 16 with 26 migrations and 23 fixtures. Chromium 156 and WebKit WPE 27.2 inbox-pilot passed 72 viewport checks each plus enlarged text, duplicate evidence, concurrent decision, revocation and stale country checks. Two-cluster offline restore passed including withdrawn consent and historical reply quarantine (3144 ms restore and checks, synthetic only). Hosted checks still fail before tests. Hosted CI [startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50777503549). Review cross-request suppression and the legacy state writer with the SOV-24A owner. Require a separate approved evidence custody and retention process before recording delivery or response. Confirm real provider roles, operator timing, offer/plan mapping and pilot acceptance. Preserve all P1–P3 tasks.

### P0 · SOV-22 / 24A · [Draft #73](https://github.com/margaryanlabs/Atelvian/pull/73)

ALPHA · feature/sovereign-p0-contact-hold · ae40ebb from #72 5ded96e. [Verified objections](FOUNDER_SOVEREIGN.md#verified-mailbox-objection) block email and WhatsApp draft decisions and owner associations across receipts with one normalized email. Receipt withdrawal remains the default. Preserve restricted keys and history if disabling the inbox. Node 22.24.0 verify:release passed 771/771. Chromium 156 and WebKit WPE 27.2 passed inbox and handoff scenarios before the final founder-only lookup restriction. PostgreSQL 16 passed 27 migrations, 24 fixtures including that restriction, and two-cluster recovery with missing-key and missing-hold rollback. The first receipt fault probe encountered the withdrawal foreign key. The corrected probe removes only qualification history. Hosted CI [startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50779240112). Restrict the legacy receipt writer and retest both browser flows. Obtain independent review of extension permissions, key custody, retention, objection scope beyond an address and evidence before live use.

### P0 · SOV-22 / 24A · [Draft #74](https://github.com/margaryanlabs/Atelvian/pull/74)

ALPHA · feature/sovereign-p0-receipt-writer · 3a787ce from #73 166b7df. [Audited transitions](FOUNDER_SOVEREIGN.md#receipt-writer-boundary) reserve qualification and closure for the generic action. Withdrawals require evidence. Direct event and state writes by the commercial executor are denied. Existing history remains readable. Disable the inbox during incompatible client upgrades. Node 22.24.0 verify:release passed 772/772. Chromium 156 and WPE WebKit 27.2 repeated inbox and handoff with #73 founder restrictions. PostgreSQL 16 passed 28 migrations and 25 fixtures, including the final held-qualification lock in the WebKit handoff run. Hosted CI [startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50780041840). Keep delivery and response evidence separate from draft decisions. Rehearse the independent custodian path on synthetic data. Review provider permissions, evidence custody, privacy and retention before any real integration.

### P0 · SOV-22 / 24A · [Draft #75](https://github.com/margaryanlabs/Atelvian/pull/75)

ALPHA · feature/sovereign-p0-outcomes · 2b891a4 from #74 1df5028. [Independent reply evidence](FOUNDER_SOVEREIGN.md#independent-reply-evidence) requires a separate custodian role and the exact approval, channel, event time and proof reference. Keep the role unassigned pending external policy approval. Founder history is read-only and limited to 24 recent events for the current check. Node 22.24.0 verify:release passed 773/773. Chromium 156 and WebKit WPE 27.2 passed inbox with synthetic custodial records at 12 sizes and enlarged text. PG16 passed 29 migrations, 26 fixtures and two-cluster recovery with the missing-send probe. Hosted CI [startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50780639551). Expose receipt-level evidence counts separately from unverified states in Founder Command. Check duplicate channels, mailbox holds, authorization, privacy and revision changes. Continue independent custody and correction process review before any live records.

### P0 · SOV-10 / 22 · [Draft #76](https://github.com/margaryanlabs/Atelvian/pull/76)

ALPHA · feature/sovereign-p0-command-evidence · 378a087 from #75 b4d1d8f. [Founder Command v2](FOUNDER_SOVEREIGN.md#founder-command-evidence) counts current checked requests and separate custodian reports across channels. The earlier v1 response is unchanged. Disable the inbox to suspend the view. Node 22.24.0 verify:release passed 775/775. Chromium 156 and WebKit WPE 27.2 passed 36 viewport checks each, 200% text, duplicate channels, changed review, hold and access revocation on disposable PostgreSQL 16 with 29 migrations and 26 fixtures. Hosted CI [startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50781081788). Add separate G23 checks for approved price and proposal-to-entitlement fit before reporting complete evidence. Retain current enrollment and paid activation boundaries. Do not infer mapping from tier names.

### Accelerated 1 · SOV-05 / 16 · [Draft #77](https://github.com/margaryanlabs/Atelvian/pull/77)

ALPHA · feature/sovereign-accelerated-genesis · de5514b from #76 7fc10d9. [GENESIS creation and G23](GENESIS_PROFILES.md#accelerated-creation-and-commercial-review--77) deliver up to six first-version pages and independent commercial evidence. Added the eight-step sequence to COMMERCIAL_EXECUTION_PRIORITY.md. Original requirements remain intact. Node 22.24.0 npm run verify:release 777/777, focused Studio, activation and proposal 22/22. PostgreSQL 16, 29 migrations and 26 fixtures. node scripts/verify-factory-postgres.cjs --activation-pilot passed in Chromium 156 and WPE WebKit 26.5 with synthetic profile, six pages, mismatch corrections, 12 sizes, lock and role checks. Full Chromium harness passed 26 groups. [Hosted CI startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50785023039). Roll back initial copy by using the blank path. Suspend reviews on incompatibility and preserve historical evidence. Never accept v1 as a complete v2 decision. Continue SOV-10 / 22 from the Command counts to actionable receipt queues and owner handoff. Keep independent agreement, operator and device approvals pending.

### Accelerated 2–3 · Founder Command and CRM · [Draft #78](https://github.com/margaryanlabs/Atelvian/pull/78)

ALPHA · feature/sovereign-accelerated-command · 4f66f1a from #77 a0cb61f. [Work by stage](FOUNDER_SOVEREIGN.md#working-by-stage) connects aggregate decisions to receipt-specific queues, repeats, reviewed responses and owner handoffs. [Trial management](MERIDIAN.md#trial-management) adds bounded term history and guarded extensions. Node 22 npm run verify:release 779/779. Disposable PostgreSQL 16 (29 migrations and 26 fixtures), command and settings on Chromium 156 and WebKit 26.5, handoff and inbox on Chromium. Covered channel deduplication, withdrawal, extension replay, stale policy and revoked access. [Hosted CI startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50786911218). Revert the application patch to remove the controls. Preserve recorded decisions and terms. Continue Hotel Command and Guest Intelligence. Independent acceptance, credentials, verified permissions, domain and paid launch remain gated.

### Accelerated 4–5 · Hotel Command and Guest Intelligence · [Draft #79](https://github.com/margaryanlabs/Atelvian/pull/79)

ALPHA · feature/sovereign-accelerated-hospitality · 8447c30 from #78 45449e0. [Daily owner work](OWNER_COMMAND.md#daily-hotel-work) filters arrivals, departures and outstanding balances and connects to UNITY service queues. [Verified stay](GUEST_EXPERIENCE.md#verified-stay) adds a guest card, return QR, online web app manifest and exact-language answers with manager preparation, owner approval and withdrawal. Node 22 npm run verify:release 782/782. Full disposable PostgreSQL 16 regression on Chromium 156 passed 27 groups, 29 migrations and 26 fixtures. WebKit 26.5 --hospitality-pilot passed, including repeated requests, role boundaries, DND, service completion, rating and revoked access. [Hosted CI startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50788204142). Revert the UI changes to remove the new views. Retain authorized hotel data and decisions. Continue commercial readiness, AURORA and HORIZON on approved owner candidates. Physical QR, install, reception pairing, provider, operator and production checks remain pending.

### Accelerated 6–7 · Commercial readiness, AURORA and HORIZON · [Draft #80](https://github.com/margaryanlabs/Atelvian/pull/80)

ALPHA · feature/sovereign-accelerated-launch · 648bea6 from #79 5fb9b30. [Owner launch review](AURORA.md#owner-launch-review) combines active G21 staging, G23 price and coverage evidence, proposed search previews and [verified Hotel fields](HORIZON.md#candidate-identity). Information-only scope stays on one contacts page. See the [cross-account stack](SOVEREIGN_P0_RESUME.md). Node 22 npm run verify:release 783/783, targeted 30/30. Chromium 156 and WebKit 26.5 ran handoff and information-only pilots. Full PostgreSQL 16 regression passed 27 groups with 29 migrations and 26 fixtures. Final snippet and print refinements covered by focused runs. [Hosted CI startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50789071735). Revert the view and shared helper extraction to remove the report. Retain the approval journal and decisions. Keep independent operator timing, identity, domain, rights, real device pairing, structured street address and authorized external acceptance pending. Continue operational Hotel Command and GENESIS work under the acceleration amendment.

### Accelerated · SOV-11 / 13 · Front desk · [Draft #81](https://github.com/margaryanlabs/Atelvian/pull/81)

ALPHA · feature/sovereign-accelerated-front-desk · 16e66cc from #80 714a9ea. [Reservation desk](OWNER_COMMAND.md#reservation-desk) connects the hotel overview and staff workspace to current unpaid requests, versioned room allocation, conflict handling, decline and verified status. Information-only properties are excluded. [Cross-account handoff](SOVEREIGN_P0_RESUME.md) includes #77–81 and pending gates. Node 22 npm run verify:release 784/784, targeted 29/29. Chromium 156 full Factory regression passed 28 groups on disposable PostgreSQL 16 (29 migrations, 26 fixtures), plus activation and hospitality pilots. WebKit 26.5 hospitality and information-only pilots passed. Two-cluster recovery rehearsal passed. [Hosted CI startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50790143413). Revert the UI patch to remove the desk. Preserve the reservation ledger and room nights. Reconcile any disputed decision against the hotel records. Next connect approved room inventory and verified reception check-in to Hotel Command, preserving role boundaries, room inspection and the existing stay and QR contracts. Continue independent GENESIS and CRM work while real identity, domain, opt-ins, commercial evidence, device checks and hosted CI remain open.

### Accelerated · Rooms, arrivals and guest access · [Draft #82](https://github.com/margaryanlabs/Atelvian/pull/82)

ALPHA · SOV-11 / 12 / 13 / 24A · feature/sovereign-accelerated-arrivals from #81 dee10b30aeff4e7eb145bb7f0c63e58e5be74888. [Implementation 5639f54](https://github.com/margaryanlabs/Atelvian/commit/5639f54328e746624bd2823e0127f76487e7f68d). The following documentation commit is the state checkpoint. The [room board](OWNER_COMMAND.md#rooms-and-arrivals) connects manager inventory, phone and walk-in requests, allocation, inspection, local check-in, [one-time guest pairing](VAULT.md#reception-pairing), guest service and rating, revocation and due checkout through cleaning and reinspection. Existing CONTINUUM, UNITY, VAULT, FLOW, GUARDIAN, MERIDIAN and account paths remain authoritative. Information-only properties stay excluded. Manual verification by hotel staff is required.

- Before this delta, #81 confirmed inventory through the desk but its service pilot seeded the room and check-in via direct application calls and installed the guest cookie. The new rehearsal starts with the hotel and staff contexts and exercises the physical room, stay and guest sign-in forms over TLS. The historical checkout seed is separate. No shipping dependency change.
- Changes include database/migrations/030_reception.sql, database/tests/027_reception.sql, the PostgreSQL and identity adapters, persistent dispatcher, UNITY, account and owner/staff links, public/styles.css, scripts and tests. See [screens and operating steps](OWNER_COMMAND.md#rooms-and-arrivals), [access](VAULT.md#reception-pairing) and [recovery](RECOVERY.md#reception-hold-after-migration-030).
- Node 22.24.0 · 37 focused tests and 793 release tests passed. PostgreSQL 16 · 30 migrations and 27 SQL fixtures. Chromium 156 and WebKit 26.5 completed the hospitality pilot, including concurrent redemption and due checkout. WebKit also passed the information-only pilot. Two-cluster recovery passed including cancellation of pending codes. Commands and constraints are in [handoff](SOVEREIGN_P0_RESUME.md#82-validation-detail). The full Chromium Factory regression passed all 29 groups. The initial full run timed out waiting for the G21 decision form after the five-minute profile window. The disposable harness now issues a fresh synthetic profile grant at the start of G21. Application expiry checks and guest code lifetime are unchanged. The complete Node 22 rerun passed including G21–23 and ARCHITECT. Two initial CONTINUUM mock failures lacked the new audit row count. Updated typed SQL assertions and added a zero-row rollback test. Kept the audit requirement intact. GitHub Actions returned startup_failure for [push](https://github.com/margaryanlabs/Atelvian/actions/runs/50834819280) and [PR](https://github.com/margaryanlabs/Atelvian/actions/runs/50834866963) on the code commit. Both job lists were empty. Cause unverified.
- Private candidate only. Shared-core review of migration 030, provider access and rate controls, approved inventory and identity procedures, retention, physical QR and device testing, real hotel and owner acceptance remain open. No production, SOMI, delivery, payment or merge. Rollback by withdrawing the affected desk scope, revoking active and pending access through VAULT and disabling the new surfaces. Preserve operational history, reservations, room nights, migration 030 and the recovery hold. Reconcile uncertain responses before retrying.
- Next under [accelerated execution](COMMERCIAL_EXECUTION_PRIORITY.md#accelerated-commercial-execution--owner-direction-after-76), reconcile owner-approved GENESIS categories with operational inventory in a private review. Compare currency, minor units, capacity and physical counts. Preserve mismatches and require explicit hotel confirmation before any change. Reuse factory-inventory, profile approval and room.board. Continue Guest Intelligence with a stay-scoped in-app inbox for service updates, using FLOW and the existing PULSE reference. Test read state across restart, revocation and checkout before any opt-in transport. Keep independent Founder and CRM work moving while providers are pending. Use High reasoning for security and authorization.

### SOV-26 · Verification across #83–86

Run from the repository root with Node 24.22.3. SQL checks use a local postgres:16 image and separate disposable clusters. The owner harness runs the adapter SQL with fixture parameters under the operations role. A denied actor yields zero rows. The guest harness restarts the database before checking the receipt. Browser checks use Playwright and local markup without authenticated sessions.

```sh
npm test
ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE node scripts/verify-owner-inventory.mjs
ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE node scripts/verify-guest-pulse.mjs
ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE node scripts/verify-founder-pipeline.mjs
CHROMIUM_PATH=/usr/bin/chromium node scripts/verify-commercial-views.cjs
```

No GitHub checks reported on the four draft branches at inspection. Recheck before integration. Keep migration 031 ahead of the new guest view. Review RLS and retention with OMEGA. All earlier gates remain open unless explicitly verified above.
