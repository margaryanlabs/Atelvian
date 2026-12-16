# ATELVIAN — PROJECT MAGNUM
Status: engineering preview; production gates unchanged.
Base: genesis/cycle-001 (Renaissance 2.0). Keep Private Collection work independent until integration is reviewed.

## Delivery sequence
| Cycle | Scope | Acceptance |
|---|---|---|
| M01 | L01 and scoped visual foundations | Full-bleed photographic arrival, separate linked product showcase, accessible CTAs, mobile sequential layout, reduced motion. |
| M02 | L02–L03 Transformation and Architect | Keyboard-accessible comparison, live concept selection; guided setup remains available. Clearly distinguish scripted demo from provider-backed studio. |
| M03 | L04–L05 Website and Twelve Worlds | Native page/device controls; twelve distinct visual systems, assets with provenance, existing demo routes preserved. |
| M04 | L06–L07 Reserve and Independence | End-to-end synthetic booking; transparent commission and costs, no real reservation or payment. |
| M05 | L08–L11 Guest, Synapse, Physical, Brand | Readable guest phone, synchronized sample service progress, branded print/QR material with existing security gates. |
| M06 | L12–L14 Command, Living Hotel, Aurora | Owner workspace, room state dimensions, catalog and staff-task demo; sample data clearly labeled. |
| M07 | L15–L16 Horizon and economics | Distinguish readiness, measured SEO, AI observations and outcomes; illustrative Google/AI display; correct bounded financial scenarios. |
| M08 | L17–L18 Core and Stories | Event paths connecting modules, fictional concepts until customer permission and verified results; private preview proposal. |
| M09 | L19–L20 Membership and Finale | Proposed Starter $99 setup + $19/mo; Essential $249 + $29/mo; Professional $499 + $49/mo; Signature $999 + $99/mo. Final limits/third-party costs require approval. No live checkout. |
| M10 | Release QA | Native release suite, browser screenshots, real-device review, contrast, keyboard, reduced motion, no horizontal overflow, route and asset checks; explicit production approval. |

## M01 implementation
- Reuse existing credited Unsplash architectural reference and illustration fallback. Source shows a modern home; do not represent it as a real client hotel. Final hospitality-specific licensed asset remains an open task.
- Full-bleed hero with restrained CSS camera movement; no audio, no new script permissions.
- Preserve /welcome, /experience, /demo/ivory-house, /guest-demo, /composer-demo and L03/L08/L15 anchors.
- Make devices sequential on narrow viewports; no tiny overlapping device mockups on phones.
- Scope CSS to .magnum-arrival, keep all operational routes and security boundaries.
- Visual acceptance remains pending until actual browser review; do not report M01 as fully accepted.

## Invariants
No SOMI INN changes, no real customer data, no paid infrastructure, no schema changes, no production unlock. Keep all 20 scene IDs and native controls. Test at 360, 390, 430, 600, 768, 1024 and 1440 CSS px plus Fold and reduced-motion. Aim for WCAG AA contrast; measure rather than claim. Never present illustrative hotel images, ratings, pricing models or AI outputs as live results.


## M02 implementation — code submitted, acceptance pending
- L02: native Before / With ATELVIAN radio selector; same reference hotel, distinct fragmented and connected compositions, retained booking, guest and owner demo routes. This is a two-state comparison, not a draggable divider.
- L03: editorial scripted dialogue, three selectable design directions with distinct design rationale and four labelled colour swatches each; continue into the existing collection-specific composer.
- Scoped responsive styles, keyboard focus and reduced motion. No added JavaScript, provider calls, saved data or security changes.
- Regression tests authored in test/magnum-transformation.test.mjs. Full native test execution, visual browser QA and keyboard interaction verification pending.


## M03 implementation — code submitted, acceptance pending
- L04: five native page selections including Reserve, two device modes, differentiated page compositions and a framed website preview. Existing fourteen-page fictional property and sample booking routes retained.
- L05: twelve indexed editorial collection entries in the approved order, individual palette, character, composition and guided setup handoff. Existing hotel renderer receives twelve collection-specific hero hooks; alternate composition modes retained.
- Existing six credited photographs remain shared across collections. Twelve unique licensed photo sets and individual guest/booking designs are not completed. Sample booking still uses the common Ivory House demo; no property-specific live transactions.
- Added test/magnum-worlds.test.mjs. Native execution, browser visual acceptance, real device checks and existing regression suite pending. Grid with indexed jumps replaces the prior horizontal gallery in this iteration.


## M04 implementation — code submitted, acceptance pending
- L06: premium photographic reservation composition, three room categories sourced from the same existing reservation catalog, date and party-size inputs, a full linked preview, and explicit cash-on-arrival example.
- Reservation route: welcome catalog, room capacity filtering, stay review and illustrative total. Existing 1–30-night validation and no-write/no-payment behavior retained. Editorial photos are not actual sellable rooms.
- L07: current vs modeled direct share, OTA commission before and after a shift, monthly net after $49, first-year net after proposed $499 setup, and setup payback only when monthly net is positive. Existing estimateROI contract retained. Non-OTA revenue is treated as direct in this simplified 30-day model; excludes payment, marketing, tax, refund and other costs.
- Added test/magnum-reserve-economics.test.mjs covering valid review, invalid dates, capacity, zero-shift and default arithmetic. Test execution and browser/device acceptance pending. No PMS, checkout, payments, customer data or production changes.


## M05 implementation — code submitted, acceptance pending
- L08: five native guest navigation options including Hotel Guide; hotel-branded mobile frame, service benefits and privacy shortcut; existing guest preview has room context, distinct privacy and service-status styles.
- L09: Synapse presentation pairs the scripted guest conversation with the staff scenario and five selectable stages. Existing independent replay links retained; no live AI, synchronization or real notifications.
- L10: editorial print specimen presentation and staged entry explanation; fixed localhost QR and vector assets retained. Production HTTPS QR, verified stay pairing, NFC and physical device scans remain pending.
- L11: three interactive brand previews with collection initials and direct links to welcome card, room plaque and reception SVGs; all twelve collections remain accessible through existing Brand Studio.
- Added test/magnum-guest.test.mjs. Test execution, keyboard and browser/device acceptance pending. No production, access-control, data or external service changes.


## M06 implementation — code submitted, acceptance pending
- L12: owner dashboard overview, confirmed booking value separated from received cash and revenue, five workspace tabs retained, mobile links to website, growth, membership and staff workspace.
- L13: four housekeeping stages from the existing reference engine plus privacy mode; one registered sample room, no invented inventory. In privacy mode staff replay retains an accepted task while the guest replay blocks a new cleaning request; these are independent scenarios.
- L14: shared fictional service catalog used by guest and staff adapters, commerce cards use reference engine prices and currency, sample order queue and order value shown separately from payment or revenue. Existing one breakfast order retained; no additional orders or live transactions.
- Added test/magnum-command.test.mjs. Execution, full browser and real-device acceptance pending. No production deployment or changes to authorization, payments or hotel integrations.


## M07 implementation — code submitted, acceptance pending
- L15: shared AURORA search-result anatomy and HORIZON AI-discovery presentation in the landing and Growth Workspace. Provider names identify measurement targets only; no provider was queried, no actual SERP or recommendation is reproduced.
- Explicit observation fields and unverified-import boundary, no live PROMPTENCE connection. Readiness checks and fictional attribution counts come from the existing engines; direct booking count is not revenue share.
- L16: modeled break-even OTA booking-value shift for $49 monthly subscription and $499 setup plus 12 subscription months; unreachable thresholds shown explicitly. Existing ROI model assumptions retained.
- Added test/magnum-growth.test.mjs. Test execution, browser and device acceptance pending. No live analytics, external provider calls, deployment or production changes.


## M08 implementation — code submitted, acceptance pending
- L17: six consistently named public technology nodes: Architect, Reserve, Synapse, Command, Aurora (SEO), Horizon (AI discovery). Flow and Commerce are operational capabilities, not independent nodes in this map. Corrected previous Aurora commerce mapping.
- Three expandable conceptual journeys for creation, guest care and growth, with existing demo destinations. Independent replays and planned provider steps explicitly labeled; no new orchestration or event transport.
- L18: three fictional property briefs with design scope, credited editorial imagery, concept links and a private-presentation call to action. No real case studies, claims or commissioned photography.
- Added test/magnum-core.test.mjs. Existing legacy tests may require reconciliation of the changed Flow node label during M10. Browser, keyboard, device and native suite acceptance pending. Private Collection branch remains independent; no production changes.


## M09 implementation — code submitted, acceptance pending
- L19: shared public-offers.mjs proposal catalog: Starter $99 + $19/month, Essential $249 + $29/month, Professional $499 + $49/month, Signature $999 + $99/month. Free guided concept is not a paid plan. Visible comparison and arithmetic first-year totals ($327, $597, $1,087, $2,187), not a contract.
- Public landing, /pricing, guided welcome recommendation, owner preview and ROI use the shared offer catalog. Proposed feature tiers are editorial suggestions; room limits, usage allowances, support and precise inclusions require approval.
- Runtime entitlements and commercial bridge still use legacy starter/professional/intelligence IDs and limits. Do not activate new offers until a deliberate entitlement migration and compatibility review. No billing, access-control or database change.
- L20: final photographic CTA and FAQ about costs, direct commissions, third-party fees, PMS and presentation request process. Existing private-preview and lead-intake boundaries retained.
- Added test/magnum-offers.test.mjs. Isolated JavaScript syntax check (imports/exports stripped) for six changed source modules and arithmetic check passed; full native module import/test suite, browser and device checks remain pending. No production changes.


## M10 verification — PARTIAL, release blocked
- Reconciled 10 historical regression files with the new public interface (scene headline and anchor, collection IDs, growth labels, five guest tabs, six core modules and four proposed offers). Kept checks for route integrity, noindex, no purchases and fictional data.
- Inspected M03/M04 imports and helper declarations; reserveCatalog and renderHotel imports resolve in repository source. Evaluated 12 collection entries and website/reservation, guest/concierge/physical/brand, core/stories/finale renderers in an isolated JavaScript module shim. All these render calls produced HTML.
- Evaluated Command, operations, commerce and growth render calls using deterministic stand-ins for Node crypto and structuredClone in a JavaScript shim; the four staff stages, 3 catalog items and 60% direct share / 1 unknown source matched reference data. This is NOT native Node execution or security validation.
- M09 isolated syntax/arithmetic checks passed; no full native suite result. Repository cannot be cloned in the available local environment (GitHub DNS/access unavailable). GitHub Actions runs on this branch return startup_failure before test execution; see run 49697863622.
- Added test/magnum-release.test.mjs for local landing links, anchors, labels, all 12 concepts and preview POST rejection. Added optional `npm run verify:magnum:browser` (Node 22 and installed Chromium; set CHROME_BIN if necessary) for seven viewport widths, route overflow, IDs, labels, radio interaction and sample screenshots. These scripts have been authored, not executed against the repository. Real Fold testing, contrast measurement, external image availability, photographic licensing/selection and full browser review remain pending.
- Release commands: `npm run verify:release`, then `CHROME_BIN=chromium npm run verify:magnum:browser`. Review artifacts/magnum-browser/report.json and screenshots; resolve failures before approval. No new infrastructure, deployment, production activation or entitlement changes.
