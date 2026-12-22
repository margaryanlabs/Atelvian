# Cycle 028 — AURORA candidate
Migration 011 adds catalog versioning, order name/price/currency snapshot, stay-scoped mandatory request key and guarded staff transitions. Guest orders are requests, not payments or guaranteed bookings of external services. A late-checkout service order does not extend a stay. Existing accepted orders may be fulfilled or cancelled after checkout, but new acceptance requires active unexpired stay. Price is calculated by SQL; catalog version required on initial order. Same key + same service and quantity returns original order even after catalog changes. No tax, POS, payment processing or refund. Reports group accepted and fulfilled values by currency; cash collected and recognized revenue remain null. Lists limited to 500; aggregates not truncated.
Guest preference consent explicitly confirmed, three bounded non-sensitive fields only, no cross-stay profile. Revocation deletes row. Checkout trigger deletes preferences in same transaction; expired stays not checked out require a separate retention job. Staff preference access and actual personalization are not added. Trusted NOLOGIN roles and RLS require independent audit, including security-definer trigger ownership, lock and expiry races; no browser grants or runtime login. Existing application remains a separate memory demo. SQL unexecuted; JS tests use mocked pools. No live infrastructure or SOMI changes.
Fixture 009 covers catalog, replay/conflict, price snapshot, consent denial/revoke, fulfillment report and checkout purge. Authored, not executed.

## Owner launch review

Open Publishing → Launch review from a hotel with a private release. The review uses the same owner check, version, active candidate, current approvals and deadline as the website. It checks the journal again after reading the commercial evidence. A new or withdrawn release invalidates the review. Reopen the current candidate to inspect changes.

For regular hotel sites the commercial section reuses the G23 evidence reader. A trial, missing independent evidence, mismatched setup or monthly fee, changed module set or unavailable evidence keeps commercial review pending. Open Compare price and coverage for the exact offer and assignments. Even a complete internal review confers no permission to publish or charge.

AURORA shows proposed titles, addresses and excerpts for each reviewed page. Open each private page alongside the structural audit. The review does not request a public URL, issue a sitemap or change crawler access. See [HORIZON](HORIZON.md#candidate-identity) for the matching hotel description.

For information-only releases the review uses the one approved contacts page. The regular draft, inventory, commercial review and inquiry paths are excluded. SOMI INN remains in this category. External permissions, domain verification, independently reviewed live content, delivery, indexing and real measurements remain separate.

Synthetic [wide review](sovereign-05/launch/launch-1440.jpg) · [mobile review](sovereign-05/launch/launch-390.jpg).

## Repair a staged search preview

Open Publishing → Launch review for a reviewed multi-page version. Check the final branded titles and the proposed excerpts side by side. The review groups duplicates after Unicode normalization, whitespace folding and case conversion, flags each affected page, and calls out missing excerpts and titles longer than 60 characters. This length is editorial guidance. Search engines choose their own display. Open the indicated editor, correct the source, submit it for approval again and stage a fresh version. Missing sections must be restored through the normal page workflow. No content changes automatically.

## Service desk verification

See [UNITY](UNITY.md#service-orders-in-the-private-access-pilot) for the private order journey. Fixture 009 now runs on disposable PostgreSQL 16 and covers prior fulfillment after checkout, stale cancellation rejection and staff audit counts. Fixture 029 additionally verifies automatic visit cancellation and denial of both scheduling and order history after checkout. The catalogue and order decisions use the original service procedures. Search preview and service order review are independent.

## Compare an edit before saving

For an existing page in the full site editor, change the heading or opening copy and choose **Preview search text**. Compare Saved and Proposed. Both use the same hotel branding, opening text suppression and duplicate checks as Launch review. The excerpt is limited to 155 Unicode code points. Refine and preview again or discard the edit to reopen the saved page. An information-only release does not use this editor action.

The comparison requires editor access, a valid session and the current draft version. It reads the private draft and writes nothing. Save private draft explicitly to apply the proposed page and layout. Review the result, renew approvals and stage again. To undo a saved edit, restore the prior content through a fresh draft and review. No live indexing, domain, search ranking or publication is implied.

Synthetic [desktop comparison](sovereign-05/discovery-repairs/search-preview-1440.jpg) · [mobile comparison](sovereign-05/discovery-repairs/search-preview-390.jpg).

## Compare matching pages

In Launch review follow **Compare** to the other result on this version. The slug distinguishes pages with the same heading. Titles and excerpts have separate groups. In Preview search text, each comparison opens a saved page in a new tab so the proposed edit stays available. A changed version requires reopening the draft.

Saving a correction suspends the candidate. Revoke it and repeat independent website, quality and release review. After staging, revisit the affected pages and traveler questions. Restore earlier content through History with new approvals. Roll back the matching logic and both views together. The shared website stylesheet stays byte-identical.

Synthetic comparison on [phone](sovereign-05/discovery-repairs/matching-pages-390.jpg) and [desktop](sovereign-05/discovery-repairs/matching-pages-1440.jpg).
