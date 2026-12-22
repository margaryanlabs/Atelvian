# Cycle 039 — Founder Sovereign
Parent 4d515dd470cb037410695fd9740b8d0c52348357. Local Imperial founder tab now has a four-stage concept board, sample lead cards and existing private preview action, and explicit unavailable MRR/ARR. No public founder route. Migration 013 provides durable presentation intake candidate (receipt-only NOLOGIN executor, isolated SECURITY DEFINER writer, forced RLS, idempotent exact request replay, founder-only list projection, optimistic state transitions and event audit). Dedicated pool adapter returns receipt only after COMMIT; persistent application exposes two founder actions via existing authenticated dispatcher. No new live DB, approved privacy/retention process, contact-detail UI, production auth or billing, no outbound messages. Founder SQL role remains a trusted server role; deployment grants and direct-SQL threat model require review. Withdrawn requests excluded from list, NOT deleted; privacy deletion/retention must be implemented before enabling intake. 12 isolated JS checks passed with mock pools. Native tests and SQL fixture authored, not executed here. Full CI, database and browser acceptance pending. No SOMI changes, paid resources, merge or production activation.

## P0 · Private inbound review · #59

Use the existing persistent application with a dedicated commercial pool and explicit `inboxEnabled: true`. The default is off. The private Studio will offer Presentation inbox at `/studio/inbox` only to an enabled commercial founder. A normal hotel owner, manager or unrelated verified actor cannot open it. The existing sample board remains independent. Enabling the inbox does not enable the intake form.

The internal `founder.inbox.v1` read takes an empty selection, a view of open, closed or repeats, or a request UUID. Optional page numbers start at one, 12 records per page. The capability probe returns a boolean. PostgreSQL groups non-withdrawn receipts by lowercased, trimmed email and lowercased hotel name with normalized spacing. It preserves separate request IDs and goals. The newest open receipt represents each group, falling back to the newest closed receipt. Repeats can overlap both filters. This is a review aid. A group does not establish ownership or represent a sale. Raw email, contact name, actor IDs and grouping keys stay out of the projection.

Review opens the individual receipts and their event histories. Qualify or close one request after confirmation. The existing 013 transition locks and audits the expected version. Reopening an old form cannot overwrite a later decision. Qualified requests can display an English reply draft based on the requested goal. Closing removes the draft. Withdrawal excludes the record from all views on the next read. There is no outbound connector, automatic outreach, payment, approval, delivery status change or hotel provisioning. Do not use a presentation request as consent for other channels.

Before real intake, review privacy text, abuse controls, retention and deletion, provenance, jurisdiction and permissions. Keep Armenia excluded from initial outreach. Require independent geography, contact and ownership checks before binding a hotel, a scoped preview and an approved G19 proposal. Track delivery or response only from evidence. The current list computes groups over the full visible set. Reassess query plans and pagination under representative volume before scale.

## Property checks

With inboxEnabled and 022 installed, qualify one receipt, then open Record a property check. The founder attests to comparing its hotel and location with an owner confirmation or business register entry. Supply the ISO 3166-1 alpha-2 country, city and unique UUID of the private evidence record. Keep that record outside the application. The system validates the reference format and uniqueness only. It cannot authenticate an external document. The source of the initial request remains the presentation form.

The internal founder.review.v1 action requires the request ID, receipt version and independent review revision. Corrections append a new reference. Retraction appends an empty event. The SQL function locks the receipt against conflicting corrections or closure. Forced RLS checks founder status and suppresses withdrawn records. Only a qualified detail view projects the latest review, without actor IDs, references or contact fields. An AM check hides the local draft. No country authorizes outreach. Keep external verification of contact, ownership, data retention and operating permissions separate.

Run scripts/verify-factory-postgres.cjs with --inbox-pilot, ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE and a reviewed local postgres:16 image. Optional INBOX_QA captures synthetic records. To disable, omit inboxEnabled. Preserve 022 and its audit trail, including any withdrawn evidence subject to retention review.

## Owner presentation handoff

Candidate 023 and inboxEnabled enable one owner-confirmed receipt association per hotel at a time. In the private inbox, qualify and check the exact receipt. Independently verify the recipient, ownership and contact rights before sharing the receipt ID and review revision through an approved channel. No contact occurs automatically. The identifier alone confers no access.

The owner opens Publishing after a private G21 release, an approved G19 offer in the hotel's proposal language, independent G20 recipient review, a reviewed email and an active or trial website entitlement within capacity. Review the candidate and the 12-month proposal before entering the receipt ID and property check version. Confirm the match. The private application method resolves the session again and derives the mailbox from the approved profile. The bearer dispatcher cannot submit its own mailbox or proposal. The foundation transaction checks site, plan and restriction versions under the existing locks. A NOLOGIN guard verifies current ownership, independent reviewer, normalized name, city, country, non-AM scope, email and latest qualified review. Rehearse credential separation before deployment. Never grant executor credentials to operators.

Opening Publishing recomputes the association against current permissions, profile, site, owner, offer, membership, release journal and term. A missing or changed source suspends the association. Matching evidence can restore it until expiry. Remove link to permanently retire this review for linking. Reconnecting requires a new check. The founder sees only decision dates for that review. Neither this historical record nor the links are delivery evidence. The owner's original G19 and G21 permissions remain independent. Withdrawal hides the CRM receipt and suspends the association. Revoke the G21 candidate separately to close its original links.

Use --handoff-pilot with the same disposable harness and optional HANDOFF_QA directory. The browser fixture uses synthetic recipient evidence. PostgreSQL and the private file journal have separate transaction boundaries. Revalidation cannot prevent every intervening file change. No external recipient access or sending is enabled. For rollback, remove links first, disable the inbox and preserve the journal, database history and withdrawals.

## Flagship presentation intake

The identity composition keeps the form off by default. To rehearse it in isolation, configure pools.inboxEnabled, a commercial pool, an independent pools.intakePool with only the 013 intake capability and pools.budgetPool with only the 025 budget capability. Supply presentation with attemptsPerMinute, allowRequest, privacyPage and privacyApproved set to true for approved copy. The callback must enforce abuse controls before processing the body. Use a canonical HTTPS origin and preserve the host. Object identity checks cannot verify the database grants. Review credentials, retention, deletion, consent text, logging and abuse controls before accepting any actual contact data.

On the enabled form only, the same-origin referrer policy allows native browser submissions to carry the expected Origin. Missing, null and foreign origins remain denied. An uncertain acknowledgement returns 503 with the same validated request ID and empty inputs. Enter the same details to replay that receipt. Confirmation requires a committed receipt. No email or lead conversion follows automatically. Remove presentation to disable the route without losing private records. Disable inboxEnabled separately to suspend founder review.

Run the disposable harness with --flagship-pilot and optionally FLAGSHIP_INTAKE_QA. [Synthetic screenshots](sovereign-22/flagship/) show the form and acknowledgement. The test uses local TLS, synthetic identity responses, a controlled rate decision and a disposable PostgreSQL database. It does not approve privacy wording or test live delivery.

## Receipt withdrawal and field clearance

Candidate migration 024 adds founder.withdraw.v1 to the opt-in inbox. In the detail view, verify identity and scope through the approved private channel first. Record one unique, nonzero evidence UUID per affected receipt. The evidence itself stays outside Studio. The transition and evidence reference commit atomically. A stale form or reused reference leaves the receipt unchanged. The application cannot verify an external document or assume that every similar hotel name and email address represents the same person. Review related requests separately. A broader objection requires an independent contact hold across all channels. No outbound channel is enabled here.

The withdrawn receipt cannot be reopened or replayed. The association with the proposal is suspended on revalidation. Handle existing G21 links, copies, any separate owner contact information and third-party records independently. The older trusted 013 state transition remains available for legacy suppression without a proof reference. Do not infer case verification from that state alone.

Do not assign the new NOLOGIN roles to web credentials. Keep atl_privacy_guard isolated as a function owner. If an approved retention policy permits clearance, an individually authenticated custodian with atl_privacy_executor may call atl_private.clear_withdrawn_contact with the receipt UUID, exact withdrawn version and unique authorization UUID. Verify authority, legal holds, retention period and database identity outside the application. A true result indicates that the matching row was updated. Verify transaction commit. The operation cannot be reversed in Studio. No automatic timer, deletion job or remote migration runs here.

Only the current request's contact name, email and submitted hotel name are nulled. Receipt ID, dates, version, form choices, audit history, review details and external references remain. This is partial minimization. It does not certify erasure from archives, backups, logs, related systems or other submissions. Keep restored copies quarantined until all later privacy decisions have been reconciled. To stop further use disable the inbox, remove presentation configuration and revoke custodian access while preserving the audit and replay guards.

Verification uses database/tests/021_presentation_privacy.sql, --inbox-pilot, --handoff-pilot and scripts/verify-recovery.mjs. [Screenshots](sovereign-22/consent/) contain only synthetic test values.

## Founder Command

With the existing commercial pool and inboxEnabled, an enabled commercial founder can open /studio/command from Studio or the inbox. The internal founder.command.v1 action takes no property or filters. A single read under the current actor and forced RLS produces the UTC timestamp and counts. No contact fields, tenant IDs, booking details, prices, evidence references or payment data are returned. The private page has no mutation form. A revoked founder loses access on the next request. Disable the inbox to hide both surfaces.

The overview counts individual receipts, including repeats. The inbox separately groups them. Open receipts include received, qualified, presentation-ready and contacted states. Withdrawals disappear from every count. Property checks reflect the latest revision of each qualified receipt. Missing or retracted checks need review. The AM count marks exclusions from initial outreach. No count establishes a right to contact, delivery, reply, payment or launch.

Enrolled counts only properties with entitlement rows. Trial and active terms whose deadline has passed are counted as expired. Suspension takes precedence. The lookback and expiry horizon are rolling 168-hour windows evaluated against the database clock. Access restrictions can independently disable a feature. Platform settings are linked only if enabled. Review read performance at scale before exposing the overview to larger portfolios.

Use npm run verify:p0:browser -- command-pilot in the isolated QA environment. The [synthetic views](sovereign-10/command/) include empty and populated states. The scenario uses a disposable database only to exercise expiry, repeated submissions, changing roles and withdrawal. The existing owner snapshot demo stays independent.

## Shared presentation budget

Candidate 025 adds a database-wide ceiling for presentation attempts, independent of authentication and hotel inquiries. The identity composition requires both an explicitly configured positive integer attemptsPerMinute and a separate trusted budgetPool using only atl_budget_executor. Keep pool logins isolated, NOINHERIT and unable to bypass RLS. Never grant these roles to individual operators. Object identity is no substitute for verifying grants. The budget executor can update its single anonymous row and cannot read receipts. The intake executor cannot consume capacity directly.

A trusted source check through allowRequest must first return true. The transaction then consumes one slot in a fixed UTC minute using database time, before parsing contact fields. Requests that fail validation or replay a receipt still count. Only a committed true result can proceed. Rejected requests return 429 and unavailable storage returns 503 without a local fallback. Changing capacity within a populated minute will deny mismatched workers until the next window. Coordinate policy changes across processes. A fixed window permits bursts around the boundary. This aggregate limit does not provide per-source protection or protect the edge from traffic floods. Select operational thresholds and independent upstream protections before accepting real submissions.

Run the isolated flagship-pilot to test 12 parallel attempts against a synthetic limit of five, worker replacement, conflicting limits, independent origin and consent validation, a remounted form and the founder inbox. These numbers are test values only. Remove presentation to disable public intake and preserve the inbox. No staging or production listener is enabled here.

## Commercial transaction boundary

The shared adapter in src/commercial-transaction.mjs checks each checkout inside its transaction before setting founder context, consuming capacity or sending contact fields to SQL. Calls select one fixed role, pin the search path to pg_catalog, and use qualified application objects. The database session must use a distinct NOINHERIT login with membership in only the required executor. Do not grant schema usage directly to the login. Each executor must remain NOLOGIN and have no schema creation privilege. Superuser, BYPASSRLS, replication, role management, database creation, overlapping role memberships and missing forced RLS on private tables cause rejection. Intake and budget executors also reject direct column access to presentation_requests. Unexpected validation responses, unverified connections, failed rollbacks and ambiguous commits discard the connection.

The guard covers the commercial bridge, presentation store and budget adapter. It does not certify all object grants, policies, function bodies, managed-provider pool modes or unrelated identity, foundation and operations privileges. Use trusted server credentials only. The commercial executor can read contact data under founder RLS and write historical states. A database credential is never a browser capability. Keep direct SQL access, hosted role reviews, restores, external authentication and tenant provisioning independent. This version requires migrations through 025 for the complete optional intake path.

The synthetic flagship-pilot deliberately grants and revokes extra memberships, schema usage and a single email column, then temporarily removes forced RLS inside the disposable cluster only. It checks that these conditions prevent the operation and that corrected roles work again. Keep the feature disabled if the deployment cannot provide the isolation required. Suspend ingestion and private commercial routes before rotating credentials. Never relax checks on a live connection to recover access.

## Manual reply decisions

Install reviewed migration 026 before running this inbox revision. The opt-in founder inbox keeps a local email draft for qualified receipts. The email and WhatsApp decision forms appear only after a current non-AM property check. Retracting the check or recording Armenia removes the controls. The presentation form does not collect a phone number or grant WhatsApp permission. Verify each recipient, channel-specific permission, relevant objections across related requests, jurisdiction and wording outside the application first. Enter a unique UUID for the independent supporting record. Never enter message addresses, phone numbers, delivery tokens or evidence contents.

The internal founder.reply.v1 adapter accepts a channel, approval or revocation, receipt and review versions, expected per-channel sequence and draft scope. An approval requires a new evidence UUID. The application binds each action to the exact rendered text, channel and receipt, locks the receipt against concurrent decisions and rebuilds the current wording from persisted facts. An older approval cannot validate changed wording. Rechecking geography starts a new decision history. Revocation appends an event. Closing or withdrawing a receipt hides its decisions. Reuse of a channel decision reference is denied even on another request. The executor has no read permission for decision evidence or actor IDs in this table.

No transport is connected. Approval records a manual attestation only. It cannot verify external evidence, resolve cross-channel suppression automatically, disclose a recipient, send a message, grant broader marketing permission or establish delivery or response. The original trusted state transitions remain distinct from delivery evidence. Recheck all permissions before any separately authorized contact. Use the inbox-pilot browser scenario and the offline restore exercise to verify synthetic cases. [Screenshots](sovereign-22/replies/) show fictional leads. Disable the inbox and keep the immutable history if review is suspended.

## Verified mailbox objection

Candidate 027 requires pgcrypto in a trusted extensions schema and READ COMMITTED for decisions. Verify the extension location, grants and provider support before migration. Do not move a shared extension. Keep the NOLOGIN guard separate from application logins. In the [private inbox](sovereign-22/holds/) the default withdrawal still affects one receipt. Only check the additional box after independently confirming authority and an explicit objection covering this address across properties. A wrong selection can suspend unrelated leads sharing the mailbox. No release or expiry is automatic.

The new founder.hold.v1 action takes the original request identifier, version and a unique withdrawal evidence UUID. The same transaction withdraws that receipt and saves a keyed tag for its normalized email address. Other receipts retain their own history. Matching uses intake normalization only. New requests do not override the objection. Drafts, decisions and owner associations on matching receipts are suspended, including WhatsApp review. This does not identify other addresses, phone numbers or aliases. Review external suppressions and revoke any separate preview permissions independently.

The tag survives field clearance and is pseudonymous personal data. The key, archive and tags need restricted access, approved retention and backup protection. A database administrator with the key can test addresses. Never regenerate the key or omit later objections after a restore. Reconcile with the independent register before reopening access. The offline recovery drill tests missing keys and missing tags, as well as matching in a restored snapshot. If suspended, disable the inbox and keep decisions, restrictions and keys intact. No real processing, external contact or automatic clearance is authorized here.

## Receipt writer boundary

Candidate 028 limits founder.presentation_transition to qualification and closure with an exact version. Use the evidence-bound withdrawal or mailbox objection action for consent changes. A direct state change cannot establish presentation readiness, contact, delivery or response. Historical statuses remain readable and may be closed or withdrawn. Owner presentation review remains separate. Older clients that set these labels directly must be updated before enabling this candidate.

The application executor retains row locks for serializing checks and approvals. It cannot directly change receipt state, versions or timestamps, insert audit events or supply its own withdrawal rows. A separate NOLOGIN function owner rechecks founder access, locks one receipt and commits the transition, event and any withdrawal reference together. The database checks the mailbox restriction again under its transaction lock before qualification. Duplicate evidence or a stale version aborts the transaction. Never grant the writer role to runtime logins. Disable the inbox pending review if a client depends on unsupported transitions. Preserve existing audit records and read restrictions.

## Independent reply evidence

Candidate 029 adds a [read-only timeline](sovereign-22/outcomes/) for up to 24 recent events from the current property check on a qualified request. Each entry points to the channel and approval sequence at the time of the reported event. Revoking a draft leaves previously attested events in history. A new check starts a separate view. Closing, withdrawing or matching a mailbox hold suppresses the timeline. No application login can attest events through Studio. Nothing connects to a transport.

Keep the executor role unassigned until independent review approves custody, authentication, evidence retention, correction procedures and separation from the commercial team. A distinct authorized custodian must verify each external record, its permission, exact wording, recipient, event and time in an independent register. The candidate uses atl_private.attest_reply with the request UUID, property check revision, channel, approval sequence, draft scope, event kind, observed UTC timestamp and independent evidence UUID. Use a separate individual session with only atl_outcome_executor and READ COMMITTED isolation. No recipient data, message text, credentials or evidence contents are accepted. See database/tests/026_reply_outcomes.sql for synthetic examples.

The current permission and check must still be valid when recording evidence. A sent event must precede any delivery or response record for that approval. A response does not imply a delivery record. The database rejects duplicates, changed wording, mismatched decisions, past events before approval, future events and reuse of the current permission or check reference. The database cannot validate an external document. Custodians must enforce globally distinct evidence across systems. Suspend the executor grant if evidence is disputed and retain the immutable history for independent investigation. Reconcile missing or late reports offline before any real rollout.

## Founder Command evidence

The opt-in Studio overview reads founder.command.v2 using the same commercial authorization as v1. The earlier contract remains available with its original response shape. Install reviewed migrations through 029 first. No customer or property identifiers leave the aggregate. [Synthetic example](sovereign-10/evidence/) with reports for two channels on the same qualified request.

Reviewed counts only qualified requests with a current property check outside Armenia and no mailbox restriction. The hold count includes every qualified request on hold and may overlap pending or excluded requests. Sent, delivered and response count distinct reviewed receipts with independent attestations for the latest review. Multiple channels and multiple approved drafts on one receipt cannot increase a given count above one. A response requires a reported send and does not establish delivery. Approval alone cannot move these counts.

This is a snapshot of current cases. A check change, closure, withdrawal or hold can reduce counts even when historical evidence is retained. Do not use these figures as lifetime totals, revenue or permission to contact. Rehearse command-pilot on disposable data. Disable the inbox if the evidence projection cannot be reviewed.

## Working by stage

From Commercial overview choose Awaiting qualification, Verify properties, Reviewed requests, Responses received, Owner decisions or Contact holds. Stage totals count receipts. A hold can overlap another stage. The inbox filters before grouping and opens the selected request first so repeat enquiries keep their own evidence. Multiple response channels for one active review contribute one receipt. Owner decisions retain historical context. Always review the individual consent, country, hold and withdrawal before contact. No automatic sending or enrolment.

The founder can also open Platform settings with a property ID obtained separately. See [trial management](MERIDIAN.md#trial-management). No property directory is exposed.

Synthetic [overview](sovereign-10/work/command-1440.jpg) · [mobile](sovereign-10/work/command-390.jpg) · [queue](sovereign-10/work/queue-1440.jpg) · [mobile queue](sovereign-10/work/queue-390.jpg).

## Possible hotel matches

Open Founder Command → Possible hotel matches → Compare requests. Review the goal, size, dates and source of each property check. Open an individual receipt to verify history, correct a check or close that one request after confirmation. Check the owner independently. No merge, delivery, consent transfer or activation follows from a match.

The optional founder.inbox.v1 view matches groups qualified receipts by hotel name, country and city across at least two distinct normalized mailboxes. The latest property check must be current and outside Armenia. Case, Unicode NFC and spacing are normalized in PostgreSQL. Different spellings can be missed and homonyms can coincide. Repeat enquiries remains the separate same-address filter. Both views use 12 rows per page. Suppression and withdrawal are checked again when opening a comparison by request UUID. A stale comparison can disappear. No match keys or contacts are returned. Review query cost before scaling.

Rehearse with the disposable --inbox-pilot. To roll back, revert the matches selection and its navigation together. There is no new stored state. Synthetic [mobile](sovereign-10/matches/comparison-390.jpg) and [desktop](sovereign-10/matches/comparison-1440.jpg).

## Upcoming term deadlines

When both the inbox and commercial settings are enabled, use [MERIDIAN deadline review](MERIDIAN.md#review-upcoming-deadlines) for the current 168-hour window and a list of owner-supplied IDs. Founder Command and the calendar expose no property directory. An owner link deadline in the CRM remains a separate decision.

## Incomplete contact records

In Founder Command or Presentation inbox, choose **Incomplete contact records**. This read-only worklist is for reconciling evidence with the independent custodian. Each row is one qualified request. A channel is listed only if its latest decision on the current property check is an approval with an attested send and no recorded delivery or no recorded response. A reply can arrive without delivery evidence. Missing evidence does not imply failure and must never trigger a resend.

Open Review to inspect the individual request first. The status cards show each latest approval separately. The previous 24 events remain a limited history. Current cards are computed from the exact request, property review revision, channel and approval sequence across the entire register. A new decision cannot inherit earlier outcomes. Revoked approvals disappear from the worklist, with earlier events retained under their original approvals. A new property check starts a new view. Excluded, held, retracted, closed and withdrawn cases are ineligible.

The existing internal founder.inbox.v1 accepts view evidence. Only channel, sequence and the three observation times are projected in each summary. The contact register and grants stay unchanged. Keep the approved register, proof custody and permission checks separate from Studio. To withdraw this workflow disable the inbox or restore the previous read and rendering code. No migration or evidence change is required.

Run the isolated command and inbox pilots. See the synthetic [desktop](sovereign-10/evidence/channel-review-1440.jpg) and [mobile](sovereign-10/evidence/channel-review-390.jpg) examples.

## Work by stage

Use Founder Command to open a queue from its current request count. One request with missing outcomes on both channels counts once. The historical event summary may still include a reported response when an approval is revoked. A response without an owner decision stays in follow-up until a decision exists for the current review.

The 48-hour queue excludes expired and removed links. Removal takes precedence over expiry. All three are subsets of owner decisions. Contact holds, Armenia and retracted checks remain excluded from these queues. A changed review or new event can change the total before the inbox opens. Possible hotel matches remain a separate grouped comparison.

Revert the overview and shared inbox predicates together to remove these totals. No stored data changes. [Desktop](sovereign-10/evidence/queues-1440.jpg) · [Phone](sovereign-10/evidence/queues-390.jpg) · Synthetic Chromium evidence.

## Continue a sales review

Open a named stage in Founder Command or a filtered inbox. Choose Review, then follow the selected receipt to qualification, property verification or proposal terms. Records from the same mailbox remain independent. A recorded owner decision points back to the property check. Verify access and deadlines separately. Holds, closed requests and geographic exclusions suppress sales guidance. No message, payment, activation or permission follows from using the guide.

Return using the list name above Request history. The inbox rereads the current count, then opens the original page or the last available page. A withdrawal returns directly to that list. Links carry a fixed list name and page number only as navigation context. The commercial executor receives the original decision fields. Cross-address comparisons use their own separate read-only navigation.

Synthetic [phone](sovereign-22/continuity/proposal-390.jpg) and [desktop](sovereign-22/continuity/proposal-1440.jpg) examples. Use the inbox and command pilots for isolated regression. Revert the views, form destinations and browser checks together to restore the previous navigation. No schema change.

## Inactive plan review

Use [MERIDIAN inactive terms](MERIDIAN.md#review-inactive-terms) to check supplied owner records against expired and suspended terms without opening a property directory.

## Proposal decisions in Founder Command

Install 040 and 041 in order. Founder Command and the presentation inbox share predicates on the latest qualifying property check. Open **Proposals awaiting a decision**, **Recorded proposal approvals** or **Withdrawn proposal approvals**. Approval and withdrawal times appear in UTC. Review opens the individual receipt and its next action. Return to the saved queue to read its current membership, even when the last approval has just been withdrawn.

The three queues partition unexpired links that have not been removed. Removed links take precedence over expired links. The separate 48-hour deadline view overlaps all three. Retraction, a superseding check, geographic exclusion, contact hold or withdrawal of contact consent suppresses the corresponding sales work. A proposal withdrawal stops onboarding without fabricating a consent withdrawal. The operator still needs separate authorization for any contact.

These are historical signals. Founder access cannot read the saved proposal, tenant IDs or private release evidence. Have the verified owner reopen Publishing before proceeding. Grant expiry and a suspended release can block access while the earlier approval remains recorded. No decision here changes payment, provisioning or sending.

Synthetic [approval queue](sovereign-22/decisions/pipeline-1440.jpg) and [withdrawal queue](sovereign-22/decisions/withdrawals-390.jpg). To roll back, revert both founder surfaces and queries before revoking the two timestamp column grants in migration 041. Preserve migration 040 and all decisions.
