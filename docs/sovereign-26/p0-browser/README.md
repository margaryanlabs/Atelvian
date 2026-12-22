# P0 browser rehearsal

Use Node 22, the locked application dependencies, Playwright on the QA module path, the requested browser with its system libraries, OpenSSL and a reviewed local postgres:16 image on a local Docker socket. Reserve disk space for a fresh cluster. The runner uses one cluster at a time and exits on the first error. Review the individual scenario log before retrying. No public server, real account or hosted database is needed.

```sh
export ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE
FACTORY_BROWSER=webkit npm run verify:p0:browser
FACTORY_BROWSER=chromium npm run verify:p0:browser -- flagship-pilot settings-pilot
```

Each name also runs independently via node scripts/verify-factory-postgres.cjs with a double dash before the name. Chromium is the default, using CHROME_BIN or /usr/bin/chromium. WebKit uses the installed Playwright build. An unknown engine cannot silently select another browser. The release preflight checks syntax in both .cjs and .mjs files. It does not execute Docker or launch browsers.

| Scenario | Evidence under test |
| --- | --- |
| onboarding | Three fictional tenants, local identity transport, prepared sessions, invitation and membership checks |
| flagship-pilot | Native form submission, strict Origin, rate decision, consent, durable receipt and founder review |
| inbox-pilot | Founder-only access, repeat enquiries, optimistic edits, manual property checks and consent withdrawal |
| command-pilot | Founder aggregates, current term expiry, repeat and withdrawal handling, role revocation |
| handoff-pilot | Owner-only association of a checked receipt with an offer and candidate, suspension and removal |
| settings-pilot | Manual trial, dependency restrictions, hotel restore, suspension and role revocation |
| information-pilot | Owner-only contact page, denial of inquiry and other pages, scope and media withdrawal |
| inquiry-pilot | EN/RU stay inquiry rehearsal, local dates and capacity, withdrawal and session checks |
| journal-pilot | Responsive editorial content, history, scoped contacts and withdrawn media |
| library-pilot | Openings, navigation, copy edits, release isolation and owner decisions |
| cinema-pilot | Cinema view, accessible navigation, motion, resource checks and revocation |
| activation-pilot | Prepared copy, generation, approved media and private enrollment |
| owner-pilot | Owner role, scheduled arrivals and departures, partial cash, balances and private hotel report |
| hospitality-pilot | Reception, verified stay, service orders, acknowledgement within guest history, housekeeping and revocation |

## Scope of this run

Node 22.24.0, Playwright 1.66.1 and WebKit WPE 27.2 on Linux. The worker used QA-local Debian libraries and verified the MiniBrowser loader and a rendered document separately because the default dependency probe consulted the system cache. Playwright host validation was skipped only in that temporary QA environment. No skip is configured in the project. An earlier attempt at concurrent clusters exhausted temporary disk space. Repeat affected cases sequentially. The reference images show synthetic data. Inspect the [mobile form](request-344.jpg), [receipt](receipt-344.jpg), [founder list](overview-1440.jpg) and [withdrawal](withdrawal-344.jpg).

These results do not establish iOS Safari or physical Fold behavior, assistive technology acceptance, operator completion time, provider delivery, field performance, publication rights or owner approval. Keep those checks open. Omit FACTORY_BROWSER for the original Chromium selection. The runner makes no changes to production configuration.

All nine original WebKit scenarios (before information-pilot) passed individually after retries. Each ran 24 migrations and 21 SQL fixtures. The local three-hotel SDK rehearsal denied 24 foreign reads. Browser checks included 24 Flagship, 60 inbox, 24 handoff, 36 settings and 36 inquiry viewport checks. Journal covered 12 viewport sizes and double text. Design Library covered 144 opening checks, six navigation variants and 24 populated website checks. Cinema covered 12 viewport sizes and 24 room titles, with no reported page errors. Zero encoded sizes in WebKit resource timings do not prove zero network cost.

The first Cinema run used a Chromium-specific test assumption that navigator.connection was always present. The harness now emulates a missing connection object for the synthetic saveData case and asserts the emulation took effect. This verifies the player response when the signal is available. It cannot establish that every device exposes the signal. The shipping player is unchanged. Forced teardown of the specific disposable container now includes its anonymous volumes, including on setup or fixture failure.

### Reception acceptance

Use the existing hospitality-pilot and information-pilot scenarios. The hospitality fixture now starts with manager registration of an approved synthetic category and room. Reception records a walk-in and the manager decides the reservation. Staff inspect and check in through the browser. A separate guest context starts without a cookie, exchanges the one-time code through the account handler and follows the existing service journey. Two independent redemption attempts compete for an earlier code. The pilot also seeds a separate historical stay for checkout and turnover. The broader Factory regression keeps its original ledger expectations and skips that last historical seed.

Keep the session and all pairing codes private. FACTORY_STAFF_QA captures only the board and blank entry form for the new flow. Never capture the credential display. The internal provider fixture disables login and uses a guest-only attempt stub. Verify the real deployment's durable rate guard separately. Use the information-only pilot to check both case variants of the property ID and direct GET and POST denial.

### GENESIS resumption and guest order history · #112

The onboarding rehearsal passed again with WebKit WPE 26.5 on Linux and a disposable PostgreSQL 16 cluster (38 migrations and 29 SQL fixtures). All three fictional properties completed preparation after sign-out and return. Checks covered the independent G20 decision, invitations, revoked sessions and 24 denied cross-property reads. See [phone](../../sovereign-05/timing/webkit-preparation-390.jpg) and [desktop](../../sovereign-05/timing/webkit-preparation-1440.jpg). Automated timings include the test browser and cannot certify the operator target.

The Playwright system dependency probe did not see the QA-local libraries. We verified the loader dependencies and a separate rendered document and skipped the host probe only for this isolated WebKit run. The project keeps the default dependency checks. Physical device acceptance and Safari remain open.

The Chromium hospitality pilot used a separate fresh cluster. It exercised guest acknowledgement on page two of the unread list, persisted counts, staff actions, revocation and 517 orders. See [guest history](../../PULSE.md#continue-through-guest-orders). Run the owner pilot separately for the hotel ledger. Both pilots now belong to the P0 matrix.
