# Cycle 035 — Owner Command
Parent 0238a05d12b4f72a45860aedb078a12113be1aaa. Public /workspace-demo now uses a separate read-only Owner Command experience, generated from the existing isolated Imperial application scenario (one independently created scenario per server, no public role switch or mutation). Seed one fictional housekeeping request through existing guest confirmation flow. Nine navigable views: Overview, Reservations (status filter), Rooms, Guests, Operations, Finance, Website & brand, Growth, Membership. Values derived from existing sample reservation ledger, room records and PULSE. No guest identities, session tokens or internal object IDs rendered; no fabricated occupancy, accounting revenue, profit or ranking. No new external service, actual customer data, real payment, auth, live PMS or deployment. Old Imperial local role-switching interface remains isolated.
34 isolated JavaScript assertions on owner rendering with representative fixture and minimal query adapter passed. Native end-to-end reference scenario and HTTP tests authored, not executed here; browser/mobile acceptance not performed. Previous CI startup_failure and DB acceptance unresolved. Next: guest/staff customer UX, authenticated read/write integration with persistent adapters and actual visual/media QA.

## Daily hotel work

In the private Studio open Owner overview. Today's front desk shortcuts use the hotel timezone at the service snapshot, including around midnight. They filter confirmed reservations in the existing 500-row window. The balance view covers all dates and shows the remaining amount per confirmed row. These are scheduled arrivals and departures. The report cannot confirm physical occupancy, collect funds or change a booking.

When UNITY is connected, follow waiting and active work into the same hotel's authorized service queues. Open Guest answers for the [manager and owner workflow](UNITY.md#guest-answers). Every destination checks its own access. A direct URL grants no roles.

Synthetic [overview](sovereign-05/hospitality/overview-1440.jpg) · [mobile ledger](sovereign-05/hospitality/ledger-390.jpg).
