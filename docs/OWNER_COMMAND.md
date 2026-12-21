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
