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

The private owner overview combines current GENESIS terms, verified activation evidence and room register discrepancies. FLOW supports confirmed transfers before work starts and preserves the original visit and rating when a guest requests further help. PULSE uses a network-only guest view and a generic offline fallback. The install shortcut never embeds a credential. No background replay or push delivery.

Node 24.22.3 passed npm run verify:release with 803/803 tests, 452 syntax checks, 61 SQL sources and the QR reference. Chromium 156 passed the offline test and both TLS pilots with synthetic sessions. Each pilot used a disposable PostgreSQL 16 cluster, 33 migrations and 28 fixtures.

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

# Accelerated · Rooms, arrivals and guest access · [Draft #82](https://github.com/margaryanlabs/Atelvian/pull/82)

ALPHA · SOV-11 / 12 / 13 / 24A · feature/sovereign-accelerated-arrivals from #81 dee10b30aeff4e7eb145bb7f0c63e58e5be74888. [Implementation 5639f54](https://github.com/margaryanlabs/Atelvian/commit/5639f54328e746624bd2823e0127f76487e7f68d). The following documentation commit is the state checkpoint. The [room board](OWNER_COMMAND.md#rooms-and-arrivals) connects manager inventory, phone and walk-in requests, allocation, inspection, local check-in, [one-time guest pairing](VAULT.md#reception-pairing), guest service and rating, revocation and due checkout through cleaning and reinspection. Existing CONTINUUM, UNITY, VAULT, FLOW, GUARDIAN, MERIDIAN and account paths remain authoritative. Information-only properties stay excluded. Manual verification by hotel staff is required.

Node 22.24.0 · 37 focused tests and 793 release tests passed. PostgreSQL 16 · 30 migrations and 27 SQL fixtures. Chromium 156 and WebKit 26.5 completed the hospitality pilot, including concurrent redemption and due checkout. WebKit also passed the information-only pilot. Two-cluster recovery passed including cancellation of pending codes. The full Chromium Factory regression passed all 29 groups. GitHub Actions returned startup_failure for [push](https://github.com/margaryanlabs/Atelvian/actions/runs/50834819280) and [PR](https://github.com/margaryanlabs/Atelvian/actions/runs/50834866963) on the code commit. Both job lists were empty. Cause unverified. Private candidate only. Shared-core review of migration 030, provider access and rate controls, approved inventory and identity procedures, retention, physical QR and device testing, real hotel and owner acceptance remain open. No production, SOMI, delivery, payment or merge. [Cross-account resume](SOVEREIGN_P0_RESUME.md).

# Accelerated · SOV-11 / 13 · Front desk · [Draft #81](https://github.com/margaryanlabs/Atelvian/pull/81)

ALPHA · feature/sovereign-accelerated-front-desk · 16e66cc from #80 714a9ea. [Reservation desk](OWNER_COMMAND.md#reservation-desk) connects the hotel overview and staff workspace to current unpaid requests, versioned room allocation, conflict handling, decline and verified status. Information-only properties are excluded. [Cross-account handoff](SOVEREIGN_P0_RESUME.md) includes #77–81 and pending gates. Node 22 npm run verify:release 784/784, targeted 29/29. Chromium 156 full Factory regression passed 28 groups on disposable PostgreSQL 16 (29 migrations, 26 fixtures), plus activation and hospitality pilots. WebKit 26.5 hospitality and information-only pilots passed. Two-cluster recovery rehearsal passed. [Hosted CI startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50790143413). Private candidate. No merge, live changes, delivery or charges.

# Accelerated 6–7 · Commercial readiness, AURORA and HORIZON · [Draft #80](https://github.com/margaryanlabs/Atelvian/pull/80)

ALPHA · feature/sovereign-accelerated-launch · 648bea6 from #79 5fb9b30. [Owner launch review](AURORA.md#owner-launch-review) combines active G21 staging, G23 price and coverage evidence, proposed search previews and [verified Hotel fields](HORIZON.md#candidate-identity). Information-only scope stays on one contacts page. See the [cross-account stack](SOVEREIGN_P0_RESUME.md). Node 22 npm run verify:release 783/783, targeted 30/30. Chromium 156 and WebKit 26.5 ran handoff and information-only pilots. Full PostgreSQL 16 regression passed 27 groups with 29 migrations and 26 fixtures. Final snippet and print refinements covered by focused runs. [Hosted CI startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50789071735). Private candidate. No merge, live changes, delivery or charges.

# Accelerated 4–5 · Hotel Command and Guest Intelligence · [Draft #79](https://github.com/margaryanlabs/Atelvian/pull/79)

ALPHA · feature/sovereign-accelerated-hospitality · 8447c30 from #78 45449e0. [Daily owner work](OWNER_COMMAND.md#daily-hotel-work) filters arrivals, departures and outstanding balances and connects to UNITY service queues. [Verified stay](GUEST_EXPERIENCE.md#verified-stay) adds a guest card, return QR, online web app manifest and exact-language answers with manager preparation, owner approval and withdrawal. Node 22 npm run verify:release 782/782. Full disposable PostgreSQL 16 regression on Chromium 156 passed 27 groups, 29 migrations and 26 fixtures. WebKit 26.5 --hospitality-pilot passed, including repeated requests, role boundaries, DND, service completion, rating and revoked access. [Hosted CI startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50788204142). Private candidate. No merge, live changes, delivery or charges.

# Accelerated 2–3 · Founder Command and CRM · [Draft #78](https://github.com/margaryanlabs/Atelvian/pull/78)

ALPHA · feature/sovereign-accelerated-command · 4f66f1a from #77 a0cb61f. [Work by stage](FOUNDER_SOVEREIGN.md#working-by-stage) connects aggregate decisions to receipt-specific queues, repeats, reviewed responses and owner handoffs. [Trial management](MERIDIAN.md#trial-management) adds bounded term history and guarded extensions. Node 22 npm run verify:release 779/779. Disposable PostgreSQL 16 (29 migrations and 26 fixtures), command and settings on Chromium 156 and WebKit 26.5, handoff and inbox on Chromium. Covered channel deduplication, withdrawal, extension replay, stale policy and revoked access. [Hosted CI startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50786911218). Private candidate. No merge, live changes, delivery or charges.

# Accelerated 1 · SOV-05 / 16 · [Draft #77](https://github.com/margaryanlabs/Atelvian/pull/77)

ALPHA · feature/sovereign-accelerated-genesis · de5514b from #76 7fc10d9. [GENESIS creation and G23](GENESIS_PROFILES.md#accelerated-creation-and-commercial-review--77) deliver up to six first-version pages and independent commercial evidence. Added the eight-step sequence to COMMERCIAL_EXECUTION_PRIORITY.md. Original requirements remain intact. Node 22.24.0 npm run verify:release 777/777, focused Studio, activation and proposal 22/22. PostgreSQL 16, 29 migrations and 26 fixtures. node scripts/verify-factory-postgres.cjs --activation-pilot passed in Chromium 156 and WPE WebKit 26.5 with synthetic profile, six pages, mismatch corrections, 12 sizes, lock and role checks. Full Chromium harness passed 26 groups. [Hosted CI startup_failure](https://github.com/margaryanlabs/Atelvian/actions/runs/50785023039). Private candidate. No merge, live changes, delivery or charges.

# P0 · SOV-10 / 22 · [Draft #76](https://github.com/margaryanlabs/Atelvian/pull/76)

feature/sovereign-p0-command-evidence · 378a087 from #75 b4d1d8f. [Founder Command v2](FOUNDER_SOVEREIGN.md#founder-command-evidence) counts current checked requests and separate custodian reports across channels. The earlier v1 response is unchanged. Disable the inbox to suspend the view. Node 22.24.0 verify:release passed 775/775. Chromium 156 and WebKit WPE 27.2 passed 36 viewport checks each, 200% text, duplicate channels, changed review, hold and access revocation on disposable PostgreSQL 16 with 29 migrations and 26 fixtures. P0 remains partial. No merge, production change, external sending or charges.

# P0 · SOV-22 / 24A · [Draft #75](https://github.com/margaryanlabs/Atelvian/pull/75)

feature/sovereign-p0-outcomes · 2b891a4 from #74 1df5028. [Independent reply evidence](FOUNDER_SOVEREIGN.md#independent-reply-evidence) requires a separate custodian role and the exact approval, channel, event time and proof reference. Keep the role unassigned pending external policy approval. Founder history is read-only and limited to 24 recent events for the current check. Node 22.24.0 verify:release passed 773/773. Chromium 156 and WebKit WPE 27.2 passed inbox with synthetic custodial records at 12 sizes and enlarged text. PG16 passed 29 migrations, 26 fixtures and two-cluster recovery with the missing-send probe. P0 remains partial. No merge, production change, external sending or charges.

# P0 · SOV-22 / 24A · [Draft #74](https://github.com/margaryanlabs/Atelvian/pull/74)

feature/sovereign-p0-receipt-writer · 3a787ce from #73 166b7df. [Audited transitions](FOUNDER_SOVEREIGN.md#receipt-writer-boundary) reserve qualification and closure for the generic action. Withdrawals require evidence. Direct event and state writes by the commercial executor are denied. Existing history remains readable. Disable the inbox during incompatible client upgrades. Node 22.24.0 verify:release passed 772/772. Chromium 156 and WPE WebKit 27.2 repeated inbox and handoff with #73 founder restrictions. PostgreSQL 16 passed 28 migrations and 25 fixtures, including the final held-qualification lock in the WebKit handoff run. P0 remains partial. No merge, production change, external sending or charges.

# P0 · SOV-22 / 24A · [Draft #73](https://github.com/margaryanlabs/Atelvian/pull/73)

feature/sovereign-p0-contact-hold · ae40ebb from #72 5ded96e. [Verified objections](FOUNDER_SOVEREIGN.md#verified-mailbox-objection) block email and WhatsApp draft decisions and owner associations across receipts with one normalized email. Receipt withdrawal remains the default. Preserve restricted keys and history if disabling the inbox. Node 22.24.0 verify:release passed 771/771. Chromium 156 and WebKit WPE 27.2 passed inbox and handoff scenarios before the final founder-only lookup restriction. PostgreSQL 16 passed 27 migrations, 24 fixtures including that restriction, and two-cluster recovery with missing-key and missing-hold rollback. The first receipt fault probe encountered the withdrawal foreign key. The corrected probe removes only qualification history. P0 remains partial. No merge, production change, external sending or charges.

# P0 · SOV-22 / 24 / 26 · [Draft #72](https://github.com/margaryanlabs/Atelvian/pull/72)

feature/sovereign-p0-replies · 24e23a910d16a8c3799dc39247073f36d9e9ef24 from #71 27276e5. [Cross-account handoff and complete stack since #59](SOVEREIGN_P0_RESUME.md). Migration 026 and [channel-specific draft decisions](sovereign-22/replies/) with scoped evidence references, revalidation and revocation. No automatic delivery or inferred permission. Disable inboxEnabled to suspend. User-confirmed SOMI scope is information and contacts only. Node 22.24.0 verify:release 769/769. PostgreSQL 16 with 26 migrations and 23 fixtures. Chromium 156 and WebKit WPE 27.2 inbox-pilot passed 72 viewport checks each plus enlarged text, duplicate evidence, concurrent decision, revocation and stale country checks. Two-cluster offline restore passed including withdrawn consent and historical reply quarantine (3144 ms restore and checks, synthetic only). Hosted checks still fail before tests. P0 remains partial. No merge, production change, external sending or charges.

# P0 · SOV-22 / 24A / 26 · [Draft #71](https://github.com/margaryanlabs/Atelvian/pull/71)

feature/sovereign-p0-pool-isolation · 13c1944c9973ca3cbd9e3ef6de7ff7d449761248 from #70 1d5d83c. [Resume and full P0 stack](SOVEREIGN_P0_RESUME.md). Each commercial, budget and intake transaction checks the actual login, memberships, role and private table RLS before business queries. Disable affected features before rotating roles. Independent grant and provider review remain open. Node 22.24.0 verify:release 765/765. PostgreSQL 16 with 25 migrations and 22 fixtures. Five Chromium pilots passed (Flagship, command, inbox, handoff and settings). WebKit WPE 27.2 Flagship passed. Simulated overlapping credentials, schema and column grants, and unforced RLS blocked. Hosted checks still fail before tests. P0 remains partial. No merge, production change, external sending or charges.

# P0 · SOV-22 / 24 · [Draft #70](https://github.com/margaryanlabs/Atelvian/pull/70)

feature/sovereign-p0-intake-budget · aa99d77903a75717fa3d29d27334fea40da92fa0 from #69 38bc893. Migration 025. [Shared presentation budget](FOUNDER_SOVEREIGN.md#shared-presentation-budget) with explicit operator capacity and trusted source check. Disable presentation to suspend. Keep per-source controls and policy approval separate. Node 22.24.0 verify:release 763/763. PostgreSQL 16 with 25 migrations and 22 fixtures. Chromium and WebKit each passed flagship-pilot with 24 viewport checks, 5 accepted of 12 concurrent synthetic attempts, configuration mismatch, new worker, form 429 and end-to-end request qualification. P0 remains partial. No merge, production change, external sending or charges.

# P0 · SOV-10 / 16 / 22 · [Draft #69](https://github.com/margaryanlabs/Atelvian/pull/69)

feature/sovereign-p0-command · 33ecddd1f060dd1eb4f05204c1ee0476d6520891 from #68 cbb6c4f. [Founder Command](sovereign-10/command/) at /studio/command. Founder-only aggregate of non-withdrawn receipt states, reviews, AM exclusions and effective plan deadlines. No customer identifiers, payment or delivery estimates. Disable inboxEnabled to remove access. Node 22.24.0 verify:release 760/760. Chromium 156 and WebKit WPE 27.2 command-pilot passed 24 sizes each plus enlarged text, repeated leads, scope, expiry, suspension, withdrawal and founder revocation. PostgreSQL 16 with 24 migrations and 21 fixtures each. P0 remains partial. No merge, production change, external sending or charges.

# P0 · SOV-23 / 05 · G21 · [Draft #68](https://github.com/margaryanlabs/Atelvian/pull/68)

feature/sovereign-p0-information · 5e620d151b5594f4cd8c3a5ea139bd6d942c7fae from #67 24a23af. User confirmed SOMI [information and contacts only](sovereign-23/information/). New private projection requires fresh approval, server selection, both reviewed contacts and scoped images. Revoke before changing mode. Prior inquiry, reservation, payment and delivery work stays deferred for SOMI. No real tenant bound, no Somiinn changes. Node 22.24.0 verify:release 756/756. Chromium 156 and WebKit WPE 27.2 information-pilot passed 12 sizes each plus enlarged text, conflicting inquiry denial, role isolation, contact withdrawal and revocation. PostgreSQL 16 with 24 migrations and 21 fixtures each. P0 remains partial. No merge, production change, external sending or charges.

# P0 · SOV-05 / 07 / 08 / 23 / 26 · [Draft #67](https://github.com/margaryanlabs/Atelvian/pull/67)

feature/sovereign-p0-webkit · ae04de46b71293f9d9a55548e6a669c58f44c4d4 from #66 3c1624c. [Cross-engine QA](sovereign-26/p0-browser/) now runs serially. Explicit browser selection and isolated volume cleanup. Omit FACTORY_BROWSER to retain Chromium. User confirmed SOMI may show information and contacts only. No inquiry, booking, payment or outbound messaging for SOMI. Node 22.24.0 verify:release 754/754, 431 modules. All nine scenarios individually passed in WebKit WPE 27.2 with disposable PostgreSQL 16 (24 migrations and 21 fixtures each) after temporary disk pressure and correcting the saveData fixture. Chromium 156 settings passed, unchanged anonymous volume count. Physical device and live identity checks remain open. P0 remains partial. No merge, production change, external sending or charges.

# P0 · SOV-10 / 22 / 24 · [Draft #66](https://github.com/margaryanlabs/Atelvian/pull/66)

feature/sovereign-p0-consent · 19a39e45a17fe14c67a7158b4da4d6d3064e37be from #65 2ba1805. Migration 024, [founder receipt withdrawal](sovereign-22/consent/), atomic proof reference and isolated custodian clearance of name, hotel and email. Disable inbox and remove custodian grants to suspend. No erasure of historical backups or related records. Policy and identity verification remain external. Node 22.24.0 verify:release 752/752. PostgreSQL 16 with 24 migrations and 21 fixtures. TLS Chromium 60 inbox and 24 handoff viewport checks, stale decisions, receipt replay, independent sibling and suspended association. Two-cluster restore and quarantine passed (2412 ms for restore and checks on synthetic records). P0 remains partial. No merge, production change, external sending or charges.

# P0 · SOV-02 / 10 / 22 · [Draft #65](https://github.com/margaryanlabs/Atelvian/pull/65)

feature/sovereign-p0-flagship-intake · 3d2709c61e8a93ec718f01b389a1e92142a94caf from #64 df4d6ff. Opt-in presentation form with separate writer, native HTTPS Origin fix and idempotent retry after ambiguous save. Remove presentation to disable without affecting the private inbox. Node 22.24.0 verify:release 750/750. PostgreSQL 16 with 23 migrations and 20 fixtures. Local TLS Chromium [Flagship](sovereign-22/flagship/) pricing → 429 → 201 → founder qualification, 24 viewport checks, replay, consent, isolation, remount and disable. Three-hotel onboarding passed with local SDK responses. P0 remains partial. No merge, production change, external sending or charges.

# P0 · SOV-24 / 10 / 22 / 16 · [Draft #64](https://github.com/margaryanlabs/Atelvian/pull/64)

feature/sovereign-p0-commercial-recovery · b496803 from #63 631ae40. Two-cluster [commercial quarantine](RECOVERY.md#commercial-quarantine-after-023) includes receipt correction, post-snapshot withdrawal, owner unlink and suspension. Recovery script only. No live database change. Node 22.24.0 npm run verify:release 748/748. ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE node scripts/verify-recovery.mjs passed with 23 migrations and 20 fixtures on each PostgreSQL 16 cluster. Five fault cases rolled back. Repeat hold preserved evidence. Restore and checks 3039 ms in this run, no production RTO inferred. Discard the disposable clusters to roll back. P0 remains partial. No merge, production change, external sending or charges.

# P0 · G12 / G21 / SOV-08 / 23 · [Draft #63](https://github.com/margaryanlabs/Atelvian/pull/63)

feature/sovereign-p0-inquiry · dfe4203 from #62 e9253fb. Private [inquiry rehearsal](GENESIS_PROFILES.md#g12-and-g21-private-inquiry-rehearsal) for explicitly selected fictional properties. Owner, current release, room, approved email and plan gates. No message or guest record. SOMI unchanged, real pilot still blocked on owner-approved scope. Node 22.24.0 npm run verify:release 748/748. PostgreSQL 16, 23 migrations and 20 fixtures in each of --inquiry-pilot and --handoff-pilot. [Chromium EN/RU](sovereign-23/inquiry) 36 + 24 viewport checks. Fixed the zero-height photo and date field decoration, verified at three widths. Remove inquiryRehearsals to disable. P0 remains partial. No merge, production change, external sending or charges.

# P0 · SOV-16 / 10 / 24A · [Draft #62](https://github.com/margaryanlabs/Atelvian/pull/62)

feature/sovereign-p0-plan-settings · 6a9ab44 from #61 6a05fdd. 012 and 021 → [private settings](MERIDIAN.md#studio-plan-settings). Owners and platform can restrict modules and restore their layer. Managers read only. Confirmed trial assignment and suspension are manual. Legacy codes and catalogue offers remain separate. Node 22.24.0 npm run verify:release 744/744. PostgreSQL 16 with 23 migrations and 20 fixtures per run. --settings-pilot and --module-pilot passed. [Chromium](sovereign-16/settings) 36 viewport checks, double text, role boundaries, stale form, rollback, revoked founder. Disable settingsEnabled after restoring any intended restrictions. Somiinn unchanged at 134c461 on read-only recheck. P0 remains partial. No merge, production change, external sending or charges.

# P0 · G19 / G21 / SOV-10 / 22 / 24A · [Draft #61](https://github.com/margaryanlabs/Atelvian/pull/61)

feature/sovereign-p0-handoff · 157e2f3 from #60 e943a5e. 022 reviewed receipt → 023 owner association, [private Publishing and G19](FOUNDER_SOVEREIGN.md#owner-presentation-handoff). Independent owner, approved mailbox and geography, recipient check and current website entitlement required. No delivery, new tenant access or activation. Node 22.24.0 npm run verify:release 739/739. Disposable PostgreSQL 16 --handoff-pilot and --inbox-pilot passed 23 migrations and 20 fixtures each. Chromium 24 + 48 viewport checks, replay, cross-role isolation, consent and offer withdrawal. [Synthetic captures](sovereign-22/handoff). File and database changes are separate. Remove associations and disable inboxEnabled to roll back. P0 remains partial. No merge, production change, external sending or charges.

# P0 · SOV-10 / 22 / 24A · [Draft #60](https://github.com/margaryanlabs/Atelvian/pull/60)

feature/sovereign-p0-provenance · 04f3a15 from #59 f7020aa. 013 receipts → 022 founder review log and [private form](FOUNDER_SOVEREIGN.md#property-checks). Location and method are manual attestations. No verified external document or ownership inferred. Node 22.24.0 npm run verify:release 735/735 with loopback enabled after sandbox EPERM. PostgreSQL 16 --inbox-pilot passed 22 migrations, 19 fixtures, RLS, conflicting corrections, withdrawal, double text and 48 Chromium viewport checks. [Synthetic captures](sovereign-22/review). Disable inboxEnabled to roll back and retain the journal. P0 remains partial. No merge, production change, external sending or charges.

# P0 · [Draft #59](https://github.com/margaryanlabs/Atelvian/pull/59) · cumulative private checkpoint

Resume from `feature/sovereign-p0-inbox` after checking for newer work. Code 6481c28, based on #58 at 4695a31. Seven sequential drafts from d311056 preserve the approved overlay above 631a422. The remote branch tip also contains this handoff. No merges or deployments.

| PR | Code | Private outcome |
| --- | --- | --- |
| #53 | 72f660a | Native sign-in fix and three isolated owners |
| #54 | c0b8893 | Account-bound team grants, cancellation and revocation |
| #55 | cfe3841 | Two-cluster PostgreSQL recovery and quarantine |
| #56 | acc7e1a | Prepared session timing independent of operator approval |
| #57 | 3a7a6f6 | Hotel Journal with permission-aware candidate and restore |
| #58 | f1b03c1 | MERIDIAN restrictions, dependencies and rollback |
| #59 | 6481c28 | [Presentation inbox](FOUNDER_SOVEREIGN.md#p0--private-inbound-review--59), grouped review and local reply draft |

732 tests passed. Latest two isolated runs applied 21 migrations and 18 fixtures each. Hosted startup_failure remains unresolved. [Ledger](DEVELOPMENT_LEDGER.md) has per-stage commands and limitations. P0 is partial. See [registry](TASK_REGISTRY.md) for the original acceptance gates and deferred tasks.

# P0 · [Draft #58](https://github.com/margaryanlabs/Atelvian/pull/58)

feature/sovereign-p0-module-controls · f1b03c1 from #57 f50cd7c. MERIDIAN v1 policy restrictions, rollback and revalidation under existing executor boundaries. Local release 727/727. 21 migrations and 18 fixtures. Hosted CI startup_failure. See [contract and assumptions](MERIDIAN.md#sov-16--module-controls-v1--candidate-021). No new catalogue or commercial activation approved.

# P0 · [Draft #57](https://github.com/margaryanlabs/Atelvian/pull/57)

feature/sovereign-p0-room-gallery · 3a7a6f6 from #56 2cff077. Private [Hotel Journal](ARCHITECT.md#hotel-journal) verified in disposable Studio. Review the [desktop and mobile comparisons](VISUAL_ACCEPTANCE.md#p0--hotel-journal--57). 724 native tests. Hosted Actions failed at startup. Keep human timing, real identity, approved publication, contact delivery and independent hardware gates open.

# P0 · [Draft #56](https://github.com/margaryanlabs/Atelvian/pull/56)

feature/sovereign-p0-timing · acc7e1a from #55 f03c5a1. Private prepared session measurement at G20, separate from independent approval. Three fictional properties generated, edited and reviewed via the disposable Studio pilot. 722 native tests and two-cluster recovery passed. Hosted startup and human timing remain open.

# P0 · [Draft #55](https://github.com/margaryanlabs/Atelvian/pull/55)

feature/sovereign-p0-recovery · cfe3841 from #54 026e681. [Two-cluster PostgreSQL recovery](RECOVERY.md#sov-24--disposable-recovery-rehearsal) passed with synthetic data, as did 718 native tests. Hosted startup failed. No live backup, deployment or commercial launch. Preserve #53–54 private identity and role gates.

# P0 · [Draft #54](https://github.com/margaryanlabs/Atelvian/pull/54)

feature/sovereign-p0-access from #53 a16c11a · code c0b8893. Owner-issued [hotel invitations](IDENTITY_ACCESS_I.md#private-studio-hotel-access-v1--54), explicit recipient review, membership revocation and audit. Private opt-in only. 718/718 native, isolated PostgreSQL 19 migrations + 16 fixtures, TLS pilot and full GENESIS passed. Hosted startup still blocked. See [registry](TASK_REGISTRY.md) and latest ledger for remaining gates.

# Commercial P0 · [Draft #53](https://github.com/margaryanlabs/Atelvian/pull/53)

Resume feature/sovereign-p0-identity at its fetched head. Parent #52 → d311056 → implementation 72f660a. [Commercial order](COMMERCIAL_EXECUTION_PRIORITY.md) supersedes earlier sequencing. [Registry](TASK_REGISTRY.md#p0p3-reconciliation--53) preserves the original scope.

SOV-05 / 24A · Chromium form sign-in repaired. Three isolated projects created through TLS Studio, PostgreSQL and locked SDK with synthetic responses. 715 native, 4811 public Chromium, 18 migrations, 15 fixtures. Hosted startup failed before jobs. Operator time, actual identity provider and release remain unverified.

# PROJECT SOVEREIGN · Flagship

## Current implementation · [Draft #52](https://github.com/margaryanlabs/Atelvian/pull/52)

ALPHA SOV-08 · feature/sovereign-design-library from #51 at 38302c3. Preserve #24–51 and owner amendments. Fetch the exact remote head.

* [Design Library](ARCHITECT.md#design-library) at a049345, 6d21208, 1d171b9 and e93f484. Studio → Design studio → Library. Choose a page opening and site-wide navigation, compare with the guide, then review and confirm as a covered owner. Existing arrangements and automatic behavior remain available. G22 can restore a navigation-only change. The generic editor retains Library-specific selections. No new dependency, migration or platform publication.
* [125 screenshots and seven logs](VISUAL_ACCEPTANCE.md#design-library). Node 22 release 714/714, targeted 44/44 and Python media 4/4. The 864 data combinations and 144 + 24 Chromium cases have different scopes. Three Studio hotels, public Chromium 4811/4811 and 180 cover selections. Full GENESIS, Cinema and Design Library each passed in a separate disposable PostgreSQL cluster with 18 migrations and 15 fixtures. Three original G21 candidate pages and the base stylesheet matched 38302c3.
* [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50718630797) at e93f484 returned startup_failure with zero jobs. Cause unconfirmed. WebKit, physical Fold testing and independent design and operational reviews remain open.
* Next · SOV-08 rooms and galleries. Reuse the G11 rooms and feature sections, G12 inventory and gallery projections, approved subject deduplication, G13 operational guide and SOV-07 motion. Preserve room capacity and rates, booking boundaries, owner decisions, G21 candidate evidence and G22 recovery. The targets remain eight room and eight gallery treatments. Keep story, services, booking, motion, type, platform authoring and collection publication in scope. SOV-09 seasonal scheduling, SOV-10, SOV-24A and optional G24 remain separate.

## Parent implementation · [Draft #51](https://github.com/margaryanlabs/Atelvian/pull/51)

ALPHA SOV-07 · feature/sovereign-cinematic from #50 at 071ba3e. Preserve #24–50 and owner amendments. Fetch the exact remote head.

* [Private Cinema](ARCHITECT.md#private-cinema) at e9c757e, 6a6d329, ff4bb90 and b37c284. Studio → Design studio → Cinema. Select a page, distinct rooms chapter or localized guide. Optional one-pass playback, pause, replay, full screen, keyboard controls and a complete static document. G12 and G13 supply the content and approved images. No draft write, new library, public effect, commercial privilege or G21 stylesheet change.
* [60 captures and six logs](VISUAL_ACCEPTANCE.md#private-cinema). Node 22 release 708/708, focused ARCHITECT and Cinema 17/17, media 4/4. Three Studio hotels, public Chromium 4811/4811, 180 cover selections. The V1 pilot and full GENESIS regression use separate disposable PostgreSQL clusters, each with 18 migrations and 15 fixtures. Twelve viewport sizes, 24 room-title checks, 200% text, no-script navigation and revoked permissions.
* [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50716650094) at b37c284 returned startup_failure with zero jobs. Cause unconfirmed. WebKit, real Fold devices, motion comfort and independent design and operational acceptance remain open.
* Next · SOV-08 Design Library. Audit the existing theme manifest, component selection and SOV-07 treatments against the full component targets before adding compatible variants. Start with website openings and navigation. Preserve G12, G13, G21 fingerprints, G22 recovery, explicit operator approval and the paired, Cinema and static views. Keep platform publication, SOV-09 seasonal return, SOV-10 permissions, SOV-24A controls and optional G24 separate.

## Parent implementation · [Draft #50](https://github.com/margaryanlabs/Atelvian/pull/50)

ALPHA SOV-06 · ARCHITECT · feature/sovereign-architect-transitions from #49 at 1d613e9. Preserve #24–49 and owner amendments. Fetch the exact remote head.

* [Approved collection transitions](ARCHITECT.md#approve-an-additional-collection) at c9f9096, 43123d4, 8bdb3cf and 2bc6d33. A private operator grants one additional recipe for an exact profile. The current owner can switch the website and guest guide in one private draft after checking MERIDIAN coverage. G22 can return to the original with a valid profile even if alternate permission lapses. Pages, rates, stays, G03 selection, billing and invitations remain independent.
* [49 screenshots and eight logs](VISUAL_ACCEPTANCE.md#architect-approved-collections). Node 22 release 704/704, focused tests 36/36 and media 4/4. Chromium on three Studio properties. The V1 pilot and full isolated PostgreSQL run cover 18 migrations, 15 fixtures, 12 viewport sizes, interrupted audit, competing withdrawal, denied replay, alternate withdrawal and recovery with and without the original hero. No new dependency or migration.
* Public Chromium passed 4811/4811 on repeat. The first run missed 12 Signature selections at 412 and 1440 px. An independent cover test passed 180 selections. Additional reload and navigation checks did not reproduce the issue. [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50656295410) at 8bdb3cf returned startup_failure with zero jobs. Both causes remain unconfirmed. WebKit, hardware, motion comfort and independent visual and operational acceptance remain open.
* Next · SOV-07 Cinematic Engine. Reuse the SOV-06 manifest and existing G12, G13 and ARCHITECT motion. Verify a private scene with reduced motion, static fallback, approved image focus and narrow-screen performance before expanding. Preserve G21 stylesheet fingerprints and the full SOV-08 library, SOV-09 scheduling, SOV-10 permissions, SOV-24A controls and optional G24 scope. Do not infer live privileges or installed Markarian engines.

## Parent implementation · [Draft #49](https://github.com/margaryanlabs/Atelvian/pull/49)

ALPHA SOV-06 · ARCHITECT · feature/sovereign-architect from #48 at 9c34f05. Preserve #24–48 and owner amendments. Fetch the current draft head.

* [Hotel Design Studio](ARCHITECT.md) at db0d53a, 4fb6c4b and 096a445. Open Studio → Design studio. Manifest v1 compiles all twelve existing collections. One in-memory SiteSpec powers both the website and guest guide. Review a layout against the saved page. A covered owner can append a private version with an audit record. An active bound profile permits trying other collections only. An unbound draft also permits an eligible collection change. G22 restores a prior design as a new version.
* [70 screenshots and four logs](VISUAL_ACCEPTANCE.md#architect-design-studio). Node 22 release 700/700, focused 20/20, media 4/4, public Chromium 4811/4811. Separate cover test passed 180 selections at 344×882. Three Studio hotels, 12 sizes, four guide languages and 36 collection / layout projections. Disposable PostgreSQL passed 18 migrations, 15 fixtures and TLS scenarios including concurrent saves, stale decisions and recovery. No changes to stays, billing or release authority.
* [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50654485433) at 096a445 returned startup_failure with zero jobs. Cause unconfirmed. WebKit, hardware, independent design review and operational acceptance remain open.
* Next P0 · SOV-06 ARCHITECT. Handle collection changes for a hotel with a bound approved profile. Inspect G03 profile selection, the current collection check in factory-profiles, G12 copy approval, G21 evidence and G22 recovery. Require a compatible approved target, owner review, current authority and safe recovery across the profile file and the versioned draft. Test interrupted writes, concurrent profile changes and revoked access. Keep collection publishing, Intelligent Architect and seasonal scheduling separate. Preserve G24 optional AI, SOV-10 and SOV-24A.

## Parent implementation · [Draft #48](https://github.com/margaryanlabs/Atelvian/pull/48)

ALPHA SOV-05 · GENESIS Factory · feature/sovereign-factory-activation from #47 at 4afecae. Fetch the exact branch head. Preserve #24–47 and owner amendments at 1e103bb.

* G23 [Private activation](GENESIS_PROFILES.md#g23-private-activation) at 4a5df4a, 50871ff and 21d48e3. Owner overview → Activation. Free preview registration, assigned plan and limits, local expiry, module coverage and independent operator checks. Studio requires an active private profile and current owner role. It cannot assign a plan, accept an offer, collect payment, provision access or release a site.
* [71 new images and three logs](VISUAL_ACCEPTANCE.md#genesis-private-activation), plus seven G22 comparison frames. Node 22 release 693/693, targeted 12/12, Python media 4/4. Disposable PostgreSQL with 18 migrations and 15 fixtures, 12 Chromium sizes and three Studio hotels. Public Chromium passed 4811/4811 on repeat after six initial 344px Signature failures. A separate 180-click cover run passed. Cause unconfirmed. [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50623593477) at 21d48e3 returned startup_failure with zero jobs. WebKit, physical devices, timed operator review and independent acceptance remain open.
* Next P0 · SOV-06 ARCHITECT. Inspect the twelve existing collection recipes, design-engine, studio-theme-css, architect and architect-studio. Reuse the current tokens, SiteSpec, G11 sections and G12/G13 projections for a versioned theme manifest and compatibility checks. Verify web and guest previews without changes to stays, billing or publication. Keep G24 optional AI later, the G20 acceptance gates, SOV-10 founder authority and SOV-24A shared controls separate. No provider or live activation.

## Parent implementation · [Draft #47](https://github.com/margaryanlabs/Atelvian/pull/47)

ALPHA SOV-05 · GENESIS Factory · feature/sovereign-factory-history from #46 at 7754879. Fetch the exact branch head. Preserve #24–46 and owner amendments at 1e103bb.

* G22 [Website history](GENESIS_PROFILES.md#g22-website-history) at 20f0aa1, 1c433af and fd95692. Open Website history from Studio or Owner overview → Digital property. Owners can browse all saved versions, compare pages and sections, preview and explicitly restore a changed version as a new private draft. Original drafts remain available. Recheck G12 and G20. G21 links stay bound to the old version. No new migrations, dependencies, grants, activation or public release.
* [63 screenshots and two logs](VISUAL_ACCEPTANCE.md#genesis-website-history). Local Node 22 release 685/685, Python media 4/4, public Chromium 4811/4811. Three synthetic hotels. Disposable PostgreSQL with 18 migrations, 15 fixtures and 12 viewport sizes. [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50621087930) at fd95692 returned startup_failure with zero jobs. Physical devices, WebKit, independent visual review and real operator acceptance remain open.
* G23 Activation next. Reuse MERIDIAN, migrations 012 and 014, persistent billing.get and billing.enroll, founder entitlement controls and the existing claim flow. Verify current owner authority, invitation status, entitlement boundaries and audit before exposing any private activation decision. Keep enrollment distinct from payment, provisioning and release. Test role loss, stale versions, repeated requests and tenant isolation in the disposable harness. Preserve G24 optional AI, SOV-13 and SOV-24A. No production activation, payments or deployment.

## Parent implementation · [Draft #46](https://github.com/margaryanlabs/Atelvian/pull/46)

ALPHA SOV-05 · GENESIS Factory · feature/sovereign-factory-publishing from #45 at 233293b. Fetch the exact branch head. Preserve #24–45 and owner amendments at 1e103bb.

* G21 [Private publishing](GENESIS_PROFILES.md#g21-private-publishing) at 223763c, f447222, 674304c and 85f1966. In an enabled hotel use Owner overview or Quality review → Publishing. Authorized owners can stage, inspect and revoke a private version. A stale link, changed scope, missing evidence or expired invitation closes access. The operator supplies independent attestations. No public routing, DNS, service calls, activation, billing or release authority.
* [66 screenshots and two logs](VISUAL_ACCEPTANCE.md#genesis-private-publishing). Node 22 release 675/675, targeted 35/35, Python media 4/4, public Chromium 4811/4811. Three studio hotels, 12 sizes in isolated PostgreSQL, 18 migrations and 15 fixtures. [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50619071760) on 674304c returned startup_failure with zero jobs. Real devices, WebKit, timed operator acceptance and independent real-world verification are open.
* G22 Versions and rollback next. Review foundation.restoreDraft, the RLS-backed site_versions history and bridge_save_draft, the G16 twelve-version summary and the separate G03 working-profile journal. Compare a selected saved site against the current version and restore it as a new version after an explicit owner decision. Test concurrent saves, tenant isolation, lost permissions and stale release links. Preserve G12 approvals, G20 scope, G21 revocation and the distinct G23 activation, G24 optional AI and SOV-13 work. No automatic release or public deployment.

## Parent implementation · [Draft #45](https://github.com/margaryanlabs/Atelvian/pull/45)

ALPHA SOV-05 · GENESIS Factory · feature/sovereign-factory-qa from #44 at 6236ab3. Fetch the exact branch head. Preserve #24–44 and owner amendments at 1e103bb.

* G20 [Hotel quality review](GENESIS_PROFILES.md#g20-hotel-quality-review) at 33ea8a9, 65b0b87 and ee6b128. Open Review draft → Quality review or use the owner overview. Read-only studio findings, approved sources, language coverage and a separately scoped operator record. Withdrawing a source or changing the version invalidates the associated observations. No permission, deployment or activation changes.
* [50 screenshots and two logs](VISUAL_ACCEPTANCE.md#genesis-hotel-quality-review). Local Node 22 release 667/667, Python media 4/4, public Chromium 4811/4811. Three studio hotels, 12 viewport sizes in the disposable PostgreSQL suite, 18 migrations and 15 fixtures. [GitHub Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50597298230) on ee6b128 returned startup_failure with zero jobs. Independent visual and hardware acceptance, WebKit and a real prepared-assets session under 15 minutes remain open.
* G21 Publishing next. Inspect the owner-only simulatePublish in foundation.mjs, Growth Passport readiness, G12 reviewed composition, G20 findings and the #28 invitation lifecycle. Keep local simulation separate from release authority. Scope a private release candidate to the exact hotel and version. Require independent owner, domain, content, rights and booking evidence. Verify expiry, revocation, stale versions and tenant isolation. Keep public release, real delivery and deployment disabled. Retain G22 recovery, G23 activation, G24 optional AI and SOV-13.

## Parent implementation · [Draft #44](https://github.com/margaryanlabs/Atelvian/pull/44)

ALPHA SOV-05 · GENESIS Factory · feature/sovereign-factory-proposal from #43 at 3c3b8da. Fetch the exact branch head. Preserve #24–43 and owner amendments at 1e103bb.

* G19 [Private hotel proposal](GENESIS_PROFILES.md#g19-private-hotel-proposal) at bc8ae09, 90a68c7 and f33e421. EN/RU owner terms use explicit offer prices and a separate, issuance-bound per-language permission. Public USD comparison, operating currency, G18 inputs and entitlements remain independent. No acceptance, outreach, payment, provider call or activation.
* [37 screenshots and two logs](VISUAL_ACCEPTANCE.md#genesis-private-hotel-proposal). Node 22 release 657/657, Python 4/4, public Chromium 4811/4811, three studio hotels and twelve viewport sizes. Disposable PostgreSQL 18 migrations and 15 fixtures. [GitHub Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50593979383) on f33e421 returned startup_failure with zero jobs. Hardware and operator acceptance remain open.
* G20 QA next. Reuse inspectSite, the studio structural review, G12 page approvals, profile permissions, G14 access checks and the existing Chromium and disposable PostgreSQL harnesses. Consolidate per-hotel checks with actionable links. Separate automated checks from visual approval, rights, timed operator review and recipient eligibility. Retain the under-15-minute prepared-assets target and four device classes, G21–24 and SOV-13. Do not publish or activate.

## Parent implementation · [Draft #43](https://github.com/margaryanlabs/Atelvian/pull/43)

ALPHA SOV-05 · GENESIS Factory · feature/sovereign-factory-scenarios from #42 at 7450feb. Fetch the exact branch head. Preserve #24–42 and owner amendments at 1e103bb.

* G18 [Scenario Simulator](GENESIS_PROFILES.md#g18-scenario-simulator) at 414662b, 4093e06 and c1cab2a. Private comparison from G17 costs or a separate 30-day hotel plan. Defaults follow L16. Includes owner-set bounds, inverse margins, coincident shifts, setup-inclusive recovery threshold and monthly payback. No saved scenario, attribution joins, new provider calls, permissions, schema or pricing changes.
* [36 images and two logs](VISUAL_ACCEPTANCE.md#genesis-scenario-simulator). Node 22 release 649/649, media 4/4, public Chromium 4811/4811, three studio projects, twelve viewport sizes and isolated PostgreSQL with 18 migrations and 15 fixtures. [Hosted CI](https://github.com/margaryanlabs/Atelvian/actions/runs/50589583577) on c1cab2a returned startup_failure with zero jobs. Physical devices, WebKit and independent operator acceptance remain open.
* G19 Proposal next. Review private-collection/hotels.mjs offer validation, public-offers.mjs, commercial-guidance.mjs and the G14 owner access boundary. Keep approved hotel terms separate from proposed public USD pricing, G18 assumptions and entitlements. Preserve profile grants, expiry and withdrawal. No automatic sending, publication, payment or activation. Preserve G20–24 and SOV-13.

## Parent implementation · [Draft #42](https://github.com/margaryanlabs/Atelvian/pull/42)

ALPHA SOV-05 · GENESIS Factory · feature/sovereign-factory-revenue from #41 at 60d85c3. Fetch the exact branch head. Preserve #24–41 and owner amendments at 1e103bb.

* G17 [Revenue Intelligence](GENESIS_PROFILES.md#g17-revenue-intelligence) at de12169, b0e2980 and e87113d. Private owner reports use complete scoped arrival groups, channel mix, separate service totals and explicit direct costs. The [PROMPTENCE adapter](PROMPTENCE_INTEGRATION.md#g17--paid-performance-in-42) adds aggregatePaidAiPerformance and four upstream cases at b43e2d2. No provider spending, accounting recognition, new permissions or production writes.
* [57 screenshots and two logs](VISUAL_ACCEPTANCE.md#genesis-revenue-intelligence). Node 22 release 642/642 including 91 ported tests, media 4/4, public Chromium 4811/4811, three studio hotels and isolated PostgreSQL including 501 extra requests. [Hosted CI](https://github.com/margaryanlabs/Atelvian/actions/runs/50569845836) on e87113d returned startup_failure with zero jobs.
* G18 Scenario Simulator next. Reuse directContribution, economicsSensitivity, scenarioComparison, G17 owner totals and the paid evidence boundary. Preserve L07 and L16 formula parity. Apply conservative, base and optimistic labels according to the margin direction. Keep missing costs, currency, dates and uncertainty explicit. Separate estimates from receipts and verified outcomes. Preserve G19–24 and SOV-13.

## Parent implementation · [Draft #41](https://github.com/margaryanlabs/Atelvian/pull/41)

ALPHA SOV-05 · GENESIS Factory · feature/sovereign-factory-growth from #40 at 89bf162. Fetch the exact branch head. Preserve #24–40 and owner amendments at 1e103bb.

* G16 [Growth Observatory](GENESIS_PROFILES.md#g16-growth-observatory) at cb8e63c, 382d88a and c98eb42. Five private studio views, RLS-backed draft changes and matched offline monitoring. The [PROMPTENCE port](PROMPTENCE_INTEGRATION.md) reuses two more pure modules and ten original tests from b43e2d2. No provider calls, verified customer data, public release or new database grants.
* [43 images and two logs](VISUAL_ACCEPTANCE.md#genesis-growth-observatory). Node 22 release 628/628 including 87 ported tests, media 4/4, public Chromium 4811/4811, three studio projects and isolated PostgreSQL. [Hosted run](https://github.com/margaryanlabs/Atelvian/actions/runs/50566669529) on c98eb42 returned startup_failure with zero jobs.
* G17 Revenue next. Reuse revenue.mjs, distribution.mjs, hotel-acquisition-economics.mjs, owner snapshot and existing scenario formulas. Check which fields the persistent ledger actually supplies. Preserve unknown channels, attribution, dates, currency, guest privacy and owner-only authorization. Separate booking value, receipts, recognized revenue and estimates. Keep G18 scenarios, G19–24, SOV-13 and operator acceptance open.

## Parent implementation · [Draft #40](https://github.com/margaryanlabs/Atelvian/pull/40)

ALPHA SOV-05 · GENESIS Factory · feature/sovereign-factory-staff from #39 at a74c873. Fetch the exact branch head. Preserve #24–39 and owner amendments at 1e103bb.

* G15 [staff workspace](GENESIS_PROFILES.md#g15-staff-workspace) from 797320e, e7c6915 and 14928ba. Read-only studio queue, scoped UNITY coordination and individual assignments, department filters, FLOW actions and guest feedback. Preserve the same-origin form fix. No schema or permission changes.
* [43 screenshots and TLS logs](VISUAL_ACCEPTANCE.md#genesis-staff-workspace). Node 22 release 613/613, media 4/4, public Chromium 4811/4811, three studio projects and isolated PostgreSQL. [Hosted CI](https://github.com/margaryanlabs/Atelvian/actions/runs/50562260865) returned startup_failure with zero jobs.
* G16 next. Extend the existing private growth report, Growth Passport, ownerActions and offline PROMPTENCE port. Check the #29–30 implementation and PROMPTENCE_INTEGRATION before adding missing hotel-specific observations or action history. Preserve source provenance, authorization and unavailable metrics. Keep G17 economics and SOV-13 runtime acceptance distinct.

## Parent implementation · [Draft #39](https://github.com/margaryanlabs/Atelvian/pull/39)

ALPHA SOV-05 · GENESIS Factory · feature/sovereign-factory-owner from #38 at eac3e28. Fetch the exact branch head. Preserve #24–38 and owner amendments at 1e103bb.

* G14 [private owner overview](GENESIS_PROFILES.md#g14-private-owner-overview) from 9c65b09, 48573a5 and 9d85249. Owner-only operational snapshot, status-filtered reservation ledger and digital property review. Confirmed balances cover the latest 500 entries at most. Keep the existing growth report independent. Read only, English studio, no new grants or migrations.
* [42 images and TLS run](VISUAL_ACCEPTANCE.md#genesis-private-owner-overview). Node 22 release 608/608, media 4/4, public Chromium 4811/4811, three fictional studio projects and disposable PostgreSQL. [Hosted CI](https://github.com/margaryanlabs/Atelvian/actions/runs/50520558296) returned startup_failure with zero jobs.
* G15 next. Reuse UNITY team workspace and FLOW transitions. Preserve the distinction between property management and assigned tasks. Restrict the studio view to authorized project material. Keep owner finances and guest credentials out of team projections. Preserve SOV-13 and SOV-24A ownership. Recheck G14 with FACTORY_OWNER_QA on the disposable verifier.

## Parent implementation · [Draft #38](https://github.com/margaryanlabs/Atelvian/pull/38)

ALPHA SOV-05 · GENESIS Factory · feature/sovereign-factory-guest from #37 at 79ab0dc. Fetch the exact branch head. Preserve #24–37 and owner amendments at 1e103bb.

* G13 [private guest guide](GENESIS_PROFILES.md#g13-private-guest-guide) from 37fc005, bbfca9b and 5888616. EN/RU/KA/HY controls, reviewed EN/RU hotel facts, local questions, dining, service terms and contact. No public stay, QR, guest dispatch, third-party model or database migration.
* [42 images and TLS run](VISUAL_ACCEPTANCE.md#genesis-private-guest-guide). Local Node 603/603, media 4/4, public Chromium 4811/4811, three synthetic hotels, four locales and disposable PostgreSQL. [Hosted run](https://github.com/margaryanlabs/Atelvian/actions/runs/50519011610) stopped at startup with zero jobs.
* G14 next. Build the private owner view from authorized hotel, SiteSpec, profile and existing owner report. Reuse owner-command presentation where suitable. Keep owner-experience scenarios out of property data. The project list allows managers too. Verify role-specific scope before displaying financial or operational data. Preserve G15, SOV-12 and SOV-24A.

## Parent implementation · [Draft #37](https://github.com/margaryanlabs/Atelvian/pull/37)

ALPHA SOV-05 · GENESIS Factory · feature/sovereign-factory-website from #36 at 9a5696e. Fetch the exact branch head. Preserve #24–36 and owner amendments at 1e103bb.

* G12 [private hotel website](GENESIS_PROFILES.md#g12-private-hotel-website) from 4c5c4ac, 83aa128 and fdbaadf. Uses ordered G11 sections, private inventory, optional version-bound page review and current source permissions. Keep the operator record with the protected profile file. No publication or external booking.
* [38 images and TLS run](VISUAL_ACCEPTANCE.md#genesis-private-hotel-website). Local release 599/599, media 4/4, public Chromium 4811/4811, 12 collections, three synthetic hotels and isolated PostgreSQL. [Hosted run](https://github.com/margaryanlabs/Atelvian/actions/runs/50517840351) returned startup_failure with no jobs.
* G13 next. Reuse approved property facts, guest presentation and collection styling for a private guest journey. Keep verified stays, QR credentials and staff mutations on the existing authorized paths. Preserve SOV-12 ownership and the SOV-24A boundary.

## Parent implementation · [Draft #36](https://github.com/margaryanlabs/Atelvian/pull/36)

ALPHA SOV-05 · GENESIS Factory · feature/sovereign-factory-sections from #35 at 2e13996. Fetch the current branch head. Keep the full #24–35 history and owner amendments at 1e103bb.

* bc41b2f and da55718 add [G11 private section authoring](GENESIS_PROFILES.md#g11-section-builder). A page keeps its opening and up to 16 additional ordered sections. Eleven types cover authored text, photo passages, questions, internal navigation and current approved profile material. Editing, visibility, order and confirmed removal reuse the site transaction. Previews are transient. Existing v2 pages without sections retain their original shape.
* eca88be records [visual review](VISUAL_ACCEPTANCE.md#genesis-section-builder) and [isolated SQL and Chromium](sovereign-05/sections/postgres-studio.txt). Local release passed 593 tests, media 4, three-property preview matrix and ten versioned operations on one fictional property. Public browser passed 4811 checks on rerun after six transient failures at 1024 px. Focused reruns passed. [Hosted run](https://github.com/margaryanlabs/Atelvian/actions/runs/50483435554) reported startup_failure with zero jobs.
* Next Factory priority is G12 website composition. Keep the approved profile and private selection separate. Do not use an old SiteSpec writer on section-bearing versions. No new migrations, access permissions, public routes, paid services or deployment. Operator and physical-device acceptance remain open.

## Parent implementation · [Draft #35](https://github.com/margaryanlabs/Atelvian/pull/35)

ALPHA SOV-05 · GENESIS Factory · feature/sovereign-factory-content from #34 at 763521e. Implementation through d3069be. Fetch the current branch head for the evidence checkpoint. Preserve the #24–34 lineage, including the owner amendments at 1e103bb.

* a7be974 adds independent, pending authorizations for original hotel stories and room descriptions. Amenities have stable positions, distinct names and matching guest terms per language. A room rename or removal blocks handoff of stale category material. Unused extensions leave prior draft projections intact.
* 37fd85e and d3069be cover [content editing, private review and restoration](GENESIS_PROFILES.md#hotel-content-and-identity). Localized hotel and room copy, amenities, a complete WebP mark and scoped category imagery pass through the existing projection, version comparison and decision logic. Selection stays private. Existing saved pages, guest content, rates, offers, grants and publication are unchanged.
* [49 captures](VISUAL_ACCEPTANCE.md#genesis-hotel-content) include the first and final compositions across seven dimensions. [Isolated PostgreSQL and Chromium](sovereign-05/content/postgres-studio.txt) exercised three synthetic actors, 12 changes, restoration from revision 15 to 5 and denial of the superseded photo. Local Node 22.24.0 release 584/584, media 4/4, three-property studio matrix and public Chromium 4811 checks. [Actions 50478856949](https://github.com/margaryanlabs/Atelvian/actions/runs/50478856949) on d3069be ended with startup_failure before any job started. WebKit, physical devices, real identities and owner acceptance remain open.

## Parent implementation · [Draft #34](https://github.com/margaryanlabs/Atelvian/pull/34)

ALPHA SOV-05 · GENESIS Factory · feature/sovereign-factory-adoption from #33 at 1883658. Implementation through a47709d. Fetch the remote head for the evidence checkpoint. Retain the SOV-02 and SOV-12 directives in 1e103bb and the full #24–33 lineage.

* 0c29b03 and 1971be8 share offline projection checks with a property-scoped working version selector. It requires an independent reviewer, an exact current submission and verified evidence. Each decision records the reason, time, authenticated actor and previous checksum.
* 55c2168 and 3ac19b5 connect [private adoption and rollback](GENESIS_PROFILES.md#private-adoption-and-rollback) to staff sessions, authorized current hotel and site reads and the new Profile versions screen. Reviewers can compare changes, restore the previous eligible selection or return to the original profile. No active profile, SiteSpec, invitation or publication changes.
* a47709d guards withdrawal and partial recovery. The decision journal is local trusted storage. It cannot detect full replacement or loss of an entire valid tail. [Backup requirements](GENESIS_PROFILES.md#storage-and-recovery).
* [35 visual captures](VISUAL_ACCEPTANCE.md#genesis-private-adoption) and [PostgreSQL with Chromium](sovereign-05/adoption/postgres-studio.txt) cover two acceptances, rollback and reset using three synthetic actors. Local Node 22.24.0 release 578/578, Pillow 4/4, public Chromium 4811 checks. [Actions 50477843066](https://github.com/margaryanlabs/Atelvian/actions/runs/50477843066) on a47709d reported startup_failure with zero jobs. Physical devices, upstream identities and production acceptance remain open.

## Parent implementation · [Draft #33](https://github.com/margaryanlabs/Atelvian/pull/33)

ALPHA SOV-05 · GENESIS Factory · feature/sovereign-factory-inventory from #32 at 520d54f. Implementation through 725c22e. Fetch the latest head for evidence and handoff. Preserve #24–32 and R01–09.

* aff551a and 882a624 add room categories, reference rates, capacity and bilingual service proposals to the existing private studio. Inventory totals and localized prices are checked before requesting review. Operators can withdraw without losing proposed changes.
* 3f96c26, 3069e3a and 725c22e add [offline review and assembly](GENESIS_PROFILES.md#offline-operator-review). The tool checks current evidence, fully decodes proposed images, assembles a separate inactive profile draft and can verify the resulting file byte for byte. Reviewers still supply the current site version and independent source and rights attestations. No grant, approval, invitation, public booking or publication follows from a successful check.
* [32 visual comparisons](VISUAL_ACCEPTANCE.md#genesis-inventory-review) and a twelve-viewport Chromium studio run on fictional QA properties. [PostgreSQL 16.16](sovereign-05/inventory/postgres-studio.txt) passed 18 migrations and 15 fixtures plus the persistent TLS browser scenario with two synthetic identities. Physical devices and upstream authentication remain open.
* Local Node 22.24.0 release 572/572, Pillow 4/4, public Chromium 4811 checks. [Actions 50451497115](https://github.com/margaryanlabs/Atelvian/actions/runs/50451497115) on 725c22e reported startup_failure with zero jobs. Follow [NEXT_ACTIONS](NEXT_ACTIONS.md) for the remaining SOV-05 gates and rollback.

## Parent implementation · [Draft #32](https://github.com/margaryanlabs/Atelvian/pull/32)

ALPHA SOV-05 · GENESIS Factory · feature/sovereign-factory-intake from #31 at 295b608. Implementation through c47f562. Fetch the remote head for the latest documentation. Preserve #28–31 and the full PROJECT SOVEREIGN lineage.

* 639e093 and 46a0672 implement a separate [private proposal workspace](GENESIS_PROFILES.md#draft-32--prepare-profile). Owner and manager project scope, explicit property opt-in and current approved access for bound hotels. Unbound properties can start empty. Seven private WebP slots, five focus presets, contacts, independent English and Russian stay facts, source and rights references, version checks and discard.
* 9768bda connects the actual dispatcher, session vault, encrypted staff cookies and isolated PostgreSQL to Chromium with two synthetic actors. [Database and studio run](sovereign-05/intake/postgres-studio.txt). The application and sessions are real local implementations. No real upstream login, production connection or external delivery.
* c47f562 adds a comparison of approved values and proposed changes. [Visual evidence](VISUAL_ACCEPTANCE.md#sov-05--draft-32--profile-proposals) includes 32 QA screenshots. The independent three-property matrix uses a synthetic application and twelve CSS viewports. Physical devices remain open.
* Node 22.24.0 release 562/562, Pillow 4/4, Chromium public 4811 checks. PostgreSQL 16.16 passed 18 migrations and 15 fixtures plus the joined browser scenario. [Actions 50447410909](https://github.com/margaryanlabs/Atelvian/actions/runs/50447410909) at c47f562 returned startup_failure with zero jobs. No hosted CI success.
* The optional proposal store is private local storage. Saved proposals cannot grant rights, update the approved profile, send an invitation or publish. [Next actions](NEXT_ACTIONS.md) retains incomplete activation, content and operator acceptance work.

## Parent implementation · [Draft #31](https://github.com/margaryanlabs/Atelvian/pull/31)

ALPHA SOV-05 · GENESIS Factory · feature/sovereign-factory-profiles from #30 at 9a0c366. Fetch the remote head for the latest handoff. Preserve R01–09, #28, #29, #30 and the original master plan. This increment is partial.

* bfd708e, c55fc47 and 7f5248e bind #28 private profiles to a matching authenticated property and saved collection. The studio displays independently reviewed contacts, room inventory, reference rates, stay facts and services. Both languages are reviewable. Only the approved primary language appears in the saved proof.
* f1daad3 records the first matched views. 806c107 and 9042219 add an offline WebP preparation tool, responsive selection and per-size checks. See [operator procedure](GENESIS_PROFILES.md) and [visual comparisons](VISUAL_ACCEPTANCE.md). Profiles remain optional. Private review cannot authorize external distribution.
* 79dbf59 adds the three-project SQL fixture. Node 22.24.0 release 555/555, 288 modules, 33 SQL source checks and local QR. Four offline Pillow cases passed. [Isolated PostgreSQL 16.16](sovereign-05/profiles/postgres-16.txt) passed 18 migrations and 15 fixtures. Chromium 156.0.8078.79 passed 4811 public checks and the separate TLS studio exercise across 12 viewport sizes. Real owner sessions and a joined browser/database workflow are still pending. GitHub [Actions 50444627642](https://github.com/margaryanlabs/Atelvian/actions/runs/50444627642) at 9042219 stopped before any job ran.
* No new production access, external invitations, customer data, approval on behalf of a hotel or live release. See [next actions](NEXT_ACTIONS.md).

## Parent implementation · [Draft #30](https://github.com/margaryanlabs/Atelvian/pull/30)

ALPHA SOV-18–21 · feature/sovereign-promptence-core from #29 d85df4a. Implementation through 4f6f3a3. Fetch the remote draft head for documentation updates. Earlier R01–09, SOV-05 and the independent #28 history remain in force.

Markarian Technologies authorized first-party PROMPTENCE code reuse. Read [source pin and operating contract](PROMPTENCE_INTEGRATION.md). The former restriction on copying company code is superseded. No source repo write, shared database, deployment or external API call was needed.

* 7b67145 · pinned ESM import and tests. 2ba8870 · frozen measurements, demand and comparable repeat runs. a0bbb34 · approved capture analysis, discovery and private lookup. 4f6f3a3 · Audit Orchestrator portfolio, queue diagnostics, paid demand and [visual evidence](VISUAL_ACCEPTANCE.md).
* Node 22.24.0 release 545/545. 77 ported tests across 14 files and 15 new integration tests. Node 24.22.3 regenerated the port with zero diff. Public Chromium 4811 checks. Private QA covers twelve viewports with synthetic HTML and no real AI answers. [Actions run 50408688669](https://github.com/margaryanlabs/Atelvian/actions/runs/50408688669) reported startup_failure with zero jobs.
* The owner report works without imports. The private index accepts scoped offline evidence only. No continuous provider monitoring, verified observations, live Google/AI transport, production auth or PostgreSQL verification. See [next actions](NEXT_ACTIONS.md).

## Parent implementation · [Draft #29](https://github.com/margaryanlabs/Atelvian/pull/29)

ALPHA SOV-05 · feature/sovereign-factory-review · #27 base 16f5ec9. Use the remote draft head. Read [next actions](NEXT_ACTIONS.md), [registry](TASK_REGISTRY.md) and [evidence](VISUAL_ACCEPTANCE.md) before resuming. The original [execution protocol](SOVEREIGN_EXECUTION.md) describes the initial state in #24.

* bf11981 restored native form POST in the private studio. 9306872 added catalogue pages, reordering and per-page checks. 9d6a7cf added authenticated preview with reversible design trials and a version check. e87b8f5 linked the saved property to the owner report with optional cost assumptions. Same application contracts and publication restrictions.
* Local Node 22.24 release 453/453. Private TLS Chromium with a synthetic session and in-memory application boundary exercised three fictional drafts, one advanced to v5 while two stayed at v1. Saved preview, trial and owner report checked. Database and live auth remain unverified. GitHub Actions [50406008510](https://github.com/margaryanlabs/Atelvian/actions/runs/50406008510) failed at startup with zero jobs on 9d6a7cf.
* [Draft #28](https://github.com/margaryanlabs/Atelvian/pull/28) at 16b02f0 builds on #26 independently. It contains module scenarios and Living Design. Keep its private profile CLI, authorization, assets and release evidence isolated.

## Parent implementation · #27

[Draft #27](https://github.com/margaryanlabs/Atelvian/pull/27) · feature/sovereign-r07-intelligence · base #25 at 31fc22e. Read this section before the historical records below. Fetch the remote head for the latest evidence.

* [Master addendum](ATELVIAN_MASTER_PLAN.md) extends #24. [Design registry](DESIGN_SKILLS_REGISTRY.md), [system](DESIGN_SYSTEM.md) and [PROMPTENCE review](PROMPTENCE_INTEGRATION.md) at 4bde407.
* R07 overview ad1234c and report 680f48f. Five views, 45 planned queries, no live provider observations. Original USD calculator and fees retained.
* R08 b089661. Single primary finale action, three story handoffs, six core modules and all 16 proposed price comparisons.
* R09. Six native frame sizes and a user-initiated media retry. Node 22.24.0 release checks 446/446. Chromium 4811 checks. [Paired screenshots and open acceptance items](VISUAL_ACCEPTANCE.md).
* Separate Private Collection lineage from #26 at e6e4815. Keep the branch histories isolated. No merge, production, paid service, database, SOMI or external provider changes.

## Previous checkpoints

[Draft #25](https://github.com/margaryanlabs/Atelvian/pull/25) on feature/sovereign-flagship follows #8 at fe34dc2463a5049bdb5a8affb4107adac45fba61. R04 code dc8ef6c474f57291712ca12336af6ce810473be8 plus browser acceptance in this checkpoint. Resolve the latest PR head before resuming. No merge or deployment. See [registry](TASK_REGISTRY.md), [ledger](DEVELOPMENT_LEDGER.md), [active ownership](ACTIVE_WORKSTREAMS.md), [next action](NEXT_ACTIONS.md).

## Chromium evidence · /booking-demo

| Width | Dates | Calendar | Invalid | Rooms | Reselection | Review |
|---|---|---|---|---|---|---|
| 344 | [dates](sovereign-r04/344-dates.jpg) | [calendar](sovereign-r04/344-calendar.jpg) | [error](sovereign-r04/344-error.jpg) | [rooms](sovereign-r04/344-rooms.jpg) | [chosen](sovereign-r04/344-chosen.jpg) | [review](sovereign-r04/344-review.jpg) |
| 720 | [dates](sovereign-r04/720-dates.jpg) | [calendar](sovereign-r04/720-calendar.jpg) | [error](sovereign-r04/720-error.jpg) | [rooms](sovereign-r04/720-rooms.jpg) | [chosen](sovereign-r04/720-chosen.jpg) | [review](sovereign-r04/720-review.jpg) |
| 768 | [dates](sovereign-r04/768-dates.jpg) | [calendar](sovereign-r04/768-calendar.jpg) | [error](sovereign-r04/768-error.jpg) | [rooms](sovereign-r04/768-rooms.jpg) | [chosen](sovereign-r04/768-chosen.jpg) | [review](sovereign-r04/768-review.jpg) |
| 1440 | [dates](sovereign-r04/1440-dates.jpg) | [calendar](sovereign-r04/1440-calendar.jpg) | [error](sovereign-r04/1440-error.jpg) | [rooms](sovereign-r04/1440-rooms.jpg) | [chosen](sovereign-r04/1440-chosen.jpg) | [review](sovereign-r04/1440-review.jpg) |

Before R04 · [344](sovereign-r04/before344-rooms.jpg) · [1440](sovereign-r04/before1440-rooms.jpg). The screenshots show fictional design references with the existing editorial credits. They establish neither client imagery rights nor owner acceptance.

## R05 · Guest Space

[320 before](sovereign-r05/before-320-home.jpg) · [320 after](sovereign-r05/320-home.jpg) · [Privacy block](sovereign-r05/344-privacy.jpg). The same Room 204 fixture is used for the comparison. No changes to the operations adapter or private data.

| Width | Stay | Concierge | Dining | Requests | Guide |
|---|---|---|---|---|---|
| 344 | [home](sovereign-r05/344-home.jpg) | [concierge](sovereign-r05/344-concierge.jpg) | [dining](sovereign-r05/344-dining.jpg) | [requests](sovereign-r05/344-requests.jpg) | [hotel](sovereign-r05/344-hotel.jpg) |
| 720 | [home](sovereign-r05/720-home.jpg) | [concierge](sovereign-r05/720-concierge.jpg) | [dining](sovereign-r05/720-dining.jpg) | [requests](sovereign-r05/720-requests.jpg) | [hotel](sovereign-r05/720-hotel.jpg) |
| 1440 | [home](sovereign-r05/1440-home.jpg) | [concierge](sovereign-r05/1440-concierge.jpg) | [dining](sovereign-r05/1440-dining.jpg) | [requests](sovereign-r05/1440-requests.jpg) | [hotel](sovereign-r05/1440-hotel.jpg) |

## R05 · Embedded guest preview, SYNAPSE and Physical Collection

Guest Space checkpoint cf8f20f. Follow-up in the same [PR #25](https://github.com/margaryanlabs/Atelvian/pull/25). Before at 344 px · [SYNAPSE](sovereign-r05/before-344-synapse.jpg) · [Physical Collection](sovereign-r05/before-344-gallery.jpg). After, with the guest and team reviewing the same accepted task

| Width | Guest preview | Guest | Hotel team | Gallery | A5 inspection |
|---|---|---|---|---|---|
| 344 | [phone](sovereign-r05/344-phone.jpg) | [synapse-guest](sovereign-r05/344-synapse-guest.jpg) | [synapse-team](sovereign-r05/344-synapse-team.jpg) | [gallery](sovereign-r05/344-gallery.jpg) | [proof](sovereign-r05/344-proof.jpg) |
| 720 | [phone](sovereign-r05/720-phone.jpg) | [synapse-guest](sovereign-r05/720-synapse-guest.jpg) | [synapse-team](sovereign-r05/720-synapse-team.jpg) | [gallery](sovereign-r05/720-gallery.jpg) | [proof](sovereign-r05/720-proof.jpg) |
| 1440 | [phone](sovereign-r05/1440-phone.jpg) | [synapse-guest](sovereign-r05/1440-synapse-guest.jpg) | [synapse-team](sovereign-r05/1440-synapse-team.jpg) | [gallery](sovereign-r05/1440-gallery.jpg) | [proof](sovereign-r05/1440-proof.jpg) |

## R06 · Hotel Command

The read-only owner snapshot uses one requested cleaning task. Its ledger shows one unpaid confirmed booking. The separate staff demonstration uses its own assigned tasks. [Before at 344](sovereign-r06/before-344-overview.jpg) · [Before at 1440](sovereign-r06/before-1440-overview.jpg).

| Width | Priorities | Room inspection | Reservation and payment |
|---|---|---|---|
| 344 | [overview](sovereign-r06/344-overview.jpg) | [inspection](sovereign-r06/344-inspection.jpg) | [reservations](sovereign-r06/344-reservations.jpg) |
| 720 | [overview](sovereign-r06/720-overview.jpg) | [inspection](sovereign-r06/720-inspection.jpg) | [reservations](sovereign-r06/720-reservations.jpg) |
| 1440 | [overview](sovereign-r06/1440-overview.jpg) | [inspection](sovereign-r06/1440-inspection.jpg) | [reservations](sovereign-r06/1440-reservations.jpg) |

## R06 · Flagship service journeys

Owner workspace at c37fd14. The follow-up preserves the separate staff and guest replays. The service selector shows the current rate, approval condition and computed total. [Earlier commerce at 344](sovereign-r06/before-344-commerce.jpg) · [Earlier privacy at 720](sovereign-r06/before-720-privacy.jpg).

| Width | Hotel Command | Privacy on | Two breakfast units |
|---|---|---|---|
| 344 | [command](sovereign-r06/344-command.jpg) | [privacy](sovereign-r06/344-privacy.jpg) | [commerce](sovereign-r06/344-commerce.jpg) |
| 720 | [command](sovereign-r06/720-command.jpg) | [privacy](sovereign-r06/720-privacy.jpg) | [commerce](sovereign-r06/720-commerce.jpg) |
| 1440 | [command](sovereign-r06/1440-command.jpg) | [privacy](sovereign-r06/1440-privacy.jpg) | [commerce](sovereign-r06/1440-commerce.jpg) |

## R06 frozen baseline · strategic addendum

R01–06 retained at [31fc22e83dcbc1289fa9270a97906a7206a37d30](https://github.com/margaryanlabs/Atelvian/commit/31fc22e83dcbc1289fa9270a97906a7206a37d30), verified against draft #25 and the remote branch. Experimental work continues on feature/sovereign-r07-intelligence. The separate #26 line stays at e6e4815. Original [#24](https://github.com/margaryanlabs/Atelvian/pull/24) remains at 8618730.
