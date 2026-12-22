# Cycle 041 — UNITY / persistent service workspace candidate
Parent 0265263e1e73cd507c529db7898548ef1b0402da. Added opt-in /team and /stay browser routes with independent trusted session resolvers, exact origin/host and CSRF, bounded action forms. Private studio links to team workspace. Migration 015 adds actor-scoped property list, room-labelled task projection and management-only department directory. Team assignment and worker progress use existing versioned SQL actions; guest request, DND and rating use existing stay capability. The database remains authority. No actual identity issuer, session cookie adapter, QR pairing, verified staff names, registration, live notifications or payments. Default routes closed. Up to 500 task records; no live refresh beyond request navigation. 12 isolated JS handler/renderer checks passed with mock application and query/Buffer adapters; native HTTP tests and SQL fixture authored, not executed. Shared-state check is a mock, not proof of database integration. Full native CI, SQL/RLS, browser and owner acceptance still required. No live data, infrastructure, SOMI, paid resources or production changes.

## Guest answers

From the team workspace choose Guest answers. A manager or owner selects a topic and language, enters the guest text and identifies the internal source. Check the guest text for sensitive data before approval. The owner approves or withdraws an individual version. Approval replaces the previous answer in the same hotel, language and topic. The review window shows current entries from up to 500 recent changes. SYNAPSE remains the authority. The source, internal ID and evidence are excluded from guest HTML. A previously displayed answer cannot be recalled from an open device. A new query checks the active stay and current approval again.

Use the existing disposable PostgreSQL harness with --hospitality-pilot for real database sessions, a fictional reservation, manager draft, owner decision, language fallback, withdrawal, guest request, staff assignment, privacy, completion and feedback. This uses the same TLS and synthetic session setup as the full Factory regression. Do not supply a live database.

## PULSE and offline navigation · private candidate

Open My stay from the verified guest session. The shortcut starts at /stay without a room, token or stay ID. The manifest and icons are public assets when UNITY is configured. On a supported secure browser a fixed, hash-authorized script registers /stay-worker.js with scope /stay. No notification permission is requested.

The worker intercepts only same-origin navigation GETs for the exact /stay path. It fetches the current response without caching. A network failure returns a generic 503 page embedded in the worker, with a link back to /stay. Authorization denials and HTTP errors remain unchanged. No Cache Storage, guest data persistence, background sync or automatic resubmission. The previously rendered screen can remain visible until navigation. Never treat an offline screen as confirmation of delivery or current access.

Run scripts/verify-stay-offline.cjs with Playwright and CHROMIUM_PATH pointing to Chromium. The loopback exercise stops the synthetic server, checks the public fallback and then restores the server with guest access denied. It does not establish actual device installation, push delivery or physical QR acceptance. To retire a deployed worker, replace the same script URL with a reviewed unregistering version before removing registration. Hiding the install link alone cannot remove an existing worker.

## Service orders in the private access pilot

From the digital guest card open Hotel services. Pick a quantity and read the total before confirming. SQL determines the amount from an active versioned catalogue entry. Repeating the same form returns the same order. A new submission from a fresh form is a new order. Refresh My orders for decisions. Contact reception directly for changes.

In Service orders, owners and managers offer or hide items. Reception can decide requests but cannot change the catalogue. The room label comes from an active stay on the same property. No label is shown for departed guests. Reconcile an accepted order by confirming prior fulfillment or cancelling it. There is no implied entry permission, payment, stay extension or automatic provider booking. The original report, catalogue and guest history keep their 500-row windows. The reception order queue pages independently. This menu uses the private access pilot and the configured reception allowlist. It is closed in commercial mode and the restricted edition.

Migration 035 adds scoped decision auditing. Review it with the shared-core owner. Roll back the routes first, retaining orders, price snapshots and audit history. Verify module enforcement, accounting terms and approved menus separately before commercial activation.

## Correcting a service price

In Service orders → Catalogue, an owner or manager opens Change price, enters the new price in the displayed hotel currency, confirms the scope and saves. Use a decimal point and at most two fractional digits. Zero is allowed. Check the current offer before retrying a stale or unchanged price. A hidden item remains hidden. The new version applies to new orders. An older form must be refreshed. Replaying a previously accepted submission with its original request key still returns the original order. Existing orders keep their original price and quantity.

Migration 037 uses the existing catalogue version, management policies and audit table. The event records the property, staff actor, action and time. The event has no price history. Correct the approved site separately through the existing profile review. To roll back, disable the price editor and its action first. Restore a price only by an authorized new decision against the latest version. Never rewrite orders or remove audit records.

Synthetic editor checks at [390 px](sovereign-05/catalogue/price-editor-390.jpg) and [1440 px](sovereign-05/catalogue/price-editor-1440.jpg).

## Working the order queue

In Service orders, Open combines new and accepted requests. New and Accepted isolate the corresponding decision. Every open queue is ordered by placement time, oldest first. Resolved shows fulfilled, declined and cancelled orders, newest first. Placement times use the hotel timezone. Each page holds up to twelve orders. The counters cover the property across all dates. Newer completions cannot push an unresolved request out of the queue. A decision returns to the first page of the selected queue. Refresh for the latest data when another operator is working.

The private desk projection uses the existing operations pool and policies. Only owners, managers and reception can read it. It retrieves room labels only for active, unexpired stays. It omits request keys, stay identifiers and guest identity fields. The decision procedure and version check still run on every action. Once a stay closes, verify prior fulfillment with reception before reconciliation. Never dispatch to a departed guest. The guest inbox and desk catalogue retain separate limits.

Rollback can restore the previous service desk read and remove shortcuts together. Check the complete open ledger separately during a rollback because the older report can omit outstanding work.

Synthetic reception views at [390 px](sovereign-05/catalogue/accepted-orders-390.jpg) and [1440 px](sovereign-05/catalogue/accepted-orders-1440.jpg).

## Guest receipt pages

The private menu now uses [paged history](PULSE.md#complete-guest-order-history) with all, open, unread and resolved filters. The 500-row window described above applies to the older guest.orders API. The guest card and My orders use the current stay across all dates.

The service screen supports [a fresh request from a fulfilled receipt](PULSE.md#repeat-a-fulfilled-service). Each request still needs a separate staff decision.

## Guest withdrawals at reception

A [guest withdrawal](PULSE.md#withdraw-a-pending-order) before acceptance moves the order to Resolved. Refresh the queue before dispatch. **Withdrawn by guest** retains the recorded price and quantity for reconciliation. Owner counts and day reports follow the cancellation. A pending request on an older screen may have become unavailable when the guest withdrew it. A successful hotel acceptance instead closes the guest withdrawal path.

## Departure order review

Open **Rooms and arrivals** in the private pilot as reception, manager or owner. On an occupied room with orders, compare the new, accepted and resolved counts. Choose **Review orders for this stay**. Match the reservation reference before making a decision. The filter covers every order date and follows the reservation across queues, pages, refreshes and confirmations. The daily management report and catalogue stay separate.

The reservation belongs to exactly one stay in this property. The existing operations role and row policies still apply. The service desk rechecks the reservation when deciding an order. The guest cannot select a reservation. No guest credential, stay identifier or guest name goes into the link. Keep internal reservation URLs private.

At departure, verify outstanding requests with the guest. Expiry hides the room and prevents new acceptance. Check out when departure is confirmed, even when the desk still has records to reconcile. Checkout revokes access and requests cleaning as before. It cannot collect money or decide service orders. After checkout the desk checks this reservation again and opens its queue if work remains or the check needs refreshing.

In **Checked out**, decline unaccepted requests. For accepted work, check hotel records before recording prior fulfillment or cancellation. Never dispatch to the next occupant. Refresh the hotel-wide Open queue at shift change. The room counts are a snapshot. The check after checkout includes requests that arrived between the room read and the checkout lock. If the queue fails to open, refresh orders before further action. Never repeat a confirmed checkout.

Rehearse on disposable data with `node scripts/verify-factory-postgres.cjs --hospitality-pilot`. Check the same room across separate reservations, expiry, substitution of an unrelated order, stale replay, guest denial, prior fulfillment and the original receipt price. Roll back the room shortcuts, redirect and scoped desk together. Keep all existing checkout, audit and order history. Continue reconciliation using the hotel-wide queue.

Synthetic desk review after checkout · [phone](sovereign-05/catalogue/checkout-review-390.jpg) · [desktop](sovereign-05/catalogue/checkout-review-1440.jpg).
