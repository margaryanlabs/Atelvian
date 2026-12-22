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

Fetch all remote heads and inspect PRs, code, state and active claims before branching from the newest confirmed checkpoint. Continue SOV-12 / 13 housekeeping appointment requests in hotel local time. Reuse the guest session, FLOW task, staff queue and PULSE. Distinguish requested time from staff confirmation. Test privacy changes, conflicting work, timezone transitions, checkout, revocation and duplicate submissions. Continue independent hotel readiness and AURORA / HORIZON work while external gates remain open.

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

Resume feature/sovereign-accelerated-arrivals at its documentation tip after comparing all remote heads, PRs and writer claims. Confirm the parent is 5639f54328e746624bd2823e0127f76487e7f68d or inspect any newer delta. Work in a new branch. Preserve every original ID, deferred gate, product, variant and the commercial sequence.

Next under [accelerated execution](COMMERCIAL_EXECUTION_PRIORITY.md#accelerated-commercial-execution--owner-direction-after-76), reconcile owner-approved GENESIS categories with operational inventory in a private review. Compare currency, minor units, capacity and physical counts. Preserve mismatches and require explicit hotel confirmation before any change. Reuse factory-inventory, profile approval and room.board. Continue Guest Intelligence with a stay-scoped in-app inbox for service updates, using FLOW and the existing PULSE reference. Test read state across restart, revocation and checkout before any opt-in transport. Keep independent Founder and CRM work moving while providers are pending.

Private candidate only. Shared-core review of migration 030, provider access and rate controls, approved inventory and identity procedures, retention, physical QR and device testing, real hotel and owner acceptance remain open. No production, SOMI, delivery, payment or merge. Use High reasoning for authorization and data integration. Keep SOMI INN information and contacts only and leave its separate repository untouched.

# Accelerated continuation · #81

Fetch feature/sovereign-accelerated-front-desk and recheck all remote heads, PRs and claims. Next connect approved room inventory and verified reception check-in to Hotel Command, preserving role boundaries, room inspection and the existing stay and QR contracts. Continue independent GENESIS and CRM work while real identity, domain, opt-ins, commercial evidence, device checks and hosted CI remain open. Use High reasoning for authorization. Retain external gates, the full master plan and the acceleration amendment. SOMI INN remains information and contacts only. No separate repository changes.

# Accelerated continuation · #80

Fetch feature/sovereign-accelerated-launch and recheck all remote heads, PRs and claims. Keep independent operator timing, identity, domain, rights, real device pairing, structured street address and authorized external acceptance pending. Continue operational Hotel Command and GENESIS work under the acceleration amendment. Use High reasoning for authorization. Retain external gates, the full master plan and the acceleration amendment. SOMI INN remains information and contacts only. No separate repository changes.

# Accelerated continuation · #79

Fetch feature/sovereign-accelerated-hospitality and recheck all remote heads, PRs and claims. Continue commercial readiness, AURORA and HORIZON on approved owner candidates. Physical QR, install, reception pairing, provider, operator and production checks remain pending. Use High reasoning for authorization. Retain external gates, the full master plan and the acceleration amendment. SOMI INN remains information and contacts only. No separate repository changes.

# Accelerated continuation · #78

Fetch feature/sovereign-accelerated-command and recheck all remote heads, PRs and claims. Continue Hotel Command and Guest Intelligence. Independent acceptance, credentials, verified permissions, domain and paid launch remain gated. Use High reasoning for authorization. Retain external gates, the full master plan and the acceleration amendment. SOMI INN remains information and contacts only. No separate repository changes.

# Accelerated continuation · #77

Fetch feature/sovereign-accelerated-genesis and recheck all remote heads, PRs and claims. Continue SOV-10 / 22 from the Command counts to actionable receipt queues and owner handoff. Keep independent agreement, operator and device approvals pending. Use High reasoning for authorization. Retain external gates, the full master plan and the acceleration amendment. SOMI INN remains information and contacts only. No separate repository changes.

# Resume P0 · #76

Fetch feature/sovereign-p0-command-evidence and verify the latest remote tip, PRs and workstream claims. Add separate G23 checks for approved price and proposal-to-entitlement fit before reporting complete evidence. Retain current enrollment and paid activation boundaries. Do not infer mapping from tier names. Use High reasoning for authorization review. Preserve all earlier requirements, including independent operator timing, privacy, backup operations, remaining browser and hardware checks, SOMI information and contacts only and P1 → P2 → P3 after P0 acceptance.

# Resume P0 · #75

Fetch feature/sovereign-p0-outcomes and verify the latest remote tip, PRs and workstream claims. Expose receipt-level evidence counts separately from unverified states in Founder Command. Check duplicate channels, mailbox holds, authorization, privacy and revision changes. Continue independent custody and correction process review before any live records. Use High reasoning for authorization review. Preserve all earlier requirements, including independent operator timing, privacy, backup operations, remaining browser and hardware checks, SOMI information and contacts only and P1 → P2 → P3 after P0 acceptance.

# Resume P0 · #74

Fetch feature/sovereign-p0-receipt-writer and verify the latest remote tip, PRs and workstream claims. Keep delivery and response evidence separate from draft decisions. Rehearse the independent custodian path on synthetic data. Review provider permissions, evidence custody, privacy and retention before any real integration. Use High reasoning for authorization review. Preserve all earlier requirements, including independent operator timing, privacy, backup operations, remaining browser and hardware checks, SOMI information and contacts only and P1 → P2 → P3 after P0 acceptance.

# Resume P0 · #73

Fetch feature/sovereign-p0-contact-hold and verify the latest remote tip, PRs and workstream claims. Restrict the legacy receipt writer and retest both browser flows. Obtain independent review of extension permissions, key custody, retention, objection scope beyond an address and evidence before live use. Use High reasoning for authorization review. Preserve all earlier requirements, including independent operator timing, privacy, backup operations, remaining browser and hardware checks, SOMI information and contacts only and P1 → P2 → P3 after P0 acceptance.

# Resume P0 · #72

Fetch feature/sovereign-p0-replies and verify the latest remote tip, PRs and workstream claims. Review cross-request suppression and the legacy state writer with the SOV-24A owner. Require a separate approved evidence custody and retention process before recording delivery or response. Confirm real provider roles, operator timing, offer/plan mapping and pilot acceptance. Preserve all P1–P3 tasks. Use High reasoning for authorization review. Preserve all earlier requirements, including independent operator timing, privacy, backup operations, remaining browser and hardware checks, SOMI information and contacts only and P1 → P2 → P3 after P0 acceptance.

# Resume P0 · #71

Fetch feature/sovereign-p0-pool-isolation and verify the latest remote tip, PRs and workstream claims. Bind manual CRM reply decisions to an exact receipt and versioned text. Revalidate current consent, latest non-AM review and scope. No automatic sending, contact disclosure or delivery claims. Use High reasoning for authorization review. Preserve all earlier requirements, including independent operator timing, privacy, backup operations, remaining browser and hardware checks, SOMI information and contacts only and P1 → P2 → P3 after P0 acceptance.

# Resume P0 · #70

Fetch feature/sovereign-p0-intake-budget and verify the latest remote tip, PRs and workstream claims. Verify actual commercial, intake and budget database roles and reject overlapping credentials before processing opted-in requests. Use High reasoning for authorization review. Preserve all earlier requirements, including independent operator timing, privacy, backup operations, remaining browser and hardware checks, SOMI information and contacts only and P1 → P2 → P3 after P0 acceptance.

# Resume P0 · #69

Fetch feature/sovereign-p0-command and verify the latest remote tip, PRs and workstream claims. Add durable cross-worker budget enforcement for opt-in presentation intake while retaining independent source protection. Review grants and operating thresholds before real use. Use High reasoning for authorization review. Preserve all earlier requirements, including independent operator timing, privacy, backup operations, remaining browser and hardware checks, SOMI information and contacts only and P1 → P2 → P3 after P0 acceptance.

# Resume P0 · #68

Fetch feature/sovereign-p0-information and verify the latest remote tip, PRs and workstream claims. Complete the scoped Founder Command overview from real receipt and plan states without inferring payment or delivery. Verify actual pilot contact and media rights, operator time and owner acceptance separately. Use High reasoning for authorization review. Preserve all earlier requirements, including independent operator timing, privacy, backup operations, remaining browser and hardware checks, SOMI information and contacts only and P1 → P2 → P3 after P0 acceptance.

# Resume P0 · #67

Fetch feature/sovereign-p0-webkit and verify the latest remote tip, PRs and workstream claims. Bind the confirmed informational mode to private release review and test withdrawal on synthetic records. No changes to the separate hotel repo, live contact, real data or deployment. Use High reasoning for authorization review. Preserve all earlier requirements, including independent operator timing, privacy, backup operations, remaining browser and hardware checks, SOMI information and contacts only and P1 → P2 → P3 after P0 acceptance.

# Resume P0 · #66

Fetch feature/sovereign-p0-consent and verify the latest remote tip, PRs and workstream claims. Verify P0 journeys in WebKit. Keep cross-channel suppression, privacy policy, restoration reconciliation and independent review of 024 before real intake. Use High reasoning for authorization review. Preserve all earlier requirements, including independent operator timing, privacy, backup operations, WebKit, hardware, owner-approved SOMI scope and P1 → P2 → P3 after P0 acceptance.

# Resume P0 · #65

Fetch feature/sovereign-p0-flagship-intake and verify the latest remote tip, PRs and workstream claims. Complete withdrawal and privacy controls, approve retention and abuse policy, rehearse trusted grants and independent identity before enabling real leads. Use High reasoning for authorization review. Preserve all earlier requirements, including independent operator timing, privacy, backup operations, WebKit, hardware, owner-approved SOMI scope and P1 → P2 → P3 after P0 acceptance.

# Resume P0 · #64

Fetch feature/sovereign-p0-commercial-recovery and verify the latest remote tip, PRs and workstream claims. Fix the observed Chromium 403 during native presentation form submission and trace the authorized Flagship request to CRM. Preserve exact Origin and the default intake-off behavior. Use High reasoning for authorization review. Preserve all earlier requirements, including independent operator timing, privacy, backup operations, WebKit, hardware, owner-approved SOMI scope and P1 → P2 → P3 after P0 acceptance.

# Resume P0 · #63

Fetch feature/sovereign-p0-inquiry and verify the latest remote tip, PRs and workstream claims. Extend the SOV-24 recovery exercise to cover post-snapshot withdrawal of CRM receipts, owner associations and trial suspension. Require approved recipient, delivery, retention and external pilot verification separately. Use High reasoning for authorization review. Preserve all earlier requirements, including independent operator timing, privacy, backup operations, WebKit, hardware, owner-approved SOMI scope and P1 → P2 → P3 after P0 acceptance.

# Resume P0 · #62

Fetch feature/sovereign-p0-plan-settings and verify the latest remote tip, PRs and workstream claims. Continue private inquiry readiness for G12 / SOV-08 and SOV-23. Keep the hotel informational pending approved scope, do not modify SOMI or contact recipients. Review operator evidence, price and quota mapping, shared access and commercial enforcement separately. Use High reasoning for authorization review. Preserve all earlier requirements, including independent operator timing, privacy, backup operations, WebKit, hardware, owner-approved SOMI scope and P1 → P2 → P3 after P0 acceptance.

# Resume P0 · #61

Fetch feature/sovereign-p0-handoff and verify the latest remote tip, PRs and workstream claims. Continue SOV-16 native platform and hotel settings with MERIDIAN v1. Keep commercial prices provisional. Require separate verification of ownership, recipient handling, contact and evidence of delivery before any manual outreach. Use High reasoning for authorization review. Preserve all earlier requirements, including independent operator timing, privacy, backup operations, WebKit, hardware, owner-approved SOMI scope and P1 → P2 → P3 after P0 acceptance.

# Resume P0 · #60

Fetch feature/sovereign-p0-provenance and verify the latest remote tip, PRs and workstream claims. Connect a reviewed request to the designated owner, current G21 candidate and approved G19 terms. Require contact evidence and revocation. Keep CRM separate from tenant permissions. Use High reasoning for authorization review. Preserve all earlier requirements, including independent operator timing, privacy, backup operations, WebKit, hardware, owner-approved SOMI scope and P1 → P2 → P3 after P0 acceptance.

# Resume P0 · #59

Fetch `feature/sovereign-p0-inbox` and compare remote branches, PRs and workstream claims before editing. Keep the existing stack intact. Read COMMERCIAL_EXECUTION_PRIORITY.md and the full master plan. Continue SOV-10 / SOV-22 from the private inbox. Add verified provenance and location, then bind an independently authorized hotel preview and approved G19 proposal to one qualified request. Require verified ownership, reversible access and current permissions. No broad founder tenant access. Keep Armenia out of initial outreach. Keep outbound messages, charges, merges and deployments disabled until separately authorized.

Use High reasoning for the shared authorization and privacy contract. Continue independent SOV-16 review and native settings controls, real provider and retention checks, G20 human timing, WebKit and physical Fold, approved domain and activation procedures, backup/storage operations and owner-scoped SOMI acceptance. Investigate hosted Actions startup separately. Resume P1 after P0 acceptance, then P2 and P3 under the full master plan.

# Resume P0 · #58

Fetch feature/sovereign-p0-module-controls and check for newer work. Continue SOV-10 / SOV-22 using existing 013 presentation requests, consent and transitions. Add conservative duplicate detection and a founder-scoped pipeline without public contact disclosure or sending. Keep the demo independent. High reasoning for authorization and privacy. Retain domain, review, G20, hardware, tariff, operator and owner-approved SOMI gates from previous checkpoints.

# Resume P0 · #57

Fetch feature/sovereign-p0-room-gallery and check newer branches and PRs. Continue SOV-16 / SOV-24A using MERIDIAN and current executor boundaries. Implement versioned, auditable platform and hotel restrictions, dependencies, stale rejection and rollback before activation. Retain the preliminary four-tier catalogue separately from current candidate plan codes. Follow with founder Command and CRM, authorized inquiry and SOMI acceptance. Preserve all earlier external, device and design gates. High reasoning for shared contracts.

# Resume P0 · #56

Fetch feature/sovereign-p0-timing. Check for newer work. Commercial design minimum under SOV-08 / 06 / 07 is next while live provider, approved operator, human timing and hardware evidence remain external. Extend existing G11/G12 projections without changing existing release bytes, G13 behavior or owner controls. Keep SOV-16, 10, 22 and the approved SOMI pilot in P0. High reasoning for security and versioning.

# Resume P0 · #55

Fetch feature/sovereign-p0-recovery, check remote heads and follow COMMERCIAL_EXECUTION_PRIORITY.md. Next G20 · instrument prepared operator timing without turning automated samples into approvals. Carry forward verified identity, approved content, production recovery and shared contract review gates. Then continue the commercial room and gallery minimum from #52, SOV-16, 10, 22 and the authorized pilot. Use High reasoning for access and evidence boundaries.

# Resume P0 · #54

Fetch feature/sovereign-p0-access and check for newer verified work. Next SOV-24 · rehearse snapshot and recovery in the disposable PostgreSQL harness. Verify data, RLS, audit, revocations and stale access after restore. Then address G20 preparation timing, approved content, commercial design minimum, SOV-16/10/22 and owner-authorized SOMI gates following COMMERCIAL_EXECUTION_PRIORITY.md. Review shared contracts at High reasoning. Do not enable the pilot in production.

# Resume P0 · #53

Fetch feature/sovereign-p0-identity. Compare newer PRs with 72f660a and the [priority decision](COMMERCIAL_EXECUTION_PRIORITY.md). Next SOV-05 / 24A / 10 · replace manual manager provisioning in disposable GENESIS with owner-issued, expiring, revocable, identity-bound hotel access and audit. Check concurrent redemption, wrong account, tenant and role denial, immediate loss of authorization, and preserve G20–23. High reasoning for implementation, independent security review before deployment. Keep approved content onboarding, measured operator time, recovery and tariff gates open. Earlier “next” entries are history.

# Resume from #52

Fetch feature/sovereign-design-library and compare the exact draft head, CURRENT_STATE, TASK_REGISTRY and final DEVELOPMENT_LEDGER entries. Preserve #25 R06, #24 and the R07–09 evidence. Use High reasoning. Run npm run verify:release under Node 22 and CHROME_BIN=/usr/bin/chromium npm run verify:magnum:browser. Inspect GitHub Actions separately. Startup failures with zero jobs need repository runner or billing diagnostics before attributing a cause.

* [Design Library](ARCHITECT.md#design-library) at a049345, 6d21208, 1d171b9 and e93f484. Studio → Design studio → Library. Choose a page opening and site-wide navigation, compare with the guide, then review and confirm as a covered owner. Existing arrangements and automatic behavior remain available. G22 can restore a navigation-only change. The generic editor retains Library-specific selections. No new dependency, migration or platform publication.
* [125 screenshots and seven logs](VISUAL_ACCEPTANCE.md#design-library). Node 22 release 714/714, targeted 44/44 and Python media 4/4. The 864 data combinations and 144 + 24 Chromium cases have different scopes. Three Studio hotels, public Chromium 4811/4811 and 180 cover selections. Full GENESIS, Cinema and Design Library each passed in a separate disposable PostgreSQL cluster with 18 migrations and 15 fixtures. Three original G21 candidate pages and the base stylesheet matched 38302c3.
* [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50718630797) at e93f484 returned startup_failure with zero jobs. Cause unconfirmed. WebKit, physical Fold testing and independent design and operational reviews remain open.
* Next · SOV-08 rooms and galleries. Reuse the G11 rooms and feature sections, G12 inventory and gallery projections, approved subject deduplication, G13 operational guide and SOV-07 motion. Preserve room capacity and rates, booking boundaries, owner decisions, G21 candidate evidence and G22 recovery. The targets remain eight room and eight gallery treatments. Keep story, services, booking, motion, type, platform authoring and collection publication in scope. SOV-09 seasonal scheduling, SOV-10, SOV-24A and optional G24 remain separate.
* Use LIBRARY_QA with a private directory and the [isolated Library pilot](ARCHITECT.md#reproduce-the-library-pilot). Run the default and Cinema harnesses separately. Preserve the canonical v2 shape for Automatic navigation, the original G21 checksum test and the review of the exact digest-addressed stylesheet.

* [Private Cinema](ARCHITECT.md#private-cinema) at e9c757e, 6a6d329, ff4bb90 and b37c284. Studio → Design studio → Cinema. Select a page, distinct rooms chapter or localized guide. Optional one-pass playback, pause, replay, full screen, keyboard controls and a complete static document. G12 and G13 supply the content and approved images. No draft write, new library, public effect, commercial privilege or G21 stylesheet change.
* [60 captures and six logs](VISUAL_ACCEPTANCE.md#private-cinema). Node 22 release 708/708, focused ARCHITECT and Cinema 17/17, media 4/4. Three Studio hotels, public Chromium 4811/4811, 180 cover selections. The V1 pilot and full GENESIS regression use separate disposable PostgreSQL clusters, each with 18 migrations and 15 fixtures. Twelve viewport sizes, 24 room-title checks, 200% text, no-script navigation and revoked permissions.
* [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50716650094) at b37c284 returned startup_failure with zero jobs. Cause unconfirmed. WebKit, real Fold devices, motion comfort and independent design and operational acceptance remain open.
* Run the [Cinema pilot](ARCHITECT.md#reproduce-cinema) separately from GENESIS. Collect the initial V1 and revoked photo with CINEMA_QA. The default PostgreSQL run covers the full owner workflow. Preserve the existing ARCHITECT approval and transition tests.

* SOV-05, issue #23. Preserve #28 invitations, profile approvals, proposals, the offline workflow and reversible private selection. Reuse the [content editor](GENESIS_PROFILES.md#hotel-content-and-identity) and [visual evidence](VISUAL_ACCEPTANCE.md#genesis-hotel-content). Reproduce python3 -I scripts/test-factory-media.py and node scripts/verify-studio-browser.cjs.
* [Approved collection transitions](ARCHITECT.md#approve-an-additional-collection) at c9f9096, 43123d4, 8bdb3cf and 2bc6d33. A private operator grants one additional recipe for an exact profile. The current owner can switch the website and guest guide in one private draft after checking MERIDIAN coverage. G22 can return to the original with a valid profile even if alternate permission lapses. Pages, rates, stays, G03 selection, billing and invitations remain independent.
* [49 screenshots and eight logs](VISUAL_ACCEPTANCE.md#architect-approved-collections). Node 22 release 704/704, focused tests 36/36 and media 4/4. Chromium on three Studio properties. The V1 pilot and full isolated PostgreSQL run cover 18 migrations, 15 fixtures, 12 viewport sizes, interrupted audit, competing withdrawal, denied replay, alternate withdrawal and recovery with and without the original hero. No new dependency or migration.
* Public Chromium passed 4811/4811 on repeat. The first run missed 12 Signature selections at 412 and 1440 px. An independent cover test passed 180 selections. Additional reload and navigation checks did not reproduce the issue. [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50656295410) at 8bdb3cf returned startup_failure with zero jobs. Both causes remain unconfirmed. WebKit, hardware, motion comfort and independent visual and operational acceptance remain open.
* Use ARCHITECT_TRANSITION_QA with a private directory. The disposable harness --architect-pilot switch exercises only the initial V1 design. Run without this flag to verify the whole chain, including withdrawn photo rights. Review the exact scope and comparison in [ARCHITECT](ARCHITECT.md). Keep all studio-design-*.json operator records outside the checkout. Preserve the no-permission preview and G22 base recovery.
* #49 supplied the first versioned manifest, private comparison and owner decision. #50 extends the original collection restriction for independently approved alternatives.
* Reproduce with ARCHITECT_QA and ARCHITECT_DB_QA in the respective Studio and disposable PostgreSQL harnesses. Re-run node scripts/verify-flagship-cover.cjs. See [scope and reproduction](ARCHITECT.md#reproduce).
* G23 [Private activation](GENESIS_PROFILES.md#g23-private-activation) at 4a5df4a, 50871ff and 21d48e3. Owner overview → Activation. Free preview registration, assigned plan and limits, local expiry, module coverage and independent operator checks. Studio requires an active private profile and current owner role. It cannot assign a plan, accept an offer, collect payment, provision access or release a site.
* [71 new images and three logs](VISUAL_ACCEPTANCE.md#genesis-private-activation), plus seven G22 comparison frames. Node 22 release 693/693, targeted 12/12, Python media 4/4. Disposable PostgreSQL with 18 migrations and 15 fixtures, 12 Chromium sizes and three Studio hotels. Public Chromium passed 4811/4811 on repeat after six initial 344px Signature failures. A separate 180-click cover run passed. Cause unconfirmed. [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50623593477) at 21d48e3 returned startup_failure with zero jobs. WebKit, physical devices, timed operator review and independent acceptance remain open.
* Reproduce G23 using FACTORY_ACTIVATION_QA and the disposable harness. Keep studio-activation.json outside the repository and hotel intake. Review the private profile and database timing boundary. The reference claim service cannot authenticate a persistent user. The 344px flagship selection was rechecked in #49.
* G22 [Website history](GENESIS_PROFILES.md#g22-website-history) at 20f0aa1, 1c433af and fd95692. Open Website history from Studio or Owner overview → Digital property. Owners can browse all saved versions, compare pages and sections, preview and explicitly restore a changed version as a new private draft. Original drafts remain available. Recheck G12 and G20. G21 links stay bound to the old version. No new migrations, dependencies, grants, activation or public release.
* [63 screenshots and two logs](VISUAL_ACCEPTANCE.md#genesis-website-history). Local Node 22 release 685/685, Python media 4/4, public Chromium 4811/4811. Three synthetic hotels. Disposable PostgreSQL with 18 migrations, 15 fixtures and 12 viewport sizes. [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50621087930) at fd95692 returned startup_failure with zero jobs. Physical devices, WebKit, independent visual review and real operator acceptance remain open.
* Reproduce G22 using FACTORY_HISTORY_QA in the disposable harness. Keep the site restoration, G03 profile selection and G21 access journals independent.
* G21 [Private publishing](GENESIS_PROFILES.md#g21-private-publishing) at 223763c, f447222, 674304c and 85f1966. In an enabled hotel use Owner overview or Quality review → Publishing. Authorized owners can stage, inspect and revoke a private version. A stale link, changed scope, missing evidence or expired invitation closes access. The operator supplies independent attestations. No public routing, DNS, service calls, activation, billing or release authority.
* [66 screenshots and two logs](VISUAL_ACCEPTANCE.md#genesis-private-publishing). Node 22 release 675/675, targeted 35/35, Python media 4/4, public Chromium 4811/4811. Three studio hotels, 12 sizes in isolated PostgreSQL, 18 migrations and 15 fixtures. [Hosted Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50619071760) on 674304c returned startup_failure with zero jobs. Real devices, WebKit, timed operator acceptance and independent real-world verification are open.
* Reproduce G21 using FACTORY_PUBLISHING_QA with the disposable PostgreSQL harness. Keep the collection read-only and the separate decision journal private. Never roll back release or access evidence with a saved site.
* G20 [Hotel quality review](GENESIS_PROFILES.md#g20-hotel-quality-review) at 33ea8a9, 65b0b87 and ee6b128. Open Review draft → Quality review or use the owner overview. Read-only studio findings, approved sources, language coverage and a separately scoped operator record. Withdrawing a source or changing the version invalidates the associated observations. No permission, deployment or activation changes.
* [50 screenshots and two logs](VISUAL_ACCEPTANCE.md#genesis-hotel-quality-review). Local Node 22 release 667/667, Python media 4/4, public Chromium 4811/4811. Three studio hotels, 12 viewport sizes in the disposable PostgreSQL suite, 18 migrations and 15 fixtures. [GitHub Actions](https://github.com/margaryanlabs/Atelvian/actions/runs/50597298230) on ee6b128 returned startup_failure with zero jobs. Independent visual and hardware acceptance, WebKit and a real prepared-assets session under 15 minutes remain open.
* Reproduce G20 using FACTORY_QUALITY_QA with the isolated PostgreSQL harness. Treat studio-quality.json as private evidence. Its pending template and the fixture session cannot authorize release.
* G19 [Private hotel proposal](GENESIS_PROFILES.md#g19-private-hotel-proposal) at bc8ae09, 90a68c7 and f33e421. EN/RU owner terms use explicit offer prices and a separate, issuance-bound per-language permission. Public USD comparison, operating currency, G18 inputs and entitlements remain independent. No acceptance, outreach, payment, provider call or activation.
* Reproduce [G19 evidence](VISUAL_ACCEPTANCE.md#genesis-private-hotel-proposal) with FACTORY_PROPOSAL_QA and the isolated PostgreSQL harness. Keep the separate studio-offer.json out of general profile inspection and intake.
* G18 [Scenario Simulator](GENESIS_PROFILES.md#g18-scenario-simulator) at 414662b, 4093e06 and c1cab2a. Private comparison from G17 costs or a separate 30-day hotel plan. Defaults follow L16. Includes owner-set bounds, inverse margins, coincident shifts, setup-inclusive recovery threshold and monthly payback. No saved scenario, attribution joins, new provider calls, permissions, schema or pricing changes.
* Reproduce the [G18 evidence](VISUAL_ACCEPTANCE.md#genesis-scenario-simulator) with FACTORY_SCENARIOS_QA in a private output directory and the disposable PostgreSQL harness. Keep the plan separate from ledger amounts and acquisition exports.
* G17 [Revenue Intelligence](GENESIS_PROFILES.md#g17-revenue-intelligence) at de12169, b0e2980 and e87113d. Private owner reports use complete scoped arrival groups, channel mix, separate service totals and explicit direct costs. The [PROMPTENCE adapter](PROMPTENCE_INTEGRATION.md#g17--paid-performance-in-42) adds aggregatePaidAiPerformance and four upstream cases at b43e2d2. No provider spending, accounting recognition, new permissions or production writes.
* G16 [Growth Observatory](GENESIS_PROFILES.md#g16-growth-observatory) at cb8e63c, 382d88a and c98eb42. Five private studio views, RLS-backed draft changes and matched offline monitoring. The [PROMPTENCE port](PROMPTENCE_INTEGRATION.md) reuses two more pure modules and ten original tests from b43e2d2. No provider calls, verified customer data, public release or new database grants.
* #40 Staff workspace. G15 [staff workspace](GENESIS_PROFILES.md#g15-staff-workspace) from 797320e, e7c6915 and 14928ba. Read-only studio queue, scoped UNITY coordination and individual assignments, department filters, FLOW actions and guest feedback. Preserve the same-origin form fix. No schema or permission changes.
* #39 Owner overview. G14 [private owner overview](GENESIS_PROFILES.md#g14-private-owner-overview) from 9c65b09, 48573a5 and 9d85249. Owner-only operational snapshot, status-filtered reservation ledger and digital property review. Confirmed balances cover the latest 500 entries at most. Keep the existing growth report independent. Read only, English studio, no new grants or migrations.
* #38 Private guest guide. G13 [private guest guide](GENESIS_PROFILES.md#g13-private-guest-guide) from 37fc005, bbfca9b and 5888616. EN/RU/KA/HY controls, reviewed EN/RU hotel facts, local questions, dining, service terms and contact. No public stay, QR, guest dispatch, third-party model or database migration.
* #37 Private website. G12 [private hotel website](GENESIS_PROFILES.md#g12-private-hotel-website) from 4c5c4ac, 83aa128 and fdbaadf. Uses ordered G11 sections, private inventory, optional version-bound page review and current source permissions. Keep the operator record with the protected profile file. No publication or external booking.
* Reproduce G11 with node --test test/*section*.test.mjs. Preserve the distinction between authored headings, approved profile values and private selections. Recheck the public I07 Signature panel at 1024 px if intermittent empty selections recur. Inspect current GitHub Actions status separately.
* G01/G03/G05/G09. Existing private editing covers English and Russian. Keep other locales, media quality review, property-specific visual acceptance, backup recovery and the broader brand studio as open work. Retain the 512 KiB manifest limit and test many-category performance before wider rollout.
* G20/G21/G22. Run ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE node scripts/verify-factory-postgres.cjs with the reviewed local Docker image and optional FACTORY_VERSION_QA and FACTORY_SECTION_QA output folders. It exercises staff cookies, an owner, an assigned manager and an unrelated identity. Retain the originals and evidence. Rehearse complete backup recovery with independently retained journal and withdrawal records. Real upstream identities, physical devices, a timed operator session, recipient eligibility and publication remain separate gates. Shared roles, distributed storage and entitlements require SOV-24A review.
* Before reverting #36, follow [section storage and rollback](GENESIS_PROFILES.md#section-storage-and-rollback). Earlier writers strip section data on save. To revert #35, follow [content compatibility](GENESIS_PROFILES.md#review-and-compatibility). To disable the #34 adoption feature, restore the original working selection where authorized, disable factoryAdoption in private composition and keep the whole intake, decisions and offline archives together under property retention policy. Preserve existing factoryProfiles and other property bindings. Never downgrade a live proposal directory in place. No database migration. Keep the SOV-02 and SOV-12 owner amendments from 1e103bb.
* SOV-18–21 is now a working offline port. Preserve the first-party permission, source pin, upstream test cases and independent product lifecycles. Use PROMPTENCE_INTEGRATION.md to test an approved, minimized export against the hotel mapping before introducing live transport. Confirm observation provenance, allowed retention, provider limitations and withdrawal. Verified history and automated alerts still require the authenticated delivery contract. Do not create billable runs. In the absence of real inputs continue SOV-05.
* Continue ALPHA SOV-04 separately from #26 on feature/sovereign-module-scenarios. Preserve the existing 15 bilingual chapters. Do not overlay the server or CSS from this branch.
* Keep SOV-02 open for the remaining review in VISUAL_ACCEPTANCE, approved RU/EN copy, authorized CRM intake and release evidence. Do not activate intake or publish on the strength of a demo.
* SOV-18–21 use PROMPTENCE_INTEGRATION. No live provider transport, Google authorization, approved competitor dataset or production observations were used. Do not rerun the initial audit without a source change. Keep G01–30 and SOV-01–26 in force.

To disable #32 omit factoryIntake in private composition. Secure the private proposal store separately. This does not change access grants or delete pending data. No database migration to reverse.

For #31 withdraw active grants where applicable and omit factoryProfiles in the private composition root to disable the overlay. Preserve verified records outside the checkout. There is no migration to reverse. Keep #28 separate.

Disable the optional evidence lookup by omitting growthEvidence. For a reviewed rollback of #30 revert 4f6f3a3, a0bbb34, 2ba8870 and 7b67145 in reverse implementation order. The separate #29 rollback begins with e87b8f5, 9d6a7cf and 9306872. Keep bf11981 for functional same-origin forms. No database rollback is necessary for this increment. Verify the live PR heads and Actions runner separately. No merge, external messages or deployment.
