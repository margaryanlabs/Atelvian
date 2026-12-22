# Cycle 029 — MERIDIAN
Candidate migration 012 persists enrollment, manual plan state and versioned audit. Founder registry is empty by default and seeded only by privileged verified operator, not via public API. Owner enrollment required; founder cannot assign an unenrolled hotel. No actual billing, renewal, collection or payment provider. Prices retain proposed memory model (professional $49, starter/intelligence provisional). Separate optional commercial pool required to enable commercialMode; distinct objects are not proof of credential separation.
Opt-in adapter checks new category, rate, physical room, booking request and service creation in the same transaction as mutation. Advisory lock shared with founder changes. Existing stay servicing, checkout, confirmation of pending bookings, settlement, guest orders, privacy controls and read access remain available by design. Site drafts remain editable in preview. No public publication currently exists. SQL direct calls bypass this opt-in adapter gate: not an enforcement boundary for arbitrary database clients, and not ready for public exposure. SQL role grants remain candidate only. No actual subscription revenue inferred. No production or SOMI changes.
Fixture 010 covers enrollment, founder authorization, plan room limit, feature entitlement, upgrade, audit and suspension; not executed.

## SOV-16 · Module controls v1 · candidate 021

The previous cycle record is historical. Fixtures 010 and 018 have now passed in isolated PostgreSQL 16. Candidate plan codes and prices remain unchanged. The proposed Starter, Essential, Professional and Signature catalogue in the master plan still requires signed terms and quota mapping. No automatic translation from the older plan codes.

Persistent application with commercialMode true and a separate trusted commercial pool exposes `hotel.modules.v1` and `founder.modules.v1`. These internal actions take a verified staff session and propertyId. No public RPC. Read with an empty input. Owners and managers can inspect their property, enabled commercial founders can inspect settings on enrolled properties without hotel or guest access. Read returns planVersion, version, hotel and platform disabled lists, filtered features and the latest 50 policy revisions without account IDs. This describes configuration only. Current term, capacity and role checks remain mandatory.

Replace one list with `{expectedVersion: 0, planVersion: 1, disabled: ["operations"], confirm: true}`. Restore one layer with `{expectedVersion: 1, planVersion: 1, restore: 0, confirm: true}`. Zero selects the initial empty list. Other sources must be an earlier event of the same property and layer. Only a hotel owner changes the hotel layer. Only a verified commercial founder changes the platform layer. Both actions require an assigned term, share its lock and append an immutable event with actor, plan revision, timestamp and rollback source. A rollback cannot reinstate a previous plan or approval.

Both lists only restrict. The candidate dependency rules hold new commerce when operations are unavailable and growth when the website is unavailable. Reservations remain independent of the website for phone and walk-in work. Existing stay servicing and emergency access are unchanged. G23 presents the filtered set and binds operator checks to configuration revisions. ARCHITECT and coverage-dependent G22 decisions recheck after the lock. Continue to require independent approval for these dependencies and for any expansion of commercial enforcement. Direct SQL clients remain outside this adapter boundary. Never grant executor credentials to end users.

Rehearse with `ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE node scripts/verify-factory-postgres.cjs --module-pilot` and the two-cluster recovery exercise. Reconcile post-snapshot overrides and revocations before allowing any real traffic after recovery. Keep commercial mode off on unreviewed installations.

## Studio plan settings

Opt in with commercialMode and settingsEnabled both true, isolated trusted pools and a verified session. Leave both flags off for unreviewed environments. The earlier accessEnabled invitation pilot still requires its separate composition. No schema or commercial price change. Use Your hotels → Plan and modules for the hotel layer. The server checks ownership for edits. Managers are read-only. An unregistered owner can use the existing G23 flow first.

An enabled commercial founder opens Platform settings and supplies the enrolled property UUID. No hotel search, guest records or contact details are available here. A confirmed preview can receive a manual trial with a private evidence UUID and an explicit UTC end date up to 366 days away. An active trial can be suspended using another approval reference. These are real candidate entitlement writes in the configured database. They do not collect payment, activate a paid plan or release a property. The approval record, right to assign a trial and room capacity still require independent operator checks. Settings do not translate the three legacy codes to the four proposed offers. A trial is an authorization for testing, never a sale.

Module checkboxes restrict only the selected layer. The page shows inherited restrictions, dependencies, plan version and a maximum of 50 recent configuration events. Restore from the same layer or its empty baseline. Restoring settings adds an event and cannot change the term. The page reports included modules separately from term and role enforcement. Verify capacity and all commercial gates before activation.

Use the isolated PostgreSQL harness with --settings-pilot and optional SETTINGS_QA for Chromium screenshots. Recheck --module-pilot as well. To roll back, suspend any trial requiring withdrawal and restore restrictions that should change through the proper layer. Then omit settingsEnabled to hide the controls. This preserves MERIDIAN enforcement, terms, audit and policy history.

## Trial management

Platform settings shows up to 20 recent term events for the specified property. Approval references stay private. To extend a current trial, obtain fresh documented approval, enter its UUID and a later end date within the allowed window, then confirm. The operator must verify the external approval independently. The transaction checks the current tier, expiry and configuration and rejects reuse of approval references for that property. An expired, suspended or paid term is ineligible. Reload a stale form and review the changes. Module restrictions stay in place. No billing, public access or delivery follows from an extension.

## Review upcoming deadlines

Enable both the inbox and commercial settings for an authorized founder. In Founder Command, choose Review upcoming deadlines under Hotel plans. The calendar groups current trial and active terms by UTC end date. Only the portion of the first and last day inside the rolling 168 hours counts. The database computes a new window on every request. An empty calendar needs no action.

Paste up to 20 distinct property IDs from verified owner records, one per line. The report uses the submitted line numbers and shows only matching deadlines, soonest first. An unmatched ID does not establish enrollment or any particular plan state. Open Review plan for the latest term, verify the property ID with the owner and follow the independent approval procedure above. A term can change between the report and the settings page. No payment, communication, renewal or decision is triggered by this check.

The private founder.deadlines.v1 read takes only a properties array. It uses MERIDIAN founder authorization and entitlement RLS to calculate the calendar and return matching positions, states and deadlines in one statement. It returns no property identifiers, names, contacts, evidence or event history. The private form echoes submitted IDs and links to the existing property settings route. Keep HTTP request bodies and query strings out of logs. Disable the inbox or settings to withdraw this view. No data migration or restoration is needed.

Rehearse the command pilot and review synthetic [mobile](sovereign-10/deadlines/deadlines-390.jpg) and [desktop](sovereign-10/deadlines/deadlines-1440.jpg) evidence. The calendar remains independent of CRM owner link deadlines.

## Review inactive terms

Founder Command → Review inactive terms shows expired trials, expired active terms and suspended terms. Each property counts once. A suspension stays in its own group even after the scheduled end. Status is independent of delivery, payment and publication.

With both inbox and settings enabled, a verified founder can compare up to 20 distinct property IDs supplied by authorized owners. The private report returns submission positions for matching terms. An unmatched entry discloses no other status. Open Review plan for a fresh read and review the plan history before any separate decision. The comparison cannot extend, reactivate or charge a term.

The isolated command pilot checks both timing boundaries, denial to hotel staff and revocation of founder access. [Phone](sovereign-05/accelerated/inactive-390.jpg) · [Desktop](sovereign-05/accelerated/inactive-1440.jpg) · Synthetic records only. Roll back by removing the inactive link, report and founder.inactive.v1 together. Existing deadlines and settings retain their original contracts. No migration.
