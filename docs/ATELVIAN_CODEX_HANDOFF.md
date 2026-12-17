# ATELVIAN — Codex implementation handoff
Markarian Technologies · 17 December 2026 · UI/UX completion programme

## 1. Mission and exact scope

Continue the **ATELVIAN hospitality technology platform's public flagship, interactive product demonstrations and illustrated workspaces**, not the separate customer-hotel master template, SOMI INN or another Markarian product. Deliver the video-audit programme to the highest practical design quality (10/10 target, not an automatic rating). Work in the existing codebase; no rebuild from scratch. This handoff records the user's later authorization to **implement** UI/UX changes; it supersedes the historical audit-only/no-commit instruction in the original audit for these scoped review-branch commits only. It does not authorize production activation, unrestricted backend changes, paid resources or a production deployment.

- Repository: `margaryanlabs/Atelvian`.
- Continuing branch: `feature/ux-renaissance-r01`.
- Last implementation commit verified on GitHub: `dfbbb1ebd23beae27056a794e19485d6af6b2505` (R03).
- Parent feature baseline: `feature/magnum-grand-experience` at `f207a33ea319c9d33d895eee33bca8afa4c989fb`.
- Existing draft PR #8: https://github.com/margaryanlabs/Atelvian/pull/8 (base: feature/magnum-grand-experience).
- This handoff is saved in a documentation-only commit on top of R03. Before edits, inspect the current branch/ref, PR and diff. If Codex has created a work branch, base it on the current continuing branch and return a PR against that branch; do not replace, reset, force-push or silently merge diverged work. **Do not select a signature-ux/master-template branch merely because its timestamp is newer.** Inspect relevant developments elsewhere if necessary, but never mix branches automatically.
- R04 did not start in ChatGPT: its executor failed to connect. No R04 implementation was committed.

## 2. Read before editing

1. `AGENTS.md` and `docs/MASTER_PLAN.md` — governing architecture and engineering rules.
2. `docs/ATELVIAN_CODEX_UX_MASTERPLAN.md` — complete original video audit (F-numbered observations, S00–S10 technical plan and acceptance criteria). It is an immutable historical starting document, not proof of implementation.
3. `docs/DEVELOPMENT_LEDGER.md` — most recent R01–R03 progress, native evidence, limitations and historical project phases.
4. `docs/MAJESTY_MASTER_PLAN.md`, `docs/MAGNUM_MASTER_PLAN.md` and relevant module docs, only as needed to avoid breaking existing flows.
5. Inspect actual code and tests for each module before changes. Do not invent filenames or routes.

Additional context is reported by the project owner to be available in the ChatGPT project Space: audit documents, video and frame evidence. Relevant known Library filenames are `ATELVIAN_Codex_UX_Masterplan.md`, `ATELVIAN_Visual_Audit.pdf`, and `1000072852.mp4`. The other audit titled `ATELVIAN_Master_Template_Codex_Audit.md` concerns the master-template track; do not treat it as this platform's mandate. If access to Space/Library is available in your Codex environment, consult the platform evidence for ambiguous visuals. Space access and contents were not independently verified in this handoff; do not block on it or assert it is connected. The complete textual platform audit is committed in GitHub and is sufficient to continue.

## 3. What is already implemented (do not redo indiscriminately)

| Cycle | Implementation snapshot | Status |
|---|---|---|
| R01 / S01, S03, part S02/S04 | Six-step guided concept, 12 options, R01 capability-aware CTA/auth UI; media placeholder and original credits; navigation Discover. | Native tests 396/396; visual pending. |
| R02 / S02 | Grand Arrival simplified, clearer CTA hierarchy; four chapter cards; Create goes to L03; complete 20-chapter index and direct eight-demo hub. | Native tests 401/401; visual pending. |
| R03 / S04, part S01 | Expanded Architect canvas retaining validated selected-page draft, brief, comparison and device; Website Studio GET expand/return (36 combinations); 12 query-selectable worlds, 60 individual brand specimens; CSP-safe authored tokens and contrast-aware primary text. | Native tests 406/406; visual pending. |

R01 SHA `27b8210292617c1dbc5ef128f088a868b0e46b02`; R02 SHA `e3051d91af8755edf7e3223194eeb07263dfd1ee`; R03 SHA above. Existing work is **not** fully accepted visually, browser CI startup_failure; zero screenshot evidence from that runner. R03's expanded dedicated browser pages are not OS fullscreen or modal; all-page draft persistence, actual media retry/failure handling, browser Back and exact scroll restoration still require evaluation. Before claiming S04 complete, reconcile each original F07/F10–F12/F18 acceptance criterion. Do not misrepresent earlier cycles as production or 10/10.

## 4. Implementation sequence (continue from R04)

R04–R08 are defined as reviewable increments rather than new feature apps. If a reliable fresh checkout shows an item is already implemented, verify it and improve only what fails. R09 visual gate is mandatory, not optional. Prioritize severe cross-cutting P0 blockers discovered by the original audit; record the reason if sequencing must change.

### R04 — Premium Reserve, pricing and accommodation (S05 / F13, F14, F25)
**Start here.** Inspect `src/reserve-experience.mjs`, `src/renaissance-worlds.mjs` (landing reserve showcase), `src/experience.mjs`, `src/commercial-experience.mjs`, `src/reservations.mjs`, and existing Reserve, economics, and pricing tests. Preserve existing route contracts and the existing date/guest/room fixtures and arithmetic.

- One purposeful Dates → Rooms → Review journey. Compact current step and clear progress, with valid independent change/return paths.
- Calendar: understandable check-in/check-out, selected dates and range, native date input fallback, meaningful invalid date errors, next/previous month and keyboard/touch usability. Do not change any preexisting date range, timezone, maximum stay, capacity, or price rules. Avoid custom calendar replacements if the existing native accessible inputs can be improved.
- Keep the chosen stay and guest count visible without making the mobile layout a pile of duplicated panels; a sticky desktop summary and non-overlapping compact responsive summary are acceptable.
- Room cards: credited media, native room name/capacity/rate with units, one primary selection action, honest sample availability/price, no invented features/discounts. Preserve distinct original three room categories and any existing room handoff.
- Review: actual current selected dates, nights, guests, room and nightly rate with transparent arithmetic; sample cash-on-arrival and no real booking/payment distinction. No synthetic success or false confirmation. Preserve existing valid restart/change navigation.
- L07 Direct Independence and L19 membership: clarify what 0% means, external costs, setup vs monthly pricing and all current plan entitlements. No change to amounts, semantics, billing, taxes or activation. Verify rather than infer the current source of truth.

**Acceptance:** tests for same-day/invalid/reversed dates, month/year/leap boundaries, minimum/maximum guest counts, capacity constraints, invalid/unknown room, changing dates from review, existing rates and original cents calculations, route/fragment continuity, no live transaction or new writes. Desktop/tablet/phone/Fold screenshots for Dates, Rooms, Review, invalid dates and chosen room. Clear tap targets and no summary overlap. Extend existing tests, preserve all baseline fixtures.

### R05 — Guest Intelligence, SYNAPSE, Physical Collection (S06 / F15–F17 and relevant F18)
Inspect `src/renaissance-guest.mjs`, `src/guest-experience.mjs`, `src/guest-presentation.mjs`, `src/guest-experience-adapter.mjs`, `src/physical-entry.mjs`, Brand Studio, and existing guest/Synapse/QR tests.
- Independent full-size guest demo with five working existing views (Stay, Concierge, Dining, Requests, Hotel guide), visible room context, one clear next action, compact navigation without hiding content. Native state/scroll and current routes retained; no customer data access.
- SYNAPSE visual timeline: single meaningful current status, next permitted action, reference guest/team views; five existing stages × two perspectives, same records, labels, distinctions and chronology. Never perform a real request or change service workflow/DND rules to demonstrate it.
- Physical material gallery: credible previews/readable brief descriptions, original downloadable SVGs, actual approved public demo QR and clear separation of public preview vs private credentials. Preserve the 60 current brand specimen assets and QR bytes.
**Acceptance:** traverse five views, every status × perspective, exact current-state and permissions tests, DND invariants, back/forward and responsive tab navigation, download source and QR verification, no exposed credentials or unsupported NFC/manufacturing/live claims.

### R06 — Hotel Command, Living Hotel and Commerce (S07 / F19–F21)
Inspect `src/renaissance-command.mjs`, `src/owner-command.mjs`, `src/owner-experience.mjs`, `src/command-reborn.mjs`, `src/living-hotel.mjs`, staff and commerce presentation modules.
- Editorial dashboard with an obvious priority hierarchy: actionable queues and actual fixture states, room/stay/housekeeping/DND defined distinctly; no fake metrics.
- Rework dense tables for compact screens without dropping columns from accessible detail; maintain team role/read-only boundaries and actual existing workflow actions.
- Living Hotel: room status, service stage, privacy and team handoff remain consistent; real data access remains exactly where authorized.
- Commerce: coherent category selection, readable item/rate/quantity and existing basket price/review. Do not connect checkout, create orders, change GEL units or add upsell prices.
**Acceptance:** all existing command tabs, real fixture priority/state assertions, DND, permissions, status transitions, exact counts and formulas, valid/invalid basket quantity and totals, responsive table/card access and route continuity. Test no unauthorized mutations or live scope.

### R07 — Growth Intelligence and Economics (S08 / F22–F23)
Inspect `src/renaissance-command.mjs`, `src/growth-experience.mjs`, `src/growth-passport.mjs`, `src/growth.mjs`, `src/magnum-growth-evidence.mjs`, `src/experience.mjs` and existing growth/economics tests.
- Five navigable Growth experiences: Overview, AURORA SEO, HORIZON GEO/AI discovery, Direct Business, Action Plan. Distinct search/inspection panels on wide screens, tabs or stacked details on compact devices.
- Show actual existing source/evidence status; use accurate neutral or "not measured"/"not connected" treatment instead of presenting synthetic mentions/AI citations as verified. Preserve current provider selectors and query language where implemented; no external paid API calls, fake rankings or claimed measurement.
- Economics: readable inputs, transparent scenario outputs and sensitivity. Use same existing calculation source, currency, rounding, fees, validation, assumptions and boundaries. Do not silently "improve" financial projections or create guarantees.
**Acceptance:** all five tabs and provider/evidence states, available actual routes; compare at least 10 existing model scenarios including zero OTA/share, zero/100 occupancy, invalid input, decimals and fee cases. No market claims, invented results or precision changes. Mobile and desktop charts/tables readable without document overflow.

### R08 — Intelligence Core, Hospitality Stories, Membership and Finale (S09 / remaining original F IDs)
Inspect `src/renaissance-finale.mjs`, `src/commercial-experience.mjs`, `src/public-offers.mjs`, navigation and current tests.
- A clear system narrative, actual reference-world examples, no mock client success presented as fact. Consolidate redundant labels, preserve original entity meanings, 20 anchors and navigation destinations.
- Membership: compare existing offers and conditions, distinguish setup/monthly and active/preview capabilities; transparent CTA and FAQ. Grand Finale: one obvious primary next action, complete helpful footer.
- Across all L01–L20 harmonize section transitions/vertical whitespace, headline hierarchy, typography, credit labels and responsive visual scale. Premium quiet-luxury, do not introduce distracting gratuitous badges, excess grids or excessive animation.
**Acceptance:** all original routes/scene anchors and pricing verified; two CTA journeys from hero to end and back, no missing fragment target or obscure disabled action, no falsely active feature, no third-party logo implying partnership.

### R09 — closure of earlier unfinished criteria + final visual acceptance (S10)
- Return to S01–S04 residuals: media source manifest/rights/alt, loading and explicit failure/retry that respects CSP; actual frame crop and visual consistency; no blank unexplained sections. No arbitrary remote advertisements or media downloads without rights. If native SSR needs a tiny same-origin controller, justify it, preserve CSP/no unsafe-inline/no broad permissions and test gracefully without JS. Do not implement true OS fullscreen just to satisfy a label; use the best safe, accessible solution, accurately label it, and verify Escape/Back/Close/navigation/focus/scroll/selected state where applicable.
- Reconcile original audit's Auto/Desktop/Tablet/Fold/Mobile preview recommendation with R03's implemented Desktop/Mobile modes and real fluid layout. Device simulation is not actual device rendering. Any explicit new mode must be functional; no inert toggles.
- Use display classes/tokens consistently while retaining 12 authored identities. Actual right-sized type/line-height, focus outline, accessibility contrast and primary/secondary controls. Reduced motion preference, no scroll trapping.
- Execute browser gate across 320, 360, 390, 412, 430, 480, 600, 768, 820/829, 1024, 1280, 1440, 1920 CSS px. Cover short viewports and landscape; Chrome + Safari/WebKit where available; physical Galaxy Z Fold 5 cover/unfolded and multi-window if accessible. Resize without losing selection or data. Check form labels, keyboard order, focus and 200% zoom. Don't equate simulated viewports with a real device.
- Capture comparable before/after screenshots and inspect each scene, wizard step, relevant expanded demo, error/empty state and header. Reject overlap/clipping, unexpected horizontal document overflow, unreadable text, unavailable actions and dead links.
- Measure lab performance and record methodology (target LCP <=2.5s, CLS <=0.1 in comparable conditions; actual interaction timing when measured, do not claim field INP without field data). Check fonts/photos, requests, console and Core Web Vitals if genuinely measured. Scope verified findings to tested configurations.
- Final quality review against original frame audit (F IDs), screenshots and ledger. Report every blocker and unverified acceptance item. A human/owner design review is required before any production release and before asserting 10/10.

## 5. Technical guardrails and per-cycle evidence

- Preserve current Node/SSR architecture, original 20 scene anchors, 12 design identities, current booking/guest/team/economics state, original rates/prices and validated fixtures. Keep actual private account/provider availability separate from public demo claims.
- No changes to database data/schema, tokens/credentials, permissions/tenant security, payments, booking state machines, calculations, real guest records, external services, SOMI or customer sites without explicit separate authorization. No new paid infrastructure/dependencies; maintain existing CSP and noindex boundaries. Only change presentation, accessibility, navigation and safe local UI state within scope. If blocked by necessary business changes, stop affected subtask and document minimal proposal.
- Styles: reuse `public/styles.css` and scoped `public/ux-refinement.css`; avoid cascading changes to unrelated existing hotel skins. Palette is sourced from the existing design engine; keep styles CSP-compatible. Use genuine existing imagery or properly approved new assets, credits, intrinsic dimensions, semantic elements, accessible controls.
- Before new code, run `npm ci` (where lock/cache and network allow), `npm run verify:release`, record actual environment and tests. Baseline recorded R03: 406/406, 220 syntax-checked modules, 32 SQL source guards, 272 distinct published hrefs / 240 local HTTP destinations. These were native checks, not live database or visual acceptance. Re-run in Codex; do not assume unchanged baseline. Run focused tests per cycle, then full release checks. `npm run verify:magnum:browser` is optional in code but required for final visual acceptance; install/use approved available browser runner or set CHROME_BIN to an actual installed executable. Do not weaken or delete tests to force green; adapt old assertions only when the intentional contract changes, with equivalent or stronger coverage. Record commands/output, screenshots, and genuine CI conclusion. If tests cannot run, label explicitly **BLOCKED**.
- Before committing: clean diff, no unrelated files, no secrets, no data dumps or large raw media. Commit one useful cycle (small atomic patches); update `docs/DEVELOPMENT_LEDGER.md` with updated statuses, exact checks, evidence, remaining limitations, actual touched files and PR/SHA. Status choices: NOT_STARTED, IN_PROGRESS, TESTED_NATIVE, VISUAL_PENDING, BLOCKED, VERIFIED. Never call TESTED_NATIVE "production-ready". Keep original audit intact.
- First deliver R04 (real code, tests, commit). Then continue R05–R09 in order and backlog closure, with a progress checkpoint after every bounded increment. Stop only for a real blocker or authorization boundary; leave a durable handoff. If Codex's runtime cannot push to the current review branch, create a review PR targeting it, and report it. Do not merge PR #8, deploy or enable real features unless owner separately authorizes.
- Report in Russian: concise cycle summary, exact tests and screenshots actually obtained, commit SHA/PR URL, device limits, updated remaining work, next cycle. No unsupported percentages, 10/10 claims, screenshots or deployment claims. All work is for review before release.

## First command checklist
Read docs → verify ref/HEAD and current clean diff → baseline tests → inspect R04 date/room/review flow and existing tests → implement bounded R04 changes → run native/regression and available browser tests → ledger → commit/PR → move on to R05 if gates permit. Do not merely produce another plan.
