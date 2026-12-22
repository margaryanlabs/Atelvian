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

## Branch check before integration

The original [#106 change](https://github.com/margaryanlabs/Atelvian/compare/41a48aabb412ece2cf9b04ea788ba810dce6967b...2d8ec8805cea57007efc2e356402ae6f0407e9c9) is preserved at its recorded checkpoint. Its branch was accidentally advanced to the implementation of #120. Verify the live ref before any integration. Do not merge the expanded diff or change the reference without authorization. Continue from the latest verified checkpoint using a fresh branch. Check the exact remote name with git ls-remote before creating the local branch. The #120 and #121 branches are independent of that reference.

GitHub marked [#107](https://github.com/margaryanlabs/Atelvian/pull/107) merged at 2026-12-22 07:42:59 UTC because the fast-forward contained its head. There was no explicit merge command. Its original branch and [exact diff](https://github.com/margaryanlabs/Atelvian/compare/2d8ec8805cea57007efc2e356402ae6f0407e9c9...ef5363a7d1c5690f167a1a3af7969c51b276874b) remain available. Main remained cbadfd140cbc307b317984a7f69850f3df16febd. Restoring a ref may leave the closed PR status unchanged. Check the review chain separately.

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

### Private integration order after #107

Use each draft's base branch. The later drafts depend on earlier work. Compare the current heads with these checkpoints before continuing. No release or merge is authorized by the local evidence.

| Draft | Checkpoint | User journey | Release tests | Actions PR / push |
| --- | --- | --- | ---: | --- |
| #107 | ef5363a7d1c5690f167a1a3af7969c51b276874b | Starting point | 839 | 50961145422 / 50961139065 |
| #108 | 0dae87b7f19a198a5b48032b72deda49ababa12b | [Resume GENESIS](GENESIS_PROFILES.md#resume-preparation) | 841 | 50966855944 / 50966849460 |
| #109 | 5de4d284646fdbc28274d6b9f8f6b7760de6827e | [Continue independent checks](GENESIS_PROFILES.md#continue-independent-checks) | 843 | 50967082513 / 50967074361 |
| #110 | 66590f1d05226eb4e121adc93bd86b7939ab063a | [Work by stage](FOUNDER_SOVEREIGN.md#work-by-stage) | 845 | 50967399059 / 50967392091 |
| #111 | e543266f28ae2ff27e5244a29ac40705ca0335cd | [Scheduled departures](OWNER_COMMAND.md#scheduled-departures-and-balances) | 847 | 50967933879 / 50967926748 |
| #112 | 7b17dbb62c1aa9aadb3dd4141a866c6a6f18fa82 | [Guest orders](PULSE.md#continue-through-guest-orders) | 849 | 50969093185 / 50969085780 |
| #113 | 9d3d01456f918b5d4882d7155d913007a3683137 | [Owner setup](OWNER_COMMAND.md#review-outstanding-setup) | 852 | 50969762064 / 50969746046 on 5b25081 |
| #114 | 059f0c55f649967f65aca95a6c8dbcd777816740 | [Discovery sources](HORIZON.md#open-the-supporting-section) | 854 | 50971118182 / 50971085506 on c31e3a6 |
| #115 | d98242b3ba410d8a1e4f329cf628deb2e0fed890 | [Room collections](ARCHITECT.md#room-and-gallery-editions) | 857 | 50971749265 / 50971729123 on c18cc41 |
| #116 | 3ddf38dce3c31a1d77da580d307eb87dd56279f2 | [Sales review](FOUNDER_SOVEREIGN.md#continue-a-sales-review) | 859 | 51000095534 / 51000049603 on 18deb26 |
| #117 | 448f1750a87c9e68f8c62334b992b06552156f1d | [Repeat service](PULSE.md#repeat-a-fulfilled-service) | 861 | 51001042509 / 51001008371 on a9e190a |
| #118 | 005755abbb3e6c2aae3b58956fb0a4fa9b2112db | [Desk quotes](RESERVATIONS.md#reception-quote-review) | 862 | 51001677475 / 51001652321 on da0f8e8 |
| #119 | 137d967bc8d56f2150eeecdda40363fe1caa6790 | [Nightly rates](RESERVATIONS.md#nightly-rate-windows) | 864 | 51002411161 / 51002377452 on b0a0d09 |
| #120 | f93b28605043cf873e75c3d77ad8319816855964 | [Inactive terms](MERIDIAN.md#review-inactive-terms) | 865 | 51003070764 / 51002930523 / 51003044073 / 51002922182 on 0ae5d4a |
| #121 | cb81e93be0f4619304c49be697b956ac39485b49 | [Hospitality recovery](RECOVERY.md#hospitality-recovery-rehearsal) | 865 | 51003760943 / 51003722109 on 76c97e4 |
| #122 | See this draft's documentation commit | [Inquiry correction](GENESIS_PROFILES.md#inquiry-correction-and-reply-preview) | 867 | 51004590641 / 51004566712 on de64bbd |

### External blockers and evidence limits

GitHub reported startup_failure for the runs above. The inspected #108–112 checkpoint runs and #113 implementation runs returned zero jobs. No test job established a cause. Confirm Actions availability with the repository administrator before release and rerun both events. Local runs do not certify hosted CI.

Physical Fold, Safari on actual Apple devices, accessible real-device use, operator timing, independent security and tenant review, owner-approved content and visual acceptance, verified identity, domains and live integrations remain open. Preserve all excluded outreach markets. Real hotel data, deployment, sending, charges and SOMI require separate authorization.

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

### Continuation from #100 · private integration order

Start with the latest verified documentation commit on #107. Each draft builds on the preceding checkpoint. Check the current GitHub heads before making changes. The original master plans and commercial priority amendment still apply. The records below are private implementation evidence only.

| Draft | Checkpoint | Scenario | Local tests |
| --- | --- | --- | ---: |
| #100 | eef88c1db06904ad0c3753d17638aae6d7852feb | Confirmed starting point | 826 |
| #101 | ae88cab3acd7b832ae2374a275986782e0802892 | [Cross-mailbox property comparison](FOUNDER_SOVEREIGN.md) | 828 |
| #102 | 6ed43493f948e718469c75f013b8e0dcdf045853 | [Hotel-local service totals](OWNER_COMMAND.md) | 830 |
| #103 | 2a4c32aa78cd05c03b7c5edc2e0ff16a774e2dda | [Guest history and unread decisions](PULSE.md) | 832 |
| #104 | be41f7145c0ca1a0a71912c808dfe1f029cf9cd8 | [Traveler answers](HORIZON.md) | 834 |
| #105 | 41a48aabb412ece2cf9b04ea788ba810dce6967b | [Unsaved search comparison](AURORA.md) | 835 |
| #106 | 2d8ec8805cea57007efc2e356402ae6f0407e9c9 | [Plan deadlines](MERIDIAN.md#review-upcoming-deadlines) | 837 |
| #107 | See this draft's documentation commit | [Channel evidence](FOUNDER_SOVEREIGN.md#incomplete-contact-records) | 839 |

Review migration 038 and permissions independently before using the guest client. The 38 migrations, 29 SQL fixtures and two-cluster recovery rehearsal used isolated synthetic data. No production schema changes. The last release checks covered 456 modules, 67 SQL sources and the local QR reference. Rehearse the relevant private pilots at integration time.

### External blockers · follow-up to #105

GitHub Actions again ended in `startup_failure` before creating jobs. Pull request and push run IDs respectively were 50959928937 and 50959918126 on #105 checkpoint, 50960451709 and 50960445546 on #106 checkpoint, 50961062162 and 50960989185 on #107 implementation. The cause remains unverified. Repository administrator review and successful hosted checks are outstanding.

Keep operator and owner signoff, real credentials, independent tenant and recovery review, verified domains, approved media and contacts, live delivery, indexing, WebKit and physical device acceptance open. Keep paid work, publication, production and the separate SOMI site outside these private rehearsals.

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

### External blockers · hosted CI and live acceptance through #105

GitHub Actions returned `startup_failure` with zero jobs for both pull request and push events on each revision below. No job log establishes a cause. Check repository and organization Actions availability with the administrator and rerun both events before release. Local release checks passed on Node 22.24.0 and 24.22.3 at #105. They do not establish hosted acceptance.

| Draft | Checked revision | Pull request run | Push run |
| --- | --- | --- | --- |
| #100 | eef88c1 | 50956010438 | 50956002853 |
| #101 | ae88cab | 50957511084 | 50957503166 |
| #102 | 6ed4349 | 50958056698 | 50958050957 |
| #103 | 2a4c32a | 50958565430 | 50958558380 |
| #104 | be41f71 | 50959155861 | 50959146443 |
| #105 implementation | e0a9205 | 50959840289 | 50959814453 |

Independent WebKit, physical Fold, operator timing, access and security review, approved hotel evidence, identity, verified domains and live providers remain open. Keep all candidates private. The PostgreSQL runs and recovery exercise used disposable clusters only.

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

### Private catalogue and order desk · review sequence

Start with the latest verified branch head. Fetch all remote refs and compare PRs, their bases, open workstream claims, tests and documentation commits before editing. Earlier entries describe historical states. The original roadmap, task IDs, design directions, security gates and commercial sequencing remain in effect.

| Draft | Code | Checkpoint | Release checks | Owner or guest outcome |
| --- | --- | --- | --- | --- |
| #97 | cd815e0 | 0ada33d | 821/821 | Compare approvals and offers |
| #98 | c5a1fcf | a6a1f7d | 822/822 | Correct versioned prices and preserve placed orders |
| #99 | cebb8f8 | 0b0f2ba | 824/824 | Check coverage before handoff |
| #100 | e5efc9f | #100 head | 826/826 | Find and process outstanding service orders |

The stack starts at #96, d2070dcf014e5cb907056997c9e09e4ed32ca9c3. Each review is based on the preceding checkpoint. See [Owner Command](OWNER_COMMAND.md#service-catalogue-reconciliation) and [UNITY](UNITY.md#working-the-order-queue) for operating limits, synthetic screenshots and rollback.

**Verification.** Run npm run verify:release. For the existing disposable Docker harness only, set ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE and run node scripts/verify-factory-postgres.cjs separately with --handoff-pilot, --hospitality-pilot and --information-pilot. The last switch exercises the restricted edition using synthetic fixtures. No live hotel, provider, payment or SOMI environment is required.

**External blockers.** GitHub reported no hosted checks at inspection. Review migration 037 and commercial module enforcement before integration. Staff privileges, owner approval of catalogue terms, currencies, translation equivalence, operator timing, retention, real-device checks, provider custody, recovery and domain authorization remain open. An order status is not a receipt of funds. No external messages, publication, production deployment, merge, force push or separate SOMI changes.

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

### Resume the private candidate after #96

Always verify GitHub heads, open and closed reviews and workstream claims first. The following stack extends the prior #90 checkpoint 89c4e0d831d67151f7b7fe3d3395e02bd4808e85. Each branch includes its predecessor. Entries below this handoff describe earlier states. Preserve every original plan, variant, ID and pending acceptance criterion.

| Draft | Code | Checkpoint | Local suite | Journey |
| --- | --- | --- | --- | --- |
| #91 | 597c7b3 | ad07f55 | 806/806 | Request and confirm housekeeping visits |
| #92 | 38071b2 | a194d24 | 807/807 | Owner review of operational readiness |
| #93 | 8443200 | 41c3f5e | 809/809 | AURORA and HORIZON evidence and editing links |
| #94 | 8987de4 | ee53bf5 | 813/813 | Catalogue, verified orders and desk decisions |
| #95 | 0b183de | 5171cb5 | 815/815 | Read individual order updates in PULSE |
| #96 | 9da5b48 | #96 head | 819/819 | Opt in, personalize and erase stay settings |

**Reproduce locally** with Node 24, the existing locked dependencies and Chromium. Run npm run verify:release and node scripts/verify-stay-offline.cjs. For an isolated local Docker engine with the reviewed postgres:16 image only, set ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE for node scripts/verify-guest-pulse.mjs and node scripts/verify-factory-postgres.cjs --hospitality-pilot. Use --handoff-pilot and --information-pilot separately for the owner launch paths. Never supply a live database.

**External blockers.** No GitHub checks were reported on #91–96 at inspection. Recheck runner status independently. Review 034–036, role separation, commercial module enforcement, event retention and backup recovery with the shared-core owner. Confirm operating hours, staff coverage, approved menus and privacy notices with the operator. Test real devices, domains, identity and provider permissions separately. No public release, payment, external notification, merge, production change or separate SOMI work.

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

### Continuation from #90

| Draft | Implementation | Checkpoint | Review |
| --- | --- | --- | --- |
| #91 | 597c7b3 | ad07f55 | Housekeeping windows and staff confirmation |
| #92 | 38071b2 | a194d24 | Operations at launch |
| #93 | 8443200 | #93 head | Staged search and traveler questions |

GitHub reported no checks for these branches at inspection. Keep the stack in order for review. Prior entries below are historical. Fetch and verify remote heads, open PRs and active claims before editing. Preserve the full original scope, IDs and all pending gates.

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

The private owner overview combines current GENESIS terms, verified activation evidence and room register discrepancies. FLOW supports confirmed transfers before work starts and preserves the original visit and rating when a guest requests further help. PULSE uses a network-only guest view and a generic offline fallback. The install shortcut never embeds a credential. No background replay or push delivery.

Node 24.22.3 passed npm run verify:release with 803/803 tests, 452 syntax checks, 61 SQL sources and the QR reference. Chromium 156 passed the offline test and both TLS pilots with synthetic sessions. Each pilot used a disposable PostgreSQL 16 cluster, 33 migrations and 28 fixtures.

Fetch all remote heads and inspect PRs, code, state and active claims before branching from the newest confirmed checkpoint. Continue SOV-12 / 13 housekeeping appointment requests in hotel local time. Reuse the guest session, FLOW task, staff queue and PULSE. Distinguish requested time from staff confirmation. Test privacy changes, conflicting work, timezone transitions, checkout, revocation and duplicate submissions. Continue independent hotel readiness and AURORA / HORIZON work while external gates remain open.

External gates remain open. GitHub reported no checks on #87–90 at inspection. Review migrations 032–033 and receipt retention with OMEGA before integration. Physical QR, installation and offline checks on actual iOS and Android, hotel acceptance, approved identities, production HTTPS and provider permissions are outstanding. No live property or SOMI INN changes, external messages, payment, merge or deployment.

See DEVELOPMENT_LEDGER.md for reproduction. Earlier resume instructions below describe their historical branch tips.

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

# PROJECT SOVEREIGN · Commercial P0 handoff

## Resume without overwriting another session

Use the newest verified head in GitHub. At this checkpoint the ALPHA branch is feature/sovereign-accelerated-arrivals. The last state commit on the branch contains this handoff and updates the five checkpoint files. Its parent is the code checkpoint. Compare both against the open PR and branch tip before continuing. Check all open and recently closed PRs, remote refs, local changes and [writer claims](ACTIVE_WORKSTREAMS.md). Create a new feature branch from the selected tip. Do not merge the stack automatically, rewrite another session's refs, deploy or use real guest data. The original checkpoint was [#59](https://github.com/margaryanlabs/Atelvian/pull/59) at f7020aadc02a7d0f9cb28e541778ae18e98dd83a.

Read AGENTS.md, [baseline](MASTER_PLAN.md), [original master plan](https://github.com/margaryanlabs/Atelvian/blob/docs/project-sovereign/docs/ATELVIAN_MASTER_PLAN.md), [current addenda](ATELVIAN_MASTER_PLAN.md), [priority decision](COMMERCIAL_EXECUTION_PRIORITY.md), [execution protocol](SOVEREIGN_EXECUTION.md), [state](CURRENT_STATE.md), [next actions](NEXT_ACTIONS.md), [registry](TASK_REGISTRY.md) and [ledger](DEVELOPMENT_LEDGER.md). Newer dated decisions take precedence for the affected scope. Earlier task IDs and deferred acceptance requirements remain in force.

## Saved increments

All increments below are private candidates on successive draft branches. The first SHA is the implementation. The second is the saved state for that stage. The ledger includes individual checks, CI run links and remaining gates. Earlier counts refer to the tests present in that revision.

| PR | Code | State | New evidence |
| --- | --- | --- | --- |
| [60](https://github.com/margaryanlabs/Atelvian/pull/60) | 04f3a15 | e943a5e | Per-request geography, evidence, correction, retraction and AM exclusion |
| [61](https://github.com/margaryanlabs/Atelvian/pull/61) | 157e2f3 | 6a05fdd | Owner confirmation of a reviewed receipt against the private proposal and candidate |
| [62](https://github.com/margaryanlabs/Atelvian/pull/62) | 6a9ab44 | e9253fb | [MERIDIAN](MERIDIAN.md) manual trial, settings, restrictions, history and suspension |
| [63](https://github.com/margaryanlabs/Atelvian/pull/63) | dfe4203 | 631ae40 | [EN/RU inquiry rehearsal](sovereign-23/inquiry/) for fictional properties only |
| [64](https://github.com/margaryanlabs/Atelvian/pull/64) | b496803 | df4d6ff | Offline two-cluster commercial rollback and quarantine drill |
| [65](https://github.com/margaryanlabs/Atelvian/pull/65) | 3d2709c | 2ba1805 | [Flagship](sovereign-22/flagship/) form, strict Origin and replay through qualification |
| [66](https://github.com/margaryanlabs/Atelvian/pull/66) | 19a39e4 | 3c1624c | [Consent withdrawal](sovereign-22/consent/) and separate custodian field clearance |
| [67](https://github.com/margaryanlabs/Atelvian/pull/67) | ae04de4 | 24a23af | [WebKit WPE and Chromium QA](sovereign-26/p0-browser/) with serial teardown |
| [68](https://github.com/margaryanlabs/Atelvian/pull/68) | 5e620d1 | cbb6c4f | [Information and contacts only](sovereign-23/information/) under G21 approval |
| [69](https://github.com/margaryanlabs/Atelvian/pull/69) | 33ecddd | 38bc893 | [Founder Command](sovereign-10/command/) receipt states and effective plan counts |
| [70](https://github.com/margaryanlabs/Atelvian/pull/70) | aa99d77 | 1d5d83c | [Shared intake budget](FOUNDER_SOVEREIGN.md#shared-presentation-budget) across database connections |
| [71](https://github.com/margaryanlabs/Atelvian/pull/71) | 13c1944 | 27276e5 | [Commercial privileges](FOUNDER_SOVEREIGN.md#commercial-transaction-boundary) checked inside each transaction |
| [72](https://github.com/margaryanlabs/Atelvian/pull/72) | 24e23a9 | 5ded96e | [Manual reply decisions](FOUNDER_SOVEREIGN.md#manual-reply-decisions) with channel-specific proof and revocation |
| [73](https://github.com/margaryanlabs/Atelvian/pull/73) | ae40ebb | 166b7df | [Verified mailbox objections](FOUNDER_SOVEREIGN.md#verified-mailbox-objection) survive contact clearance |
| [74](https://github.com/margaryanlabs/Atelvian/pull/74) | 3a787ce | 1df5028 | [Controlled transitions](FOUNDER_SOVEREIGN.md#receipt-writer-boundary) and restricted history writes |
| [75](https://github.com/margaryanlabs/Atelvian/pull/75) | 2b891a4 | b4d1d8f | [Separate attestations](FOUNDER_SOVEREIGN.md#independent-reply-evidence) for reported sends, deliveries and responses |
| [76](https://github.com/margaryanlabs/Atelvian/pull/76) | 378a087 | 7fc10d9 | [Founder Command v2](FOUNDER_SOVEREIGN.md#founder-command-evidence) counts each current receipt once per reported event |
| [77](https://github.com/margaryanlabs/Atelvian/pull/77) | de5514b | a0cb61f | GENESIS creation and independent price and plan checks |
| [78](https://github.com/margaryanlabs/Atelvian/pull/78) | 4f66f1a | 45449e0 | Founder work queues and trial extensions |
| [79](https://github.com/margaryanlabs/Atelvian/pull/79) | 8447c30 | 5fb9b30 | Front desk, verified guest experience and approved answers |
| [80](https://github.com/margaryanlabs/Atelvian/pull/80) | 648bea6 | 714a9ea | Commercial readiness, AURORA and HORIZON review |
| [81](https://github.com/margaryanlabs/Atelvian/pull/81) | 16e66cc | dee10b3 | [Reservation desk](OWNER_COMMAND.md#reservation-desk) with allocation and conflict handling |
| [82](https://github.com/margaryanlabs/Atelvian/pull/82) | 5639f54 | branch tip at save | [Room inventory through verified guest access and turnover](OWNER_COMMAND.md#rooms-and-arrivals) |

## Accelerated continuation

Follow the [approved sequence](COMMERCIAL_EXECUTION_PRIORITY.md#accelerated-commercial-execution--owner-direction-after-76) across priority tiers. Independent product work continues while external acceptance is pending. Check [current state](CURRENT_STATE.md), [next actions](NEXT_ACTIONS.md), [registry](TASK_REGISTRY.md) and [ledger](DEVELOPMENT_LEDGER.md) on the same SHA. Every previous deferred item remains in scope.

### Current handoff · #82

ALPHA · SOV-11 / 12 / 13 / 24A · feature/sovereign-accelerated-arrivals from #81 dee10b30aeff4e7eb145bb7f0c63e58e5be74888. [Implementation 5639f54](https://github.com/margaryanlabs/Atelvian/commit/5639f54328e746624bd2823e0127f76487e7f68d). The following documentation commit is the state checkpoint. The [room board](OWNER_COMMAND.md#rooms-and-arrivals) connects manager inventory, phone and walk-in requests, allocation, inspection, local check-in, [one-time guest pairing](VAULT.md#reception-pairing), guest service and rating, revocation and due checkout through cleaning and reinspection. Existing CONTINUUM, UNITY, VAULT, FLOW, GUARDIAN, MERIDIAN and account paths remain authoritative. Information-only properties stay excluded. Manual verification by hotel staff is required.

Next under [accelerated execution](COMMERCIAL_EXECUTION_PRIORITY.md#accelerated-commercial-execution--owner-direction-after-76), reconcile owner-approved GENESIS categories with operational inventory in a private review. Compare currency, minor units, capacity and physical counts. Preserve mismatches and require explicit hotel confirmation before any change. Reuse factory-inventory, profile approval and room.board. Continue Guest Intelligence with a stay-scoped in-app inbox for service updates, using FLOW and the existing PULSE reference. Test read state across restart, revocation and checkout before any opt-in transport. Keep independent Founder and CRM work moving while providers are pending.

Private candidate only. Shared-core review of migration 030, provider access and rate controls, approved inventory and identity procedures, retention, physical QR and device testing, real hotel and owner acceptance remain open. No production, SOMI, delivery, payment or merge.

### Acceptance through #81

All data in the browser tests was synthetic. The private sequence builds on #76 at 7fc10d911841200b3a4469ed3407b7fc58944c88. The five implementation and handoff pairs are cumulative and unmerged. No database migration or package change was required.

| Area | Exercised locally | Still independent |
| --- | --- | --- |
| GENESIS | Six-page first revision, protected previews, approved price and exact modules after restrictions, stale and expired evidence | Authorized assets, terms, prepared operator timing and production decision |
| Founder and CRM | Receipt queues, withdrawal, owner decisions, approved trial extension, replay and access loss | Real provider custody, lawful contact, approved delivery and response evidence |
| Hotel Command | Local-day arrivals, departures and debt, pending request confirmation, inventory conflict, decline, role boundaries | External PMS integration and live hotel acceptance |
| Guest | Manager draft and owner decision, exact-language answer, withdrawal, requests, DND, service completion, rating, revocation | Real reception verification, physical QR scan, install and device acceptance |
| Launch | Release and activation checks, private search proposals, structured fields and information-only restrictions | Street address evidence, DNS and TLS, live discovery, measurements and authorization |

Hosted runs returned startup_failure before jobs. The cause is unverified. Retain the local results and rerun the same checks in a working runner before relying on CI.

## Remaining P0 work

1. **SOV-05, 06, 07, 08.** Run independent prepared-operator timing under 15 minutes, preserve timed evidence and validate owner-approved identity, tenant mapping, assets, translations and rights. Complete accessible hardware review and approved publication and rollback operations. G21 remains a scoped private candidate. G23 review and enrollment confer no live payment or deployment.
2. **SOV-10, 22.** Manual draft decisions are private. Review matching beyond a single normalized address and independently verify custody of delivery and response evidence before any external connector. Decide on approved independent evidence custody and review the restricted receipt writer. Do not count a draft, state label, owner association or approval as a send, delivery or response. Keep AM excluded. Platform role delegation and domains still need independent review.
3. **SOV-16, 24, 24A.** Review actual provider roles, account recovery and grants with the shared-core writer. Reconcile commercial offers and internal plan limits before activation. Verify agreement, module tests, approved prices, term changes and controls independently. Approve privacy text, cross-channel suppression, retention, archival reconciliation, trusted source protection and operating limits. Complete live backup and recovery acceptance separately. Hosted CI startup failures require repository-level investigation. Local checks cannot establish hosted success.
4. **SOV-23.** User reports owner confirmation of information and contacts only. Leave the separate Somiinn repository, DNS, production and real accounts untouched. Its last read-only checkpoint was 134c4616578eb59d7b125cad877dbc6257f78a83. Recheck its head before any authorized follow-up. Real content, image rights, verified contacts, domain and pilot acceptance remain pending. Prior Direct Inquiry, payments, delivery and service requirements stay deferred for this scope. No synthetic acceptance may authorize live changes.

P0 is partial. Preserve SOV-01 and SOV-26 as continuous work. Keep the original tier assignments under the accelerated sequence. P1 covers SOV-11–15 and SOV-18–21, P2 for all remaining design and flagship acceptance, SOV-09, SOV-17 and optional G24, then P3 for SOV-25. Retain the full registry, extensions, design variants and commercial dependencies.

## Local validation

Use the repository lockfile, Node 22 and a reviewed Playwright setup outside shipping dependencies. See the [browser runbook](sovereign-26/p0-browser/) and [commercial contract](FOUNDER_SOVEREIGN.md). No credentials or database URLs are embedded here.

```sh
npm run verify:release
export ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE
npm run verify:db:isolated
FACTORY_BROWSER=chromium npm run verify:p0:browser -- flagship-pilot command-pilot inbox-pilot handoff-pilot settings-pilot
FACTORY_BROWSER=webkit npm run verify:p0:browser -- information-pilot
npm run verify:p0:browser -- activation-pilot hospitality-pilot
node scripts/verify-factory-postgres.cjs
node scripts/verify-recovery.mjs
```

Use only a disposable local Docker daemon with the reviewed postgres:16 image already available. Reserve sufficient space for two clusters before the recovery drill. Never substitute a hosted application database. The identity rehearsal uses the real SDK with local synthetic responses. Physical devices, field performance, provider verification and owner checks remain independent. Roll back exposure by disabling optional surfaces, revoking links and retaining private audit evidence. Avoid destructive migration rollback.

### #81 validation detail

- Node 22.24.0 release preflight passed 784 tests, including SQL source and QR reference checks.
- Chromium ran both activation-pilot and hospitality-pilot in the P0 matrix. WebKit ran hospitality-pilot and information-pilot. The restricted property denied the reservation desk for both canonical and uppercase IDs. The unrestricted manager confirmed a request, received a conflict for overlapping inventory, declined that second request and completed the service path through guest rating. All actions used synthetic actors.
- The disposable recovery rehearsal passed with two separately initialized PostgreSQL 16 clusters, 29 migrations and 26 fixtures. Compared restored rows, policies, inventory nights, audit and quarantined identities. Verified commercial restrictions and rollback on audit failure. Local restore and checks took 4,390 ms. This is a fixture measurement only. Actual provider recovery and performance remain unverified.

### #82 validation detail

- Node 22.24.0 · 37 focused tests and 793 release tests passed. PostgreSQL 16 · 30 migrations and 27 SQL fixtures. Chromium 156 and WebKit 26.5 completed the hospitality pilot, including concurrent redemption and due checkout. WebKit also passed the information-only pilot. Two-cluster recovery passed including cancellation of pending codes. The full Chromium Factory regression passed all 29 groups. The initial full run timed out waiting for the G21 decision form after the five-minute profile window. The disposable harness now issues a fresh synthetic profile grant at the start of G21. Application expiry checks and guest code lifetime are unchanged. The complete Node 22 rerun passed including G21–23 and ARCHITECT.
- Run `node --test test/{reception,unity-workspace,identity-vault,identity-access,postgres-adapter,meridian,continuum}.test.mjs` in Bash and `npm run verify:release`. The preflight includes syntax, SQL delimiter and QR reference checks. Locked dependencies are unchanged.
- Use the disposable guard above. Run `node scripts/verify-factory-postgres.cjs --hospitality-pilot` with FACTORY_BROWSER set separately to chromium and webkit. For each engine the arrival and occupied views covered 12 viewport sizes each. A fresh guest context opens the entry form and redeems the code. The prior guest capability survives issuance and fails after redemption. Only one competing exchange succeeds. The final separate departure checks stale forms, assignment, housekeeping and inspection. [Screenshots](OWNER_COMMAND.md#rooms-and-arrivals) omit all credentials.
- WebKit WPE used Playwright 1.62.1 with QA-local Debian libraries. The system cache missed local libraries. The MiniBrowser loader and rendered QA document were checked before skipping the host probe for QA alone. The information-only pilot denied direct GET and POST with both property ID cases. Staff sessions, test attempt guard and property data were synthetic. Physical scanning, Safari and real account controls require separate acceptance.
- `node scripts/verify-recovery.mjs` restored an archive into a fresh networkless cluster and quarantined pending pairing, guest and staff access. Local restore and checks took 5,142 ms for this fixture only. GitHub Actions returned startup_failure for [push](https://github.com/margaryanlabs/Atelvian/actions/runs/50834819280) and [PR](https://github.com/margaryanlabs/Atelvian/actions/runs/50834866963) on the code commit. Both job lists were empty. Cause unverified.
- Rollback by withdrawing the affected desk scope, revoking active and pending access through VAULT and disabling the new surfaces. Preserve operational history, reservations, room nights, migration 030 and the recovery hold. Reconcile uncertain responses before retrying.
