# Cycle 017 — PULSE
Property-scoped or assigned-task-scoped derived inbox, read markers per staff actor, configurable target minutes (provisional defaults cleaning 45, towels 15, maintenance 60). Targets are internal planning thresholds, not guest promises; elapsed time includes waiting and DND, and current policy applies retrospectively to historical completions. Completion time comes from the actual transition, not later rating. Empty metrics return null. No background job, push, email, websocket or guaranteed delivery. Refresh to recompute. In-memory state and reads reset on restart. Demo owner can advance synthetic time in 15-minute increments.
Checkout retains unresolved maintenance as vacant-room tasks; inspection remains blocked while active maintenance exists. In-progress tasks still block checkout; cancelled maintenance requires explicit staff handling and durable audit in production. Durable SLA policy/version, outbox, retention, real identity and authorization review remain pending.
## Private stay inbox · service decisions

For a verified stay in the private reception pilot, PULSE combines task notices and the latest unread desk decision per order. Open Review orders for the current prices, quantities and status. Mark order as read applies only to that version. A later change appears on refresh. An initial request stays in My orders until the hotel makes a decision. If the order lookup fails, the card keeps task updates available and directs the guest to check orders.

Migration 036 reuses the existing active stay lock and most recent 500 orders. A receipt stores an order ID and revision. It follows the order's deletion and is shared within the stay. No message bodies, price, customer details or access tokens are copied to the receipt. Staff and public roles have no receipt grants. The service worker never caches the guest card or queues acknowledgments. Refresh after reconnecting. No email, SMS or external push is sent.

Verify with the isolated hospitality pilot, verify-guest-pulse.mjs and verify-stay-offline.cjs. Review shared roles and retention before activation. To roll back, withdraw the order notices and read action while keeping the order desk and receipt data.

## Complete guest order history

Install migration 038 before enabling the new UI. In the private pilot, the guest card shows up to five recent unread order decisions plus the total across this stay. Review unread orders opens My orders. Filter by all, open, unread or resolved and page through 12 at a time. Unread uses decision time, other filters use order time, both in the hotel's timezone. New decisions can move a receipt between pages. Marking one decision as read returns to the card. Refresh for later versions. A service with no hotel decision has no read button.

The new guest.order_history and guest.order_summary actions share the identity executor, active stay checks and per-version receipts. No guest-supplied property or stay is accepted. The original guest.orders list stays bounded at 500 for existing callers. The legacy order inbox now filters unread decisions before its limit. History includes original amounts but no room, stay, catalogue or replay keys. Receipts remain shared within one stay. No external push or offline submissions.

Verify with the disposable hospitality, PULSE restart and Chromium offline checks. Synthetic [mobile](sovereign-05/catalogue/guest-history-390.jpg) and [desktop](sovereign-05/catalogue/guest-history-1440.jpg). Revert the two new actions and UI together before restoring the previous function body from 036. Retain the receipt table. Review grants, query cost, retention, recovery and shared-stay policy independently.

## Continue through guest orders

After marking a decision as read in **My orders**, stay on the same list and page. Reading the last item on a later Unread page returns to the preceding page. After the final unread decision, use **Review all orders** to check previous requests. Guest card acknowledgements continue to return to the inbox. Concurrent updates may change the visible rows. Refresh the list to check the latest state.

The server reconstructs a local path from the existing filter and page rules. It rejects unknown fields and external destinations. No location, stay or property is accepted as authority. Acknowledgement still requires an active stay and the current decision version. This action cannot change an order, schedule delivery or take payment. Revert the guest forms and return handling together. Keep the existing database receipts.

[Phone](sovereign-05/catalogue/orders-read-390.jpg) · [Desktop](sovereign-05/catalogue/orders-read-1440.jpg) · Chromium rendering with a synthetic empty unread list, checked at 12 viewport sizes.

## Repeat a fulfilled service

A verified guest can open a fulfilled receipt on the services screen and review a new request for the same active item. The original receipt keeps its captured price. The new form shows the current price, total and editable quantity. A price change is called out, and a fresh check is required. Reception decides separately. No payment or extension of the stay is implied.

The guest.service_menu projection intersects the current order page with the scoped catalogue and excludes late checkout and items with open requests. This is a display rule. Separate intentional orders remain possible. Each new form gets its own request key. The existing order function checks the live stay and item version at submission and handles retries. Order history and notification receipts keep their existing response shape.

Isolated hospitality pilot · [mobile](sovereign-05/catalogue/repeat-service-390.jpg) · [desktop](sovereign-05/catalogue/repeat-service-1440.jpg). Two at GEL 12.50 remain GEL 25.00. Reordering at GEL 13.75 requires review of GEL 27.50. Exercise stale price, retries, open suppression and withdrawal with synthetic stays.

Rollback · revert the service menu read, route and form together, keeping stored requests, decisions and receipts. No schema change.
