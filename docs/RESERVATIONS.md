# Cycle 007 — Direct Reserve & revenue reference
Inventory per room type and calendar night; checkout date excluded. Staff-generated inquiries do not hold inventory. Confirmed bookings consume one unit per night. Single-process synchronous check and update rejects conflicts; production must use a database transaction with inventory locks/constraints and idempotency. No direct guest endpoint, inventory holds, room assignment or connection to check-in yet.
Rate overrides by date, flat per-booking optional extras, immutable quoted total at confirmation, explicit repricing on unpaid amendment. Amounts are integer minor units; no assumed taxes or fiscal receipt integration. Payment status independent of reservation state; cash entries are records only, not electronic processing or proof of funds. Receipt replay is idempotent within property. Paid cancellation/amendment blocked pending refund workflow.
Four configured booking modes; connected PMS/external fail closed. Adapter contract includes availability, rates, reservation lifecycle and webhook verification. No provider authorized, no network calls, fresh availability alone cannot confirm a provider booking. No live deployment.

## Reception quote review

In the private pilot, open Rooms and arrivals → New reservation request, select a registered category and review a phone or walk-in stay. The indicative count requires a single physical room with no allocated night in the entire half-open stay. It does not promise housekeeping readiness. A zero count still allows a non-binding inquiry. A separate reservation decision rechecks and allocates the room.

The read uses hotel-local dates, capacity, scoped membership and the reservations entitlement when enabled. Review shows the effective nightly rates, currency and total. Change dates or party preserves prior input. The comparison key includes the property, intake fields, request key and every priced night. It carries no authority to set a price. The transaction checks the database quote before commit, rolls back a changed amount and returns the new quote for explicit review. Original request replays retain the captured quote. An earlier unreviewed browser form must be reopened.

Synthetic browser evidence · [phone size](sovereign-05/hospitality/desk-quote-390.jpg) · [desktop](sovereign-05/hospitality/desk-quote-1440.jpg). The private pilot changes the first night between review and submission and verifies no reservation was created, then edits and submits the reviewed request twice. It also checks an overlap and an adjacent stay. No guest contact or charge.

Rollback · disable the desk pilot or revert the reviewed form and its two application actions together. The existing reservation function, confirmation, records and schema remain intact.
