# Cycle 035 — Owner Command
Parent 0238a05d12b4f72a45860aedb078a12113be1aaa. Public /workspace-demo now uses a separate read-only Owner Command experience, generated from the existing isolated Imperial application scenario (one independently created scenario per server, no public role switch or mutation). Seed one fictional housekeeping request through existing guest confirmation flow. Nine navigable views: Overview, Reservations (status filter), Rooms, Guests, Operations, Finance, Website & brand, Growth, Membership. Values derived from existing sample reservation ledger, room records and PULSE. No guest identities, session tokens or internal object IDs rendered; no fabricated occupancy, accounting revenue, profit or ranking. No new external service, actual customer data, real payment, auth, live PMS or deployment. Old Imperial local role-switching interface remains isolated.
34 isolated JavaScript assertions on owner rendering with representative fixture and minimal query adapter passed. Native end-to-end reference scenario and HTTP tests authored, not executed here; browser/mobile acceptance not performed. Previous CI startup_failure and DB acceptance unresolved. Next: guest/staff customer UX, authenticated read/write integration with persistent adapters and actual visual/media QA.

## Daily hotel work

In the private Studio open Owner overview. Today's front desk shortcuts use the hotel timezone at the service snapshot, including around midnight. They filter confirmed reservations in the existing 500-row window. The balance view covers all dates and shows the remaining amount per confirmed row. These are scheduled arrivals and departures. The report cannot confirm physical occupancy, collect funds or change a booking.

When UNITY is connected, follow waiting and active work into the same hotel's authorized service queues. Open Guest answers for the [manager and owner workflow](UNITY.md#guest-answers). Every destination checks its own access. A direct URL grants no roles.

Synthetic [overview](sovereign-05/hospitality/overview-1440.jpg) · [mobile ledger](sovereign-05/hospitality/ledger-390.jpg).

## Reservation desk

Open Reservation desk from the daily owner overview or service coordination. This separate UNITY page uses CONTINUUM and the current authenticated property. It is available for properties in the configured Factory publishing set, except information-only properties. An active staff role with property-wide coordination and reservation access is required. The G14 report remains read-only. The desk does not change the public booking mode or enable new public intake.

1. Find the pending request by stay dates, channel, party size and quoted total. Verify the full request and room type references against the hotel record before acting. No guest name or personal contact is shown.
2. Select a decision and acknowledge the verification. Confirmation attempts to allocate the requested nights atomically. Declining cancels an unpaid pending request. Neither action emails a guest or takes payment.
3. Check the resulting status on the highlighted reservation. A concurrent change, competing allocation or lost access can prevent confirmation. After an ambiguous outcome, check the ledger before retrying. Contact the guest through the hotel's authorized process.

Views cover the latest 500 records, 12 per page. Completed stays are outside this decision queue. The desk cannot cancel confirmed bookings, edit the quote, issue a payment or check in a guest. Restricted access, a missing scope or an invalid version fails closed. Operations on existing requests follow the existing [MERIDIAN](MERIDIAN.md) servicing policy.

For disposable browser verification use `npm run verify:p0:browser -- activation-pilot hospitality-pilot`. The hospitality fixture now confirms through the browser before check-in. A second request competes for the same room and remains pending until the manager explicitly declines it. Run the information-only pilot for the independent access boundary.

Synthetic [desk](sovereign-05/hospitality/reservation-desk-1440.jpg) · [mobile decision](sovereign-05/hospitality/reservation-desk-390.jpg) · [confirmed request](sovereign-05/hospitality/reservation-confirmed-390.jpg).

## Rooms and arrivals

SOV-11 / 12 / 13 · private candidate. From Hotel Command, the service queue or the reservation desk, open **Rooms and arrivals**. The route is `/team/{propertyId}/rooms`. The same private property list and information-only exclusions as the reservation desk apply. Use a staff session. The owner report and the public website stay read-only.

| Step | Authorized user | Expected result |
| --- | --- | --- |
| Manage inventory | Owner or manager | Check the approved category, capacity and nightly base rate in hotel currency. Register each physical label against its category. The property room limit applies. Each new room requires inspection. |
| New reservation request | Owner, manager or reception | Record a phone call or walk-in with dates and party size. Review the server quote on the reservation desk and record the full request reference in the hotel's authorized records. Confirmation allocates the nights. Only a repeated submission of the same form with the same details reuses that request. |
| Arrivals today | Same three roles | Match the booking reference to the allocated room. Resolve active service and complete turnover. Mark the room ready only after physical inspection. Verify the guest against hotel records and enter departure time in the hotel's timezone. |
| In house | Same three roles | Verify the guest in person for that stay before issuing a code. Ask the guest to open the sign-in form using the QR or displayed address on their own device. Show the code privately. Close the screen and refresh the room to check access. |
| Revoke access | Same three roles | End current access and cancel any pending code. Reverify before replacement. The stay remains open. |
| Departure and turnover | Same three roles, then housekeeping | On or after the local departure date, confirm departure. Early departure requires reconciliation outside this flow. Checkout closes the stay, ends access and creates a cleaning request. Assign the task, have housekeeping complete it, then inspect again. |

The board groups 12 rooms per page. Today's arrivals use physical room nights, including a same-day arrival while the previous guest is still in house. Ready describes inspection status alone. Use the reservation decision to check available nights. The server checks the reviewed booking and room revisions, active services and every allocated night. Departure is derived from the hotel's local date and submitted time. A skipped local time is rejected. For a repeated clock hour PostgreSQL's timezone resolution applies. Verify any ambiguous departure with the hotel.

Inventory approval and identity checks are human attestations. Never enter guest names, contact details, identity documents or credentials as room labels. No automatic import of public copy or GENESIS proposals. The [commercial rules](MERIDIAN.md) continue to gate new inventory and requests in commercial mode. Existing stay servicing remains available. There is no external delivery, PMS synchronization or payment action. Review the ledger and current room before retrying an uncertain result.

[Mobile check-in](sovereign-05/hospitality/arrival-ready-390.jpg) · [Occupied room](sovereign-05/hospitality/arrival-occupied-1440.jpg) · [Guest entry](sovereign-05/hospitality/reception-entry-390.jpg) · [Access contract](VAULT.md#reception-pairing)

## Private onboarding and recovery

Owner overview shows current GENESIS proposal amounts in offer currency, independently from reservation accounting and CRM estimates. Open the hotel proposal for scope and terms. Use the property view to reconcile approved room counts, capacity and reference rates with registered inventory. Confirm corrections with the hotel. This read cannot change availability, prices or assignments.

Use quality evidence and Activation to inspect remaining approvals. The overview also checks the room register before reporting its own checklist as complete. A completed review has no effect on billing, publication or module permissions. If evidence cannot be loaded, recheck Activation. Guest follow-ups opens the authorized team queue for this property.

## Operations in Launch review

For a staged hotel whose effective plan includes operations, open Publishing → Launch review. Compare the register, cleaning backlog, pending inspections and team coverage with the GENESIS profile before enabling guest services. Use Reconcile rooms and rates for per-category differences. Where configured, open staff access, turnover or housekeeping visits directly.

The review uses the owner snapshot at the displayed hotel time. Roster counts are eligible department memberships only. Confirm the duty roster separately. Commercial evidence, operational status and permission to publish remain independent. Unavailable data is shown as unavailable. Information-only releases do not load this panel or its data.

## Service catalogue reconciliation

In the private reception pilot, Owner overview → Compare services and prices opens Digital property. The owner can follow links to the approved profile and desk catalogue. The review groups approved services in the hotel's primary language and operational offers by normalized name. Only Unicode compatibility, case and whitespace differences are ignored. Verify translations and what each price includes manually. The comparison has no write or publishing action.

A group with multiple active offers or multiple approved items needs manual review. Hidden offers are labelled separately. Prices compare whole GENESIS units with exact desk hundredths, including zero. A missing approval, missing offer or changed price remains visible. For more than 500 desk entries the review reports that the comparison is unavailable. The owner query returns no service IDs, order history, access credentials or guest information for this comparison. The restricted edition does not offer this review.

Synthetic comparison views at [390 px](sovereign-05/catalogue/service-comparison-390.jpg) and [1440 px](sovereign-05/catalogue/service-comparison-1440.jpg).

## Catalogue checks before handoff

In the private reception pilot, an eligible plan with operations and commerce adds a service summary to Publishing → Launch review. The owner sees only counts there. From Compare services and prices, open the matching Digital property review. Check unapproved translations, unlisted and hidden offers, duplicate names and prices with reception. Correct the operational price at the desk or revise the approved profile through its existing workflow. Refresh Launch review after a change.

Owner onboarding flags unresolved comparisons when the commercial module applies. Hotels with no listed or approved offers do not have to add a service to finish this review. A missing translation is counted separately from unmatched names. A match never edits approval, activation or publication state. The restricted edition remains contacts-only.

Synthetic launch views at [390 px](sovereign-05/catalogue/launch-390.jpg) and [1440 px](sovereign-05/catalogue/launch-1440.jpg).

## Service desk shortcuts

The private Owner overview shows open service orders across all dates. Awaiting decision opens new requests. Awaiting fulfillment opens accepted orders. Both links use the same hotel's authorized reception queue. Return to the overview and refresh to see revised totals. A service order is distinct from a housekeeping task, reservation balance or receipt of payment.

## Daily order reconciliation

From Owner overview or Service orders, choose Review today’s orders. Owners and managers in the private pilot can select a calendar day at the hotel. The report includes all orders placed from that local midnight up to the next, using current status and original prices. Each currency and outcome stays separate. Amounts on declined and cancelled requests describe requested value only. Fulfillment does not establish collection or recognized revenue. An amount outside the exact display range appears as unavailable.

Choose a queue to inspect its orders across currencies. Resolved includes fulfilled, cancelled and declined outcomes. A specific date stays selected through paging and decisions. Use All dates to check older pending work. Refresh when another operator changes the queue. Reception retains its all-date permissions. The catalogue always shows current offers. No sales, tax or cashier journal is created.

Disable the daily view by reverting its shortcuts, selection and scoped query together. No stored state changes. Synthetic [mobile](sovereign-05/catalogue/daily-review-390.jpg) and [desktop](sovereign-05/catalogue/daily-review-1440.jpg) from the hospitality pilot.

## Scheduled departures and balances

Open **Departures with a balance today** in Owner overview. The list includes confirmed reservations due to depart on the selected hotel date where the booked amount exceeds recorded cash. Switch to arrivals or all departures on that date. Earlier and Later skip days without matching stays. Today uses the property time zone. Paging keeps the chosen date. Other filters return to all dates.

The daily amount sums matching stays before paging. The top summary covers all confirmed reservations in the existing window of up to 500 recent entries. A scheduled departure cannot establish occupancy or collection. Staff with manager access cannot open this owner report. Revert the owner filter, view and shortcuts together. No stored changes.

[Mobile](sovereign-05/owner/departure-390.jpg) · [Desktop](sovereign-05/owner/departure-1440.jpg) · Synthetic Chromium examples.

## Review outstanding setup

Open **Owner overview** and scroll to **Before activation**. Each pending item opens the current hotel profile, proposed terms, quality record, plan, inventory, service comparison or operator check. Contact the platform operator for a term or capacity review. An expired term, suspended access, a room shortfall and unavailable modules may need separate decisions. A registered preview alone grants no operating modules.

Use **Owner onboarding** on the activation screen to return. Refresh after corrections. The list reflects the current draft and approvals. If terms are withdrawn, previously displayed totals disappear on refresh. When all records match, private review is complete. Assigning a plan, changing a service or opening the website still requires separate authorization.

Revert the owner checklist, check identifiers, activation anchors and launch projection together. There is no migration. The operator retains the private references. [Phone](sovereign-05/owner/onboarding-390.jpg) · [Desktop](sovereign-05/owner/onboarding-1440.jpg) · Synthetic 18-room property on a 10-room trial.

Rooms and arrivals now provides [a nightly quote before intake](RESERVATIONS.md#reception-quote-review) with separate inventory confirmation.

Use [Nightly rates](RESERVATIONS.md#nightly-rate-windows) to compare current and proposed prices before changing a period. Reception can review quotes but cannot change rates.
