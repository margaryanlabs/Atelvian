# ATELVIAN Signature V1.2 · 24 December 2026 · Draft #131

Branch `design/signature-visual-system-20261223` · baseline `c1dcbc5d0bfb289975eea030de04c2f6ef8882fd`. Evidence is tied to the commit introducing each entry. No owner acceptance, merge, integration or production deployment. No business, access, billing, data or server policy changes.

| Cycle | Status | Evidence or gate |
| --- | --- | --- |
| S01 | IMPLEMENTED | [Signature foundation](https://github.com/margaryanlabs/Atelvian/commit/cf3dde52f2ba5e127af1d37eed5acbf390ddba09), browser sample below |
| S02 | VERIFIED | [F01–F02](https://github.com/margaryanlabs/Atelvian/commit/7ab276f315e1f6f970e3690b20c05b8db0d251b2) in local Chromium, see evidence below |
| S03 | VERIFIED | [F03–F05 and V08](https://github.com/margaryanlabs/Atelvian/commit/f1d774c8a00ca5ddc6a0bd811b9ed52040c8ce87) in local Chromium, see scope below |
| S04 | VERIFIED | [F06 and V04](https://github.com/margaryanlabs/Atelvian/commit/53b5f24a814c5f2447cf2aa617a8f2dc7ca700c9) locally, see evidence below |
| S05 | VERIFIED | [F07–F12](https://github.com/margaryanlabs/Atelvian/commit/d0b75204c84f7440fedad9252bee46874fffffc5) and quotation views in local Chromium. [Screens](evidence/S05) |
| S06 | VERIFIED | [Ivory House home](https://github.com/margaryanlabs/Atelvian/commit/4f623e03b6b5b6f09a118ccf358ca5539e9e18a3) H01–H08 and SM06 in local Chromium |
| S07 | VERIFIED | [H09–H21](https://github.com/margaryanlabs/Atelvian/commit/01624df539eeae960257526dfa32cef3ef15272a) within the supplied demo content. Local Chromium only |
| S08 | VERIFIED | [G01–G02](https://github.com/margaryanlabs/Atelvian/commit/a13afb19b13d59d440b2c796514b03d2036d3bed) in local Chromium. Private view tested with synthetic fixtures only |
| S09 | VERIFIED | [G03–G08 and SM11](https://github.com/margaryanlabs/Atelvian/commit/46f3b94ab8fe98a32b3af7ff77c06b055e6da521) in local Chromium. Membership is a public demo only |
| S10 | VERIFIED | [W01–W03](https://github.com/margaryanlabs/Atelvian/commit/9c92421a4a64c28beff341d50b1ebb2673b31064) in local Chromium, with synthetic private views. Studio device widths fit the available canvas |
| S11 | VERIFIED | [W04–W07](https://github.com/margaryanlabs/Atelvian/commit/d2539a189141435369a7739d3435f06fc158f2d9) in local Chromium. Synthetic private views only |
| S12 | VERIFIED | [Signature motion](https://github.com/margaryanlabs/Atelvian/commit/c6aedf26a850d9bc0008c28a72e76f9dbde5c090) in local Chromium |
| S13 | VERIFIED | [Interactive offline copy](#s13--interactive-acceptance-copy) and browser checks. Owner review pending |
| S14 | PLANNED | Owner only |
| S15 | CANCELLED | Owner decision, 24 December. No further development of the 11 other concepts. Existing concepts retained |
| S16 | HOLD | Separate integration decision |

| ID | Cycles | Status | Verification or gap |
| --- | --- | --- | --- |
| M01 | S05–S09 | VERIFIED | Ivory House demo card, textured 1.586 ratio. No identity, credential or issuance |
| M02 | S09 | VERIFIED | Empty privileges for each fictional hotel. No authorized offer source or active benefits |
| M03 | S05–S09 | VERIFIED | Manual farewell, card, privileges and existing sample date search. No change to real checkout or session lifetime |
| M04 | S09 | VERIFIED | Two distinct demo designs with hotel-specific navigation. No saved account or stay statistics |
| M05 | S05–S13 | VERIFIED | Demo placements in Flagship, Home, Offers, Reservations, Guest and Studio. No authorized Owner return metrics, membership controls or live benefits |
| M06 | S09, S13 | VERIFIED | Visual demo only. Desktop, mobile, Fold, state transitions and cross-product handoffs checked. S14 pending |
| V01 | S01 | IMPLEMENTED | Corporate mark, existing wordmark, icon system, SVG and PWA PNG artwork. Social crawler and installed PWA untested |
| V02 | S01, S12 | VERIFIED | Scoped CSS and SVG, manual scene controls, motion and reduced motion |
| V03 | S05–S12 | VERIFIED | Visual demo scope. Shared card art, letter, foil and perspective. No live membership |
| V04 | S04 | VERIFIED | Original seven frames and the script-free Flagship presentation, local Chromium |
| V05 | S05 | VERIFIED | Quotation-only plans, comparison, fees, terms and invitation tested locally. No approved public amounts |
| V06 | S02–S05 | VERIFIED | Flagship chapters and detail links, existing collection, studio, pricing, contact and privacy routes. Local sample only |
| V07 | S06, S10, S13 | PARTIAL | Public hotel, isolated Studio and private fixtures verified. No authenticated client preview in the offline copy |
| V08 | S03 | VERIFIED | Same hotel, facts, photos and link in both demo views. Keyboard and pointer tested |
| V09 | S01, S06–S07 | PARTIAL | Credited references, gallery and crops checked on the home and inner views. No verified paired seasonal or day/night assets |
| V10 | S12–S13 | PARTIAL | Local touch, keyboard, responsive, landscape and motion checks. Physical device and installed PWA untested |
| V11 | S05, S08–S09, S13 | VERIFIED | Visual demo through farewell and sample return dates. No persistent identity, live pre-arrival or post-stay access |
| V12 | S13–S14 | PARTIAL | Interactive package delivered. Owner review, other engines and field performance pending |
| SM01 | S02–S03, S12 | VERIFIED | Five linked scenes from the courtyard drawing to the guest, card and hotel ecosystem |
| SM02 | S03, S12 | VERIFIED | One hotel and one Signature transformation. Expanded scope cancelled by owner |
| SM03 | S05 | VERIFIED | P1 SVG hotel and six keyboard-accessible demo links in /experience |
| SM04 | S04–S05 | VERIFIED | Discovery, direct request, sample stay and return in adjacent Flagship scenes. No identity or booking carried across demos |
| SM05 | S05 | VERIFIED | Closed state and enabled form fixture. No external submission |
| SM06 | S06 | VERIFIED | A day at Ivory House, three illustrated moments linked to existing guest demos |
| SM07, SM09 | S07 | VERIFIED | Two room studies with modal gallery and two architectural articles in the existing location view. No 360° imagery or verified local routes |
| SM08 | S07 | HOLD | No verified day and night pair of the same property |
| SM10 | S07 | VERIFIED | Local interest selector in Experiences uses the public room list and sample service links |
| SM11 | S05, S09 | VERIFIED | Flagship rehearsal and Guest demo through return, calendar and separate collection |

### S01 · scoped design system

- Added `public/signature.css` to the existing stylesheet composition in `src/studio-theme-css.mjs`. Four reference surfaces share responsive tokens. CSS stays outside the tenant canvas palette. Ivory on Olive measures 6.13:1 and Ivory on Carbon 14.15:1.
- `src/signature-brand.mjs`, `src/brand-studio.mjs`, `src/commercial-experience.mjs`, `src/welcome-experience.mjs` and `src/private-collection/ui.mjs` supply the corporate artwork and head metadata. Existing brand exports and hotel logos remain separate. Updated `public/private-collection/mark.svg`, `public/stay-192.png` and `public/stay-512.png`. The server-defined optional SVG install icon, manifest and security policies are unchanged.
- Node 24 · 82 baseline tests, 84/84 after adding `test/signature-design.test.mjs`. Ran `node --test` on the 28 selected test files in a local dependency subset. No full repository or CI claim.
- Local Chromium 143, reduced motion. Measured document width on 1920×1080, 1440×900, 1280×800, 1024×768, 834×1112, 768×1024, 690×840, 430×932, 390×844, 360×800, 344×882, 320×640 and 844×390. No horizontal overflow on the Flagship sample. Opened and closed the native menu by keyboard at 320, 390 and 690. Fixed the half-width disclosure and checked again.
- Also sampled welcome, hotel, guest, owner, team, growth, composer, experience, pricing, closed request and Russian Private Collection at 1440, 690, 390 and 320. No document overflow. Local synthetic previews only. Replayed the two original hero JPEGs from cache. Other external images were blocked to inspect fallback handling. The main CSP disallows downloaded fonts, so system fallbacks are active there. Private Collection keeps local Cormorant Garamond and Manrope.
- [Desktop](evidence/S01/flagship-1440.jpg) · [Fold emulation](evidence/S01/flagship-690.jpg) · [Mobile](evidence/S01/flagship-390.jpg) · [Menu](evidence/S01/menu-390.jpg). No physical device, cross-browser, live PWA or complete WCAG verification.

### S02 · Flagship arrival and philosophy

Source is the S02 commit introducing [these screenshots](evidence/S02), on top of S01. The browser sample covers F01–F02 only. The shared acceptance gate remains open.

- **F01** · `src/commercial-experience.mjs` and `src/grand-arrival.mjs` now render one responsive navigation and one Discover ATELVIAN action. The existing photo and SVG fallback remain. Create your hotel and Explore the platform move to the product introduction. The same account capability controls Sign in. All 20 scene anchors and the three product destinations remain.
- **F02** · A lazy courtyard photograph, editorial copy and a keyboard-accessible link lead to the existing product showcase. The original editorial photo credits are retained.
- **SM01 / V02 / V06 / V09** · `public/signature.css` uses CSS scroll timelines and an inline SVG. The header switches to Ivory after the opening screen starts scrolling. Reduced motion and unsupported timelines retain a solid header and static content. No additional script, engine, runtime dependency or font request.
- **Checks** · `node --test test/*.test.mjs` passed 96/96 in the local 32-file subset. Updated two legacy layout assertions in `test/ux-refinement.test.mjs` and `test/ux-renaissance-r02.test.mjs` to check V1.2 navigation, the single hero action and relocated routes. `CHROME_BIN=/tmp/chromium node scripts/verify-flagship-cover.cjs` passed 180 selections at 344×882. No full-suite or CI claim.
- **Chromium 143** · Tested 1920×1080, 1440×900, 1280×800, 1024×768, 961×720, 834×1112, 768×1024, 690×840, 430×932, 390×844, 360×800, 344×882, 320×640, 844×390 and 568×320 with normal and reduced motion. All 30 checks passed for document width, header bounds, first-screen CTA and image credit hit targets. Tested Hero → Philosophy → Digital Hotel by keyboard at five sizes in each mode. Tested open, close and navigation on five narrow or landscape sizes in each mode. Verified intermediate SVG opacity at three widths.
- **Limits** · Local server and cached original editorial JPEGs. No hosted preview, physical Fold, other browser engines, live form submission, pricing or provider changes. The [hero illustration](evidence/S02/offline-hero-390.jpg) and [photo placeholder](evidence/S02/offline-philosophy-390.jpg) were tested with external images blocked. [Mobile menu](evidence/S02/menu-390.jpg).

| CSS width | F01 | SM01 in progress | F02 |
| --- | --- | --- | --- |
| 1440 | [Hero](evidence/S02/hero-1440.jpg) | [Transition](evidence/S02/trace-1440.jpg) | [Philosophy](evidence/S02/philosophy-1440.jpg) |
| 690 | [Hero](evidence/S02/hero-690.jpg) | [Transition](evidence/S02/trace-690.jpg) | [Philosophy](evidence/S02/philosophy-690.jpg) |
| 390 | [Hero](evidence/S02/hero-390.jpg) | [Transition](evidence/S02/trace-390.jpg) | [Philosophy](evidence/S02/philosophy-390.jpg) |


### S03 · Digital Hotel, Private Design Collection and ARCHITECT

The S03 commit contains this entry and [18 section captures](evidence/S03). The sample verifies the local, public presentation. Owner acceptance, physical devices, hosted preview and production remain open.

- **F03** · `src/renaissance-worlds.mjs`, `src/collections-royale.mjs` and `public/signature.css` retain native controls, real page handoffs and the expanded preview on the existing experience route. The opening photograph now fills the preview. Wide images use the existing 1600px source candidate. Each selected frame renders a single page.
- **V08 and SM02** · `src/grand-arrival.mjs` builds Before and After from the same Ivory House record, Signature lobby and suite. The layout changes from a plain listing to a composed editorial spread. Both lead to the same demo. The workflow diagrams are optional. The existing other hotels in the catalog are separate examples, not eleven new treatments of Ivory House.
- **SM01** · A single, progressive SVG line treatment connects website, guest, card concept and ecosystem. Checked intermediate and completed stroke offsets at 1440, 690 and 390 with normal motion. Reduced motion holds all four at zero offset. The guided demo remains available via a native disclosure. No new runtime or external dependency.
- **F04** · `src/commercial-experience.mjs` and `src/renaissance-worlds.mjs` show four 4:5 covers. All twelve existing concepts are available at `/experience?studio=collection#l05`. Legacy world links show their selected concept and lead to the full picker.
- **F05** · `src/landing-intelligence.mjs` pairs the four-step Ivory House brief with the photographic study and links to the existing composer. Guided controls moved to `/experience?studio=architect#l03`. `src/majesty-navigation.mjs` follows the new reading order while preserving all 20 anchor IDs. Routing, forms and access logic are unchanged outside the commercial view.
- **Tests** · Updated presentation assertions and added three regression tests in `test/signature-design.test.mjs`. Local dependency subset, 126/126 in 41 files via `node --test test/*.test.mjs`. The existing `scripts/verify-flagship-cover.cjs` passed 180 pointer selections at 344×882.
- **Local Chromium 143** · Checked 3 properties × 6 pages × 6 frame modes at 1920×1080, 1440×900, 1280×800, 1024×768, 834×1112, 768×1024, 690×840, 430×932, 390×844, 360×800, 344×882, 320×640 and 844×390. All 1,404 combinations had one matching page and no observed horizontal overflow after styles loaded. At 1440, 690, 390 and 320 also checked keyboard comparison, workflow disclosure, expanded preview and return with Heritage / Rooms / Tablet preserved, collection selection, guided directions and composer handoff.
- **Limits** · The structural matrix blocked external images. Section captures use cached original editorial JPEGs, reduced motion and local rendering. Fold is emulated. Some early captures preceded image paint and were retaken after rendering. No live availability, customer data, publishing, credential, payment or provider checks. No full repository test claim.

| Width | SM01 | V08 | F03 | F04 | F05 |
| --- | --- | --- | --- | --- | --- |
| 1440 | [Awakening](evidence/S03/awakening-1440.jpg) | [Before](evidence/S03/before-1440.jpg) · [After](evidence/S03/after-1440.jpg) | [Hotel](evidence/S03/hotel-1440.jpg) | [Selection](evidence/S03/selection-1440.jpg) | [Architect](evidence/S03/architect-1440.jpg) |
| 690 | [Awakening](evidence/S03/awakening-690.jpg) | [Before](evidence/S03/before-690.jpg) · [After](evidence/S03/after-690.jpg) | [Hotel](evidence/S03/hotel-690.jpg) | [Selection](evidence/S03/selection-690.jpg) | [Architect](evidence/S03/architect-690.jpg) |
| 390 | [Awakening](evidence/S03/awakening-390.jpg) | [Before](evidence/S03/before-390.jpg) · [After](evidence/S03/after-390.jpg) | [Hotel](evidence/S03/hotel-390.jpg) | [Selection](evidence/S03/selection-390.jpg) | [Architect](evidence/S03/architect-390.jpg) |

### S04 · Demand Intelligence

F06 and V04 are verified in the local Chromium sample. The [16 section captures](evidence/S04) belong to the commit containing this entry. SM04 remains partial until the stay and return portion in S05.

- **Flagship** · `src/commercial-experience.mjs`, `src/demand-intelligence.mjs` and `public/signature.css` present “Be discovered. Be chosen.” at the existing L15 anchor. The public page has a script-free policy and no route serving the separate collection's photographs. It uses an original inline lake illustration, CSS playback on demand, a manual frame selector and the existing fictional Villa Aurelia fixture. The sample Ivory House audit is a separate disclosure with its original five views and Growth route.
- **Private Collection** · `src/private-collection/renaissance-discovery.mjs`, `public/private-collection/collection.js` and `public/private-collection/renaissance.css` retain the original photographic simulation, five providers, sources, photo gallery, expanded player and website and request handoffs. The player now retains time left on pause. The transport accepts arrows, Home and End. The simulation notice stays with the player in the expanded view. Fixed the overlapping small-screen thumbnail and increased source buttons to 44 × 44 CSS pixels. `src/discovery-story.mjs` shares the ordered frame names and captions. No ranking, citation, availability or booking is asserted.
- **Playback** · Watched both sequences advance through all seven frames in real time at 1440 × 900. Exercised pause, resume and replay, including a pause longer than the unread portion of the first frame. With reduced motion, manual selection remains available. The original automatic start stays confined to the collection player.
- **Layout** · Local Chromium 143 at 1920 × 1080, 1440 × 900, 1280 × 800, 1024 × 768, 834 × 1112, 768 × 1024, 690 × 840, 430 × 932, 390 × 844, 360 × 800, 344 × 882, 320 × 640 and 844 × 390. Verified 182 Flagship states (seven frames, two motion settings) and 182 collection states (seven frames, English and Russian with reduced motion). No horizontal overflow in the sampled controls or documents. At 1440, 690, 390 and 320 checked keyboard selection and opening Growth, plus collection expansion, follow-up, source disclosure, gallery selection, Escape and focus restoration.
- **Tests** · 139/139 across 46 local test files with `node --test test/*.test.mjs`, including two new checks in `test/signature-discovery.test.mjs`. The existing isolated Private Collection release gate passed 472 HTTP checks. This is a dependency subset. Live providers, physical Fold, other browser engines, production and owner acceptance were outside this verification.
- **Captures** · Flagship sections use 1440 × 900, 690 × 840 and 390 × 844. Private Collection player crops use 1440 × 900 in English and taller 690 × 930 and 390 × 1024 viewports in Russian to fit the controls and the website frame between the fixed navigation bars.

| CSS width | Flagship | Google Search | Perplexity | Hotel website |
| --- | --- | --- | --- | --- |
| 1440 | [F06](evidence/S04/flagship-1440.jpg) | [Search](evidence/S04/google-1440.jpg) | [Sources](evidence/S04/research-1440.jpg) | [Website](evidence/S04/site-1440.jpg) |
| 690 | [F06](evidence/S04/flagship-690.jpg) | [Search](evidence/S04/google-690.jpg) | [Sources](evidence/S04/research-690.jpg) | [Website](evidence/S04/site-690.jpg) |
| 390 | [F06](evidence/S04/flagship-390.jpg) | [Search](evidence/S04/google-390.jpg) | [Sources](evidence/S04/research-390.jpg) | [Website](evidence/S04/site-390.jpg) |

Other desktop frames · [AI Overview](evidence/S04/overview-1440.jpg) · [ChatGPT](evidence/S04/chat-1440.jpg) · [Local discovery](evidence/S04/local-1440.jpg) · [Direct request](evidence/S04/request-1440.jpg)

### S05 · the stay, return and private proposal

Evidence is from the S05 commit introducing [these 30 section captures](evidence/S05). The sample uses fictional hotels and cached original editorial photos. It represents the local presentation only.

- **F07 / M01–M06 / V03 / V11 / SM04 / SM11** · `src/renaissance-guest.mjs` keeps the existing five interactive Guest views and service links. `src/signature-return.mjs` adds a separate Ivory House journey in the same chapter. The CSS envelope, SVG arch and textured 1.586:1 card have a static reduced-motion state. No credential, personal identifier, discount, saved card, real eligibility or live checkout. The return link opens the existing booking demo. S06–S10 and S13 still own the other placements and acceptance.
- **F08–F12 / V06** · `src/commercial-experience.mjs`, `src/majesty-navigation.mjs`, `src/renaissance-finale.mjs`, `src/signature-return.mjs` and `public/signature.css` retain 20 scene targets with eight supplemental disclosures. One direct enquiry, existing Command workspace, four hotel concepts, four proposal steps and a full-width final photograph with one creation action. Discovery and the return preview are independent illustrations.
- **V05 / SM05** · `src/commercial-guidance.mjs`, `src/welcome-experience.mjs`, `src/experience.mjs`, `src/private-collection/chapters.mjs` and `src/private-collection/signature-commercial.mjs` show individual quotations instead of unconfirmed commercial figures on the affected public views. The public calculator shows gross commission and direct costs separately. Calculations, private offer values, access and billing are unchanged. The existing presentation form still requires its capability. The enabled screenshots use the local renderer with empty fields.
- **SM03** · After primary QA, reused `src/living-hotel.mjs` for a two-floor SVG cutaway in the existing product tour. Six numbered anchors open the same demos as the text descriptions. No added client script or 3D engine.
- **Tests** · Node 24, `node --test test/*.test.mjs` passed 159/159 in 52 selected files. Updated prior scene, navigation, proposal and welcome expectations. New `test/signature-return.test.mjs` covers six states, eight disclosures, quote-only modeling, all 16 comparison pairs, availability and hotspot mapping. Local Private Collection smoke passed 472 HTTP checks. All 48 sampled same-site GET destinations returned success. No full-suite or hosted CI claim.
- **Chromium 143** · Checked 1920×1080, 1440×900, 1280×800, 1024×768, 834×1112, 768×1024, 690×840, 430×932, 390×844, 360×800, 344×882, 320×640 and 844×390. Verified Guest, Command and return panel selection, card proportions, final width and document bounds on Flagship, pricing and both invitation states. Fixed low contrast in Guest and plan comparison. Checked pointer selection, keyboard return, booking handoff, deep link to L17 and pricing GET at 1440, 690, 390 and 320. Activated all six cutaway links by keyboard at 1440, 390 and 320. Verified a moving CSS transform, settled identity and static reduced motion.
- **Limits** · Emulated screens, no physical Fold or other browser engine. No live submission, approved tariff, production integration, owner acceptance or deployment. S06 starts the Ivory House master template.

| Section | Desktop | Mobile |
| --- | --- | --- |
| F07 | [Stay](evidence/S05/guest-1440.jpg) · [Reveal at 115 ms](evidence/S05/reveal-1440.jpg) · [Card](evidence/S05/card-1440.jpg) | [Stay](evidence/S05/guest-390.jpg) · [Card](evidence/S05/card-390.jpg) · [Fold emulation](evidence/S05/card-690.jpg) |
| F08–F09 | [Direct](evidence/S05/direct-1440.jpg) · [Command](evidence/S05/command-1440.jpg) | [Direct](evidence/S05/direct-390.jpg) · [Command](evidence/S05/command-390.jpg) |
| F10–F12 | [Showcase](evidence/S05/showcase-1440.jpg) · [Proposal](evidence/S05/proposal-1440.jpg) · [Closing](evidence/S05/closing-1440.jpg) | [Showcase](evidence/S05/showcase-390.jpg) · [Proposal](evidence/S05/proposal-390.jpg) · [Closing](evidence/S05/closing-390.jpg) |
| V05 | [Plans](evidence/S05/pricing-1440.jpg) · [Comparison](evidence/S05/compare-1440.jpg) | [Plans](evidence/S05/pricing-390.jpg) · [Comparison](evidence/S05/compare-390.jpg) |
| SM03 / SM05 | [Hotel](evidence/S05/hotel-1440.jpg) · [Form fixture](evidence/S05/form-1440.jpg) | [Hotel](evidence/S05/hotel-390.jpg) · [Closed](evidence/S05/invite-390.jpg) · [Form fixture](evidence/S05/form-390.jpg) |

[Welcome](evidence/S05/welcome-390.jpg) → [Farewell](evidence/S05/farewell-390.jpg) → [Card](evidence/S05/card-390.jpg) → [Privileges](evidence/S05/privileges-390.jpg) → [Return](evidence/S05/return-390.jpg) → [Collection](evidence/S05/collection-390.jpg)

### S06 · Ivory House home

The [25 captures](evidence/S06) belong to the commit introducing this entry. The scope is the default editorial home of the fictional hotel at `/demo/ivory-house`. S07 owns the inner pages.

- **H01–H02 / V07** · `src/render.mjs` selects the new `src/ivory-house.mjs` presentation only for the Ivory House demo home. Its arch and wordmark, full-screen courtyard, chapter navigation and two-image introduction replace the public composition controls. The footer keeps all 14 catalog links. Saved immersive and gallery variants, the other 11 concepts, studio, access rules and noindex policy are unchanged.
- **H03** · Both room descriptions come from the public fixture. Only Courtyard Room has an exact match in the sample reservation catalog. Its area, capacity, sample USD rate and preferred-category link use that record. Signature Suite remains a design concept with no rate or inferred capacity. Comparison and room details are native disclosures.
- **H04–H06 / SM06** · Breakfast for two, room care, transfer and late checkout reuse the existing fictional service options. Breakfast hours follow the sample guest guide. The morning, afternoon and evening story links to breakfast, housekeeping and privacy mode. No verified attractions, local routes, spa, restaurant, reviews, contact details or map were supplied for this demo. None were invented.
- **H07 / V09** · Four independent editorial photographs in a structured grid with a native modal, scroll snapping, previous and next links, centered zoom, Escape and focus return. A footer index credits the ten Unsplash references. The scoped layout and optional entrance effect in `public/signature.css` use no new script, 3D engine or dependency. Modal activation depends on native HTML command support.
- **H08 / M05 / V03** · The existing GET date form leads to the booking preview. A short FAQ and the public demo card close the page. `src/signature-return.mjs` exports the original arch for reuse. No membership data, quote adjustment, account, payment, reservation or service request is created.
- **Node 24** · `node --test test/*.test.mjs` passed 169/169 in the 56-file local subset, up from 164 baseline tests. Five new checks in `test/ivory-house.test.mjs` cover isolation, room matching and empty data, guest options, gallery targets, form and card. All 24 distinct internal GET destinations returned success. This is not full repository CI.
- **Chromium 143** · Checked first screen, closed and expanded content widths at 1920×1080, 1440×900, 1280×800, 1024×768, 834×1112, 768×1024, 690×840, 430×932, 390×844, 360×800, 344×882, 320×640, 844×390 and 568×320. Fixed the narrow menu covering a selected chapter. Tested four gallery openers, arrows, zoom, close, focus return, comparison, Courtyard handoff and valid date selection at 1440, 690, 390 and 320. Verified touch swipes, longer names and rejected reversed dates at 690, 390 and 320. Tested normal and reduced motion. Verified the [hero fallback](evidence/S06/offline-390.jpg) with external images blocked.
- **Limits** · Local emulation with the original editorial images replayed from cache. No hosted preview, physical device, cross-engine or owner acceptance claim. Business logic, backend, infrastructure and production are unchanged.

| Chapter | Desktop | Mobile |
| --- | --- | --- |
| H01 | [Arrival](evidence/S06/arrival-1440.jpg) · [Fold](evidence/S06/arrival-690.jpg) | [Arrival](evidence/S06/arrival-390.jpg) · [Menu](evidence/S06/menu-390.jpg) |
| H02 | [The Hotel](evidence/S06/hotel-1440.jpg) | [The Hotel](evidence/S06/hotel-390.jpg) |
| H03 | [Rooms](evidence/S06/stay-1440.jpg) | [Rooms](evidence/S06/stay-390.jpg) · [Compare](evidence/S06/compare-390.jpg) |
| H04 | [Dining](evidence/S06/dining-1440.jpg) | [Dining](evidence/S06/dining-390.jpg) |
| H05 | [Services](evidence/S06/services-1440.jpg) | [Services](evidence/S06/services-390.jpg) |
| H06 / SM06 | [A day at Ivory House](evidence/S06/day-1440.jpg) · [Fold](evidence/S06/day-690.jpg) | [Day](evidence/S06/day-390.jpg) |
| H07 | [Gallery](evidence/S06/gallery-1440.jpg) · [Modal](evidence/S06/lightbox-1440.jpg) · [Zoom](evidence/S06/zoom-1440.jpg) | [Gallery](evidence/S06/gallery-390.jpg) · [Modal](evidence/S06/lightbox-390.jpg) |
| H08 | [Your Stay](evidence/S06/your-stay-1440.jpg) | [Your Stay](evidence/S06/your-stay-390.jpg) · [Return](evidence/S06/card-390.jpg) |


### S07 · Ivory House inner pages

The [32 captures](evidence/S07) show the default editorial demo under `/demo/ivory-house`. The original 14 catalog entries and the other 11 hotel identities remain. Room details and comparison are views within Rooms. Alternate immersive and gallery compositions retain their original rendering.

- **H09–H12 / SM07** · `src/render.mjs`, `src/ivory-house.mjs` and `src/ivory-pages.mjs` reuse the hotel navigation, photos, disclosures and public category match. The architecture essay opens the room list. Both rooms have independent, labeled editorial photo studies. Only Courtyard Room links to a matching preferred category. Signature Suite has no inferred capacity, price or availability. No floor plan or 360° asset is supplied.
- **H13–H17 / SM09–SM10** · Dining uses the sample breakfast hours. Services shows actual demo choices in place of an unsupported spa. The local Experiences filter connects morning, quiet and arrival interests to service and room views. Two short journal entries use the existing location page. No external guide, local itinerary or CMS was added. Four credited gallery images use the same native viewer as the home page. `public/signature.css` includes responsive layouts and selection states without new runtime code.
- **H18–H21 / M05** · Offers and Reservations show the unissued demo card. There are no active offers, member discounts or saved guest details. The existing GET preview handles dates, party size, availability simulation and review. Contact uses the supplied city, guest guide and transfer preview. The sample has no real phone, address, map, reviews or cancellation policy. FAQ and the existing information pages describe those limits.
- **Node 24** · `node --test test/*.test.mjs` passed 174/174 in the local 57-file subset. Added five checks in `test/ivory-pages.test.mjs`. Updated `test/majesty-media-boards.test.mjs` to verify the visible board separately from modal copies, including the four original keys and four openers.
- **Chromium 143** · 280 layout checks across 16 inner views, the home and three longer-name fixtures at 1920×1080, 1440×900, 1280×800, 1024×768, 834×1112, 768×1024, 690×840, 430×932, 390×844, 360×800, 344×882, 320×640, 844×390 and 568×320. No measured horizontal overflow. Checked menu or desktop navigation, room comparison, modal controls and focus return, interest filters, FAQ, return paths, date errors and the booking review at 1440, 690, 390 and 320. Nine touch swipes passed across both rooms and Gallery at 690, 390 and 320. All 31 sampled local link targets returned success, including the stylesheet.
- **Limits** · Local emulation with cached editorial references. Native command support is needed for modal activation. No hosted preview, cross-engine, physical device, full CI or owner acceptance claim. No booking or request was submitted. No changes to access, business logic, backend, infrastructure or production.

| Chapter | Desktop | Mobile |
| --- | --- | --- |
| H09 | [The hotel](evidence/S07/about-1440.jpg) | [The hotel](evidence/S07/about-390.jpg) |
| H10 | [Rooms](evidence/S07/rooms-1440.jpg) | [Rooms](evidence/S07/rooms-390.jpg) |
| H11 | [Courtyard Room](evidence/S07/courtyard-1440.jpg) | [Courtyard Room](evidence/S07/courtyard-390.jpg) |
| H11 | [Signature Suite](evidence/S07/suite-1440.jpg) | [Signature Suite](evidence/S07/suite-390.jpg) |
| H12 | [Comparison](evidence/S07/compare-1440.jpg) | [Comparison](evidence/S07/compare-390.jpg) |
| H13 | [Dining](evidence/S07/dining-1440.jpg) | [Dining](evidence/S07/dining-390.jpg) |
| H14 | [Guest services](evidence/S07/care-1440.jpg) | [Guest services](evidence/S07/care-390.jpg) |
| H15 | [Experiences](evidence/S07/experiences-1440.jpg) | [Experiences](evidence/S07/experiences-390.jpg) |
| H16 | [Journal](evidence/S07/journal-1440.jpg) | [Journal](evidence/S07/journal-390.jpg) |
| H17 | [Gallery](evidence/S07/gallery-1440.jpg) | [Gallery](evidence/S07/gallery-390.jpg) |
| H18 | [Offers](evidence/S07/offers-1440.jpg) | [Offers](evidence/S07/offers-390.jpg) |
| H19 | [Reservations](evidence/S07/dates-1440.jpg) | [Reservations](evidence/S07/dates-390.jpg) |
| H20 | [Arrival](evidence/S07/contact-1440.jpg) | [Arrival](evidence/S07/contact-390.jpg) |
| H21 | [FAQ](evidence/S07/faq-1440.jpg) | [FAQ](evidence/S07/faq-390.jpg) |

[Room gallery](evidence/S07/room-open-390.jpg) · [Quiet time](evidence/S07/quiet-390.jpg) · [Fold room](evidence/S07/courtyard-690.jpg) · [Fold dates](evidence/S07/dates-690.jpg)

### S08 · My Stay and Room Care

[20 local captures](evidence/S08) from the revision carrying this entry, based on [S07](https://github.com/margaryanlabs/Atelvian/commit/01624df539eeae960257526dfa32cef3ef15272a). No hosted preview or owner acceptance claimed.

- **G01** · `src/guest-experience.mjs` and `public/signature.css` reuse the Ivory House arch, the credited suite photograph and native guest navigation at `/guest-demo?view=home`. The first action opens the housekeeping draft or the current replay. Privacy settings remain separate. The five destinations retain Concierge, Dining and the Hotel guide.
- **G02** · The sample timeline follows the replay. A blocked request has no completed stage. Fresh towels and maintenance never certify the room. The sample can be restarted, with no delivery to a hotel.
- **Private presentation** · A single import and the `renderStay` template in `src/unity-workspace.mjs` use `src/signature-care.mjs`. The view prioritizes active housekeeping, then another active request. The existing stage formatter supplies the confirmation state and any scheduled window. No inferred readiness, estimated arrival or rescheduling action. Care and privacy precede updates. Inbox, history, cancellation, preferences, concierge and enabled hotel services remain reachable. The private view supplies no verified hotel brand or photo, so it uses an inline courtyard illustration with the authorized room label. No new fetch, script or dependency.
- **Checks** · `node --test test/*.test.mjs` passed 221 tests across the 64 locally available files, including four additions in `test/signature-care.test.mjs`. A local comparison against S07 matched 57 form and script fragments byte for byte across seven synthetic private views, ignoring their presentation order. Keyboard entry, sample confirmation, all five steps with home and tracking round trips, privacy, fresh towels, required cancellation checkbox, slot selection, offline submission prevention and reconnect notice checked in Chromium. No live account, hotel request, installed PWA, physical device or remote delivery tested. Cached copies of the existing editorial image supplied the browser. A separate check blocked the photograph.
- **Viewports** · 15 states at 1920×1080, 1440×900, 1280×800, 1024×768, 834×1112, 768×1024, 690×840, 430×932, 390×844, 360×800, 344×882, 320×640, 844×390 and 568×320. No measured horizontal overflow in the monitored containers, missing fragment destinations or undersized visible primary actions and bottom navigation targets. Reduced motion for layout checks and normal motion for interaction checks.
- **Gates** · S09 covers the remaining guest surfaces and the membership study. M01–M06 remain partial. The private guest room card grants no membership. No handlers, business rules, permissions, storage, deployment or production settings changed.

| Surface | Evidence |
| --- | --- |
| My Stay | [Desktop](evidence/S08/home-1440.jpg) · [Mobile](evidence/S08/home-390.jpg) · [Photo unavailable](evidence/S08/fallback-390.jpg) |
| Request | [Selection](evidence/S08/select-390.jpg) · [Mobile](evidence/S08/progress-390.jpg) · [Fold](evidence/S08/progress-690.jpg) · [Landscape](evidence/S08/progress-568.jpg) |
| Status | [In progress](evidence/S08/track-390.jpg) · [Completed](evidence/S08/ready-390.jpg) · [Towels](evidence/S08/other-390.jpg) · [Privacy](evidence/S08/privacy-390.jpg) |
| Private fixtures | [Desktop](evidence/S08/private-1440.jpg) · [Compact](evidence/S08/private-320.jpg) · [Fold](evidence/S08/private-690.jpg) · [Empty](evidence/S08/empty-390.jpg) |
| Visit and connection | [Schedule](evidence/S08/schedule-390.jpg) · [Pending](evidence/S08/long-320.jpg) · [Privacy and active requests](evidence/S08/live-390.jpg) · [History](evidence/S08/history-390.jpg) · [Offline](evidence/S08/offline-390.jpg) |

### S09 · Guest services, requests and the art of returning

[31 local captures](evidence/S09) for the revision carrying this entry, based on [S08](https://github.com/margaryanlabs/Atelvian/commit/a13afb19b13d59d440b2c796514b03d2036d3bed). VERIFIED refers to the local UI scope. No hosted preview, owner acceptance or live benefit is implied.

- **G03–G04, G06** · `src/guest-experience.mjs` and `src/commerce-presentation.mjs` use the existing catalogue, sample prices, approved breakfast information and service actions. The guide opens breakfast review when available. Guests can review one selection, update quantity, go back and resume the room request. No invented local recommendations, reception contact, chat, extension or Wi-Fi details.
- **G05, G07** · Room requests distinguish empty, pending, active, paused and completed states. Feedback stays separate from privileges. Room history and hotel order history retain their own access boundaries. The `renderStay` view in `src/unity-workspace.mjs` links to existing order history only when services are enabled. `src/stay-services.mjs` adds a wrapper class and escaped receipt status attribute in guest markup. Quantities, approvals, prices, withdrawal rules, paging and forms remain unchanged. No live payment, changes to checkout, credentials, storage, backend or infrastructure.
- **M01–M04, SM11** · `src/signature-guest.mjs` and `public/signature.css` reuse the Ivory House card, SVG and existing booking date form. The public `/guest-demo?view=home` opens `view=farewell` or `view=card`. The manual journey continues through `view=privileges`, `view=return` and `view=collection`. Cedar Vale is a second fictional design with its own empty privileges. No actual guest data, active room controls, status, eligibility, wallet, saving, discounts or room access in the return views. The restart link opens a fresh sample. There is no authenticated post-stay source.
- **G08** · Local Chromium, 17 views at 1920×1080, 1440×900, 1280×800, 1024×768, 834×1112, 768×1024, 690×840, 430×932, 390×844, 360×800, 344×882, 320×640, 844×390 and 568×320. After adjusting card placement in landscape and the two-column Fold collection, 28 further checks at seven sizes. No measured overflow in monitored containers, broken fragment links, undersized monitored controls, missing loaded images or card ratio failures. Layout checks used reduced motion and cached editorial images. Keyboard entry and normal motion tested separately. No physical device, installed PWA or live account tested.
- **Verification** · `node --test test/*.test.mjs` passed all 226 tests in 65 locally available files including five in `test/signature-guest.test.mjs`. Exercised both cards, dates for three nights and three guests, calendar, invalid range, breakfast and transfer totals, resuming a towel request and sample rating. On synthetic orders, five forms and the PWA script matched S08 after normalizing generated request keys. Only the pending order exposed withdrawal and required confirmation. No private form was submitted.

| Scene | Desktop | Mobile | Fold |
| --- | --- | --- | --- |
| M03 · Farewell | [1440 px](evidence/S09/farewell-1440.jpg) | [390 px](evidence/S09/farewell-390.jpg) | [690 px](evidence/S09/farewell-690.jpg) |
| M01 · Guest card | [1440 px](evidence/S09/card-1440.jpg) | [390 px](evidence/S09/card-390.jpg) | [690 px](evidence/S09/card-690.jpg) |
| M02 · Member privileges | [1440 px](evidence/S09/privileges-1440.jpg) | [390 px](evidence/S09/privileges-390.jpg) | [690 px](evidence/S09/privileges-690.jpg) |
| M03 · Welcome back | [1440 px](evidence/S09/return-1440.jpg) | [390 px](evidence/S09/return-390.jpg) | [690 px](evidence/S09/return-690.jpg) |
| M04 · My hotel collection | [1440 px](evidence/S09/collection-1440.jpg) | [390 px](evidence/S09/collection-390.jpg) | [690 px](evidence/S09/collection-690.jpg) |

[Compact card](evidence/S09/card-320.jpg) · [Landscape](evidence/S09/card-568.jpg) · [Cedar Vale](evidence/S09/cedar-390.jpg)

| Surface | Additional evidence |
| --- | --- |
| G03–G04 | [Catalogue](evidence/S09/catalog-1440.jpg) · [Mobile](evidence/S09/catalog-390.jpg) · [Service review](evidence/S09/detail-1440.jpg) · [Concierge](evidence/S09/concierge-390.jpg) |
| G05 | [Empty](evidence/S09/empty-390.jpg) · [Paused](evidence/S09/paused-390.jpg) · [Complete](evidence/S09/done-390.jpg) · [Feedback](evidence/S09/rating-390.jpg) |
| G06–G07 | [Hotel guide](evidence/S09/guide-390.jpg) · [Quote](evidence/S09/quote-390.jpg) · [Private menu fixture](evidence/S09/orders-1440.jpg) · [Withdrawal](evidence/S09/history-390.jpg) · [Decisions](evidence/S09/declined-390.jpg) |

### S10 · Hotel Command and ARCHITECT

[29 local captures](evidence/S10) recorded for this revision on the [S09 base](https://github.com/margaryanlabs/Atelvian/commit/46f3b94ab8fe98a32b3af7ff77c06b055e6da521). Local verification covers the public reference views and synthetic, isolated private renderers. No hosted preview, account access, owner acceptance, merge or release.

- **W01** · `src/signature-workspace.mjs` supplies the keyboard-operated menu switch. `src/owner-command.mjs` and `src/factory-owner-view.mjs` retain separate scoped destinations. The owner sample uses a single nine-section navigation tree, collapsible on desktop and tucked behind Menu on smaller screens.
- **W02** · Today presents registered rooms, active stays, open work and privacy before review suggestions and amounts. The private owner view moves its existing room and service sections ahead of desk actions. Missing growth observations show “Not reported”. The public Owner sample uses quotation wording for Professional, aligned with S05. No plan or entitlement configuration changed. `public/factory-owner.css` styles the private view. The additions in `public/founder-inbox.css` target command and portfolio layouts only. No CRM forms, policies or handlers changed.
- **W03** · `src/architect-studio.mjs` and `public/signature.css` retain the existing brief, headings, 14 pages, comparisons and expanded canvas. Desktop, tablet, mobile and Fold are layout previews within the available space. Expand uses the page canvas without browser fullscreen permissions. `src/architect-view.mjs` and `public/architect.css` arrange the private picker, website, guide and review. Mobile settings open separately. The preview controls are outside the existing forms. No changes to saving, publishing, authentication or the public hotel renderer.
- **M05 / V03 / V07** · The Ivory House study reuses the S09 card and links to the public farewell. Other sample cards use the selected fictional identity. The private preview escapes the supplied project name and has no link into the public replay. No issued card, offer, discount, persistence or return KPI. Cross-product review remains with S13.
- **Checks** · 265 tests passed across 72 locally available files, including four new workspace tests. The S09 baseline failed the G21 Studio stylesheet fingerprint because the bundle includes Signature styles. After visual review of all twelve existing studio themes, only the Studio fingerprint in `test/architect-preview.test.mjs` was updated. The hotel website fingerprint stayed unchanged. A selector collision with Imperial was corrected and retested. No additional template rollout.
- **Chromium** · 19 states across 1920×1080, 1440×900, 1280×800, 1024×768, 834×1112, 768×1024, 690×840, 430×932, 390×844, 360×800, 344×882, 320×640, 844×390 and 568×320. No measured overflow or undersized monitored controls across these 266 checks. Tested navigation, service detail, draft heading, Fold comparison, expand and exit, settings, card and farewell at 1440, 690, 390 and 320 px. Separate theme checks used cached editorial references. Several non-Signature photos were unavailable locally, so those images were checked in their fallback state only. No live client property, physical device or production data used.

| View | Evidence |
| --- | --- |
| Today | [Desktop](evidence/S10/today-1440.jpg) · [Mobile](evidence/S10/today-390.jpg) · [Fold](evidence/S10/today-690.jpg) · [Menu](evidence/S10/todaymenu-390.jpg) |
| Operations and reservations | [Service work](evidence/S10/operations-390.jpg) · [Empty ledger](evidence/S10/reservations-390.jpg) |
| Private Owner fixture | [Desktop](evidence/S10/private-1440.jpg) · [Mobile](evidence/S10/private-390.jpg) |
| Founder fixtures | [Command](evidence/S10/founder-1440.jpg) · [Mobile](evidence/S10/founder-390.jpg) · [Portfolio](evidence/S10/portfolio-390.jpg) |
| Studio | [Desktop](evidence/S10/studio-1440.jpg) · [Mobile](evidence/S10/studio-390.jpg) · [Fold](evidence/S10/studio-690.jpg) · [Brief](evidence/S10/brief-390.jpg) |
| Canvas | [Compare](evidence/S10/compare-1440.jpg) · [Expanded tablet](evidence/S10/tablet-1440.jpg) · [Fold width](evidence/S10/fold-1440.jpg) · [Missing photo fallback](evidence/S10/imperial-1440.jpg) |
| Guest card | [Desktop](evidence/S10/card-1440.jpg) · [Mobile](evidence/S10/card-390.jpg) · [Fold](evidence/S10/card-690.jpg) · [Compact](evidence/S10/letter-320.jpg) · [Heritage Court](evidence/S10/other-390.jpg) |
| Private ARCHITECT fixture | [Picker](evidence/S10/editor-1440.jpg) · [Mobile](evidence/S10/editor-390.jpg) · [Settings](evidence/S10/settings-390.jpg) · [Card](evidence/S10/brand-1440.jpg) · [Mobile card](evidence/S10/brand-390.jpg) |

## S11 · Growth, hotel desk, staff and Review Center

Local Chromium, based on [S10](https://github.com/margaryanlabs/Atelvian/commit/9c92421a4a64c28beff341d50b1ebb2673b31064). The [26 captures](evidence/S11) belong to the commit introducing this entry. Private HTML used fictional inputs to the existing renderers and the corresponding stylesheets. No real property data, session, role switch, pairing code or form submission in the visual runs.

- **W04** · `src/growth-experience.mjs` and `src/magnum-growth-evidence.mjs` distinguish structural checks, a search illustration, AI simulation, the sample booking ledger and owner actions. The priority list now precedes the report. The shared mobile Preview / Insights labels retain the original inputs and IDs. `src/factory-growth-view.mjs` and `public/factory-growth.css` show existing scoped sample freshness on the private overview and AI view. An unverified import never counts as consumer visibility.
- **W05–06** · `src/staff-experience.mjs` separates arrival and departure dates and presents the current step once. `public/ux-refinement.css` scopes the public layout and desk styles to the existing screens. `public/factory-staff.css` aligns status counts, rooms, progress and permitted actions. Today, turnover, assignment, inspection, checkout and service restrictions use the existing state. No calendar or new work states added.
- **W07** · `src/review-center.mjs` and `public/review.css` group the session, authorized routes and optional demos. Guest illustrations are labeled as demos. The separate staging instructions, warnings, role gates and existing forms remain intact.
- **Tests** · 338 passed, 0 failed, 0 skipped across 82 locally available test files, including four new cases in `test/signature-operations.test.mjs`. A shared-render assertion caught different mobile labels on the two evidence surfaces. The component now supplies identical labels. No existing test modified.
- **Browser** · 25 states at 1920×1080, 1440×900, 1280×800, 1024×768, 834×1112, 768×1024, 690×840, 430×932, 390×844, 360×800, 344×882, 320×640, 844×390 and 568×320. The 350 reduced-motion checks covered document and panel overflow, monitored controls below 44×44 CSS px, image failures and browser errors. All clear after fixes.
- **Interaction** · At 1440, 690, 390 and 320 px with normal motion and at 690 and 390 with reduced motion, exercised the GEO research form (ChatGPT, direct booking, Georgian), keyboard and pointer evidence modes where visible, priority disclosure, two sample task lifecycles, privacy blocking, new request disclosure, unselected assignment and decision fields, and demo disclosure. No live provider request, physical device, authenticated staging session or public preview verified.

| Surface | Captures |
| --- | --- |
| Growth | [Overview](evidence/S11/overview-1440.jpg) · [Fold](evidence/S11/overview-690.jpg) · [Direct](evidence/S11/direct-390.jpg) · [Priorities](evidence/S11/report-1440.jpg) |
| SEO | [Side by side](evidence/S11/seo-1440.jpg) · [Insights](evidence/S11/aurora-insights-390.jpg) |
| GEO | [Desktop](evidence/S11/geo-1440.jpg) · [Mobile](evidence/S11/geo-390.jpg) · [Fold](evidence/S11/horizon-insights-690.jpg) |
| Private evidence fixtures | [Absent](evidence/S11/phorizon-390.jpg) · [Recent](evidence/S11/imported-390.jpg) · [Historical](evidence/S11/stale-390.jpg) |
| Reception | [Sample dates](evidence/S11/reception-390.jpg) · [Rooms](evidence/S11/rooms-690.jpg) · [Arrival](evidence/S11/arrival-390.jpg) · [Departure](evidence/S11/departure-390.jpg) · [New request](evidence/S11/request-390.jpg) · [Decision](evidence/S11/decision-390.jpg) |
| Service | [Dispatch](evidence/S11/dispatch-1440.jpg) · [Worker](evidence/S11/worker-390.jpg) · [Privacy](evidence/S11/blocked-390.jpg) · [Completed](evidence/S11/maintenance-done-390.jpg) · [Dining](evidence/S11/dining-390.jpg) |
| Review Center | [Entry](evidence/S11/login-320.jpg) · [Housekeeping](evidence/S11/review-1440.jpg) · [Demos](evidence/S11/demos-390.jpg) |

## S12 · Single Signature direction and motion

The 24 December owner amendment supersedes the earlier S15 hold. Signature / Ivory House is the only active template. Other concepts remain accessible. See the [updated directive](ATELVIAN_SIGNATURE_DESIGN_MASTER_PROMPT.md) and the [15 captures](evidence/S12).

- **SM01 / SM02** · Five native choices in `src/grand-arrival.mjs` follow the arch from drawing to courtyard, website, guest space, card and connected hotel. Each shot has a working destination. The original product stage and comparison remain. [House](evidence/S12/dawn0-1440.jpg) · [Website](evidence/S12/dawn1-690.jpg) · [Guest](evidence/S12/dawn2-390.jpg) · [Card](evidence/S12/dawn3-1440.jpg) · [Ecosystem](evidence/S12/dawn4-390.jpg)
- **SM03 / SM04** · Cabinet lighting responds to focus and selection in `src/living-hotel.mjs`. Seven stroke drawings in `src/demand-intelligence.mjs` share the original playback clock. The lake gets a position marker in local discovery. [Hotel](evidence/S12/living-690.jpg) · [Local](evidence/S12/geo-1440.jpg) · [Search](evidence/S12/search-390.jpg)
- **SM05 / SM07** · A recessed seal and double border frame the request in `src/welcome-experience.mjs`. The room composition in `src/ivory-pages.mjs` uses three crops of the same image. The original gallery remains. [Invitation](evidence/S12/invite-390.jpg) · [Room](evidence/S12/room-1440.jpg) · [Detail](evidence/S12/detail-390.jpg)
- **SM11 / M01–M04** · `src/signature-guest.mjs` and `public/ux-refinement.css` coordinate the falling envelope, lifted card and moving reflection with the existing journey. [Farewell](evidence/S12/farewell-390.jpg) · [Letter](evidence/S12/letter-390.jpg) · [Card](evidence/S12/card-690.jpg) · [Return](evidence/S12/return-390.jpg)
- **Checks** · 340 local tests including two in `test/signature-motion.test.mjs`. 17 states across the 14 S11 sizes with reduced motion and three normal-motion sizes (1440×900, 690×840, 390×844). No overflow or small monitored targets in 289 samples. The same room gallery opened and closed at all widths. Timed playback, pause, resume, replay and seven distinct frames verified. Neither a real stay nor commercial measurement was involved. Day and night source pair, owner decision and integration remain outside these checks.

## S13 · Interactive acceptance copy

**Source** [c6aedf26a850d9bc0008c28a72e76f9dbde5c090](https://github.com/margaryanlabs/Atelvian/commit/c6aedf26a850d9bc0008c28a72e76f9dbde5c090) on Draft PR #131. This S13 commit adds evidence and status only. The local file `ATELVIAN-Signature-S13.html` was delivered privately for owner review. SHA-256 `e06a5f9eed97ac54513f00cffd563108c67174037449afd7d973dc846521c75f`. No hosted URL or deployment.

Open the downloaded HTML in a current Chromium browser. Select a product or scene in the top bar. Auto uses the available viewport. The Fold presets use 344×882 and 690×840 CSS pixels. A fixed-size preset scales down to fit a smaller window. Use the expand control to hide the bar. The question mark explains the limits.

| Product | Interaction checked | Evidence |
| --- | --- | --- |
| Flagship | Switch a chapter, select the local scene, play, pause and replay Discovery | [Arrival](evidence/S13/flagship.jpg) · [Awakening](evidence/S13/awakening.jpg) · [Discovery](evidence/S13/local.jpg) |
| Ivory House | Open mobile navigation, change the crop, open and exit the modal. Nine additional swipes in the original gallery and two room pages at 320, 390 and 690 px | [Home](evidence/S13/hotel.jpg) · [Navigation](evidence/S13/navigation.jpg) · [Room](evidence/S13/room.jpg) |
| Guest | Farewell, envelope, empty privileges, return date entry and sample results for two guests, 10–13 February 2027 | [Opening](evidence/S13/card.jpg) · [Sample stay](evidence/S13/reserve.jpg) |
| Growth and workspaces | Russian query fixture, ChatGPT selection, Insights tab, Studio card to farewell, Owner rooms, reception filters, service completion, active maintenance queue, worker history and Founder portfolio | [Growth](evidence/S13/growth.jpg) · [Earlier workspace baseline](evidence/S11) |

**Local verification.** 340 tests passed in 83 local files on the source revision. 48 menu entries × 3 widths (390, 690, 1440) plus 10 primary entries × 11 widths (320, 344, 360, 430, 568, 768, 834, 844, 1024, 1280, 1920). All 254 checks loaded styles and matched the selected width. No measured document overflow, failed visible image loads or HTTP requests. Chromium touch emulation only. The five Guest views have desktop, mobile and Fold captures in S09. Compare the earlier [card](evidence/S09/card-390.jpg) to the [S13 opening](evidence/S13/card.jpg) and [S12 settled state](evidence/S12/card-690.jpg).

**Scope.** The copy uses rendered HTML, local photos, the existing fictional date selector and synthetic private views. No real account, guest data, credentials, pairing, POST, live API, payment, rate entitlement, write or publishing access. The menu links to selected states. Arbitrary edits, external links and unsupported routes are outside this offline sample. Some non-Signature references and supporting photography use their placeholders. All Ivory House master pages have their supplied reference photos. SM08 stays on hold pending a verified day and night pair. No physical Galaxy Fold, other browser engines, installed PWA, authenticated client presentation, live Web Vitals or formal accessibility certification. The GitHub push and pull request checks for S12 returned `startup_failure`.

S14 requires the owner's decision. S15 was cancelled. S16 and production remain on hold.

## S12–S13 · 24 December 2026 · V1.4 cinematic refinement

Draft #131 from `86311ca0b22b8764d757d4f78cc51774a0dd7588`. The owner’s five new films supersede the earlier media count in §12.7. Earlier evidence remains historical. This pass is **implemented in part, under review**. No changes to the server, security policy, CRM, database, billing, production or SOMI. S14 requires owner review. S15 cancelled. S16 on hold.

| Reference | Changes and verification boundary |
| --- | --- |
| F01–F05, SM01–04 | Same opening hero. Linen at Philosophy, entrance in Awakening and a colonnade in Collection. The 12 concept links, expanded studio, ARCHITECT and Living Hotel still use the existing routes. Two layouts share the same six sets of hotel content. Radio selection works without scripting. The review adds a range control. The comparison uses the two public presentation views, not independent booking sites. |
| F06–F10, M01–M04, SM11 | Arrival, reception, room and terrace film beside the guest controls. Light on the card, owner perspective, six manually selected stages in the connected stay with the sample date form and operational projections. The chapters do not exchange guest data. Growth, the seven-frame Discovery simulation, 24 architecture entries and four property segments use existing sample destinations. |
| F11–F12 | Quote-only economics with before, after and twelve-month gross comparisons. Five partnership chapters, scope, trust, privacy FAQ and Standard. The final landscape leads to the existing private presentation route. Submission stays disabled in review. No approved price or zero-commission claim inferred. |
| Ivory House, SM07–08 | New path from matching room categories to sample dates, editorial image proportions and gallery stills. A low-light still is an illustration. No verified day/night pair or matched six-shot property survey. SM08 remains on hold. |
| V12 | Existing CSS bundle and native controls plus a static-review enhancement in `public/signature/runtime.js`. Five silent H.264 clips, 960×540 except 1280×720 finale, WebP posters, intersection-based start/stop, explicit playback controls, reduced motion and low-data guards. No new dependency. |

**Validation.** Local Node test snapshot, 343 passed, 0 failed. All 20 original Flagship IDs are present, local fragment targets resolve and there are no duplicate IDs. Checked in Chromium using the review viewer at 344×882, 690×840, 390×844, 834×1112, 844×390, 1440×900 and 1920×1080. No horizontal document overflow in the sampled Flagship states. Exercised six journey choices on the narrow preset, opened the suite gallery, checked film placement and corrected an aperture sizing conflict. These are viewport presets, not hardware results. The screenshots and metrics for earlier cycles do not certify this revision.

**Review build.** Run `node scripts/signature-review.mjs /path/to/export13.json /empty/private/output revision` with the trusted private S13 synthetic export and local editorial references. The export is intentionally not committed. The same renderers produce the updated public pages. The static viewer retains its original isolated fixture navigation and omits real sign-in, submissions, external assets, QR downloads and unsampled states. Some secondary concepts reuse reference images. No tracking or provider connections.

**Limits.** The Node preview allows only stylesheet and image presentation on these routes. It has no MP4 or script delivery path. It retains native tabs, posters from the editorial collection, forms and CSS motion. Local film files, pointer lighting, slider drag and fullscreen require the static review build. Server policy and asset delivery are separate integration work. The five distinct uploads were available. No additional set of three independently identifiable approved video files was present in the reviewed material. No global language rollout, new third-party brand assets, physical Fold tests, field p75 measurements or WCAG certification. The directory shows concepts, not 24 active integrations.

## Flagship V1.4 review evidence

24 декабря 2026 · Draft [#131](https://github.com/margaryanlabs/Atelvian/pull/131) · код `83c7b8d5f76099a857fc3d7f27165883e4314fd8`, исходная точка `29a85a3807595518ca05b1fd8e596eefed3c4904`. Основная реализация `029c814dd91fdb6595414f3b1123283339e9a0e8`. Действующий [мастер-план](https://github.com/margaryanlabs/Atelvian/blob/86311ca0b22b8764d757d4f78cc51774a0dd7588/docs/design/ATELVIAN_SIGNATURE_DESIGN_MASTER_PROMPT.md) сохранён. Дополнение владельца разрешает только локальную политику и обслуживание ресурсов Flagship. В этом срезе оценивается коммерческое представление продуктов на `/`. S01–S13 сохраняют предыдущие свидетельства.

**VERIFIED** означает проверку названного поведения в указанном окружении. **IMPLEMENTED** означает наличие в коде без полного прогона всех вариантов. **PARTIAL** указывает конкретную границу покрытия. **GAP** означает отсутствие подтверждения или необходимого материала. **HOLD** требует отдельного решения владельца. В таблице модули .mjs без пути находятся в `src/`. Общие стили и поведение находятся в `public/signature/flagship.css` и `public/signature/runtime.js`.

| Требование | Статус | Реализация и свидетельство |
| --- | --- | --- |
| 11.1 · F01–F12, порядок | IMPLEMENTED | `commercial-experience.mjs`, композиция `renderCommercialFlagship` сохраняет прежние идентификаторы. Краткие сцены объединены с основными разделами. Существующие расширенные демонстрации доступны через раскрываемые блоки. |
| 11.1.1 · Hero | VERIFIED | `grand-arrival.mjs`, сравнение результата рендера от l01 до Philosophy с исходным коммитом, 5 500 символов совпадают. На Hero отсутствуют агенты. |
| 11.1.2 · Philosophy | VERIFIED | `grand-arrival.mjs`, `flagship-presentations.mjs`, #philosophy. 12 с света сквозь лён, HTML-заголовок, образец телефона со ссылками на сервис и привилегии. Двери сохранены для следующей сцены. |
| 11.1.3 · Digital Awakening и One Identity | VERIFIED | `grand-arrival.mjs`. Проверены пять состояний awakening, от входа в дом через сайт, телефон и карту к экосистеме. Сохранён путь ARCHITECT. |
| 11.1.4 · Commercial Independence | VERIFIED | `flagship-presentations.mjs`, #economics. Собственная комиссия 0% для прямых бронирований. OTA $10 000 × 15% × 20% даёт $300 в месяц, $3 600 в год. Проверены пересчёт и отклонение отрицательного ввода. Стоимость внедрения, подписки и расходы третьих сторон отделены. Расширенная модель #l16 сохранена. |
| 11.1.5 · Before & After | VERIFIED | `signature-scenes.mjs`, #l02. Шесть сравнений, нативный диапазон, проверены 0, 45 и 100. Данные вымышленного дома. Ограничение фотосерии в 12.6. |
| 11.1.6 · Living Collection | VERIFIED | `signature-scenes.mjs`, #l05. Проверены выбор всех 12 направлений, обновление фотографии, палитры и соответствующей ссылки. Сохранена прокрутка и пауза. |
| 11.1.7 · Adaptive Design Studio | IMPLEMENTED | `commercial-experience.mjs`, #l04. По отдельности проверены три темы, шесть страниц и шесть форматов. Сохранены расширенный просмотр и ссылка на существующий 14-страничный объект. Полное декартово произведение и внутренние страницы отеля в эту проверку не входили. |
| 11.1.8 · ARCHITECT, Living Hotel | IMPLEMENTED | `commercial-experience.mjs`, #l03, #l10, /experience?studio=architect, /experience#living-hotel. Сохранены студия, физические носители и существующие hotspots. Без нового процесса персонализации. |
| 11.1.9 · Discovery | PARTIAL | `demand-intelligence.mjs`, #l15. Light of Discovery, Google Search, AI Overview, ChatGPT, Perplexity, Maps, переходы к сайту и запросу. Проверены семь экранов и раскрытие деталей. Действует режим симуляции Villa Aurelia, собственная графика. Права на оригинальные логотипы поставщиков не подтверждены. |
| 11.1.10 · Reserve | IMPLEMENTED | `flagship-presentations.mjs`, #fp-offers, `reserve-experience.mjs`. Три предложения из reserveCatalog, выбор дат через /booking-demo, услуги #l14, подтверждение отелем. Пакеты обсуждаются по запросу. Нет обещания свободных мест, списания или мгновенной брони. |
| 11.1.11 · Guest Intelligence, M01–M04 | VERIFIED | `renaissance-guest.mjs`, #fp-experience. Девять режимов телефона от My Stay до Departure, включая самостоятельные Guest Care, Concierge, Housekeeping, карточку и привилегии. Проверены переключения и возврат на карту. Пять групп возможностей отделены от roadmap. |
| 11.1.11 · Private Invitation, Membership, Art of Returning | VERIFIED | `flagship-presentations.mjs`, `signature-return.mjs`, .fp-pass и #membership-card. Раскрытие конверта, перспектива и переход карты в телефон, доступная статичная версия при reduced motion. Для возврата предусмотрено отдельное согласие, без выдачи реального доступа. |
| 11.1.11 · QR и Connected Hospitality | VERIFIED | `flagship-presentations.mjs`, .fp-qr и #fp-care. Эталон локального QR совпал. Четыре состояния Guest → Staff → Delivered → Owner с повтором на примере уборки. Прямого доступа в проживание по публичному коду нет. |
| 11.1.12 · Hotel Command | VERIFIED | `renaissance-command.mjs`, #l12. Для каждой из 11 вкладок проверен один видимый экран. Есть разворачивание при наличии Fullscreen API. Данные демонстрационные, без действий в Owner. |
| 11.1.13 · Retention | IMPLEMENTED | `flagship-presentations.mjs`, #retention. Согласие открывает приглашение, остаются доступными привилегии и путь повторного запроса. Согласие и сообщения не сохраняются. |
| 11.1.14 · Growth | VERIFIED | `flagship-presentations.mjs`, #growth, #fp-opportunity. Проверены пять переключаемых разборов спроса, конверсии, предложения, репутации и действий. Переходы к отчётам, коммерции и сервису. Автоматизация Pulse и Recovery помечена как roadmap. |
| 11.1.15 · GENESIS | VERIFIED | `signature-scenes.mjs`, #intelligence. Центральное название, семь групп и 24 раскрытия назначения. AURORA, HORIZON, RESERVE ведут к примерам, 21 помечен как концепция без подтверждённого live-движка. Пауза и reduced motion. |
| 11.1.16 · Complete Ecosystem | IMPLEMENTED | `renaissance-finale.mjs`, .sc-scope. Состав сайта, домен, доступ, SEO/GEO, программы для гостей и управление зависят от согласованного предложения. |
| 11.1.17 · Partnership и Pricing | IMPLEMENTED | `renaissance-finale.mjs`, `commercial-experience.mjs`, #l19, /pricing. Четыре предложения, сравнение, внедрение, подписка и опции. Денежные условия по запросу. Для превью собраны 16 пар сравнения. Тарифы и billing не менялись. |
| 11.1.18 · Финальный CTA | VERIFIED | `renaissance-finale.mjs`, #invitation. Повтор пейзажа horizon с типографикой, ссылка на /request-demo. Проверены воспроизведение и адрес формы. Реальное обращение не отправлялось. |
| 11.1.19 · Footer | VERIFIED | `commercial-experience.mjs`, существующая оболочка. `test/majesty-acceptance.test.mjs` проверяет опубликованные ссылки и локальные HTTP-маршруты. |
| 11.2 · Six Advantages и единый путь | IMPLEMENTED | `signature-scenes.mjs`, .sc-advantages. Шесть ссылок на существующие разделы. Девять смысловых этапов включены в шесть глав #relationship. Нет заявлений о реальном обмене данными. |
| 11.3 · Бюджет и приёмка | PARTIAL | Токены сохранены. Нет новых библиотек, 3D, генерации материалов или новых видеороликов. S14 остаётся открытым. |
| 12.1 · Connected Journey | VERIFIED | `signature-scenes.mjs`, #relationship. Проверены все шесть ручных глав с Alex, от поиска до возвращения, включая существующую форму дат, приглашение, статус запроса и проекцию для команды. |
| 12.2 · Many Faces | VERIFIED | `signature-scenes.mjs`, .sc-faces. Четыре варианта фотографии и аргумента. Включены небольшие независимые отели на 5–80 номеров. Пригодность для резиденций зависит от модели обслуживания. |
| 12.3 · Partnership | IMPLEMENTED | `renaissance-finale.mjs`. Пять этапов Introduction → Vision → Creation → Arrival → Partnership, до предложений. Новых обязательств и автоматизации нет. |
| 12.4 · Trust и FAQ | VERIFIED | `renaissance-finale.mjs`, .sc-trust, .av-questions. Три принципа, раскрытия вопросов, ссылки на приватность и сравнение. Условия передачи данных и поддержки требуют письменного согласования. |
| 12.5 · Standard, V12 | PARTIAL | `commercial-experience.mjs`, `renaissance-finale.mjs`. HTML, WebPage microdata, навигация, тесты размеров и reduced motion. Нет полевых p75 LCP/CLS/INP, полной проверки локалей, сертификации WCAG AA или гарантии индексации. |
| 12.6 · Материалы сравнения | PARTIAL | `signature-scenes.mjs`, `public/signature/*.webp`. На обеих сторонах одинаковые кадры threshold, suite, stay, terrace, linen и blue-hour. Не подтверждена единая съёмка одного объекта. Для деталей использован текстиль, вечер иллюстративен. Внутренний шаблон исключён из изменений. |
| 12.7 · Видео | VERIFIED | `public/signature/`, `grand-arrival.mjs`, `demand-intelligence.mjs`, `renaissance-guest.mjs`, `renaissance-finale.mjs`. Предоставленные 3388 → linen (12 с), 3370 → threshold (10 с), 3389 → loggia (12 с), 3371 → horizon (10 с, Discovery и финал), 3372 → stay (9,08 с). Шесть мест воспроизведения с постерами, паузой, повтором и без звука. Отдельного шестого файла нет. |
| 12.8 · Ограничения | HOLD | Сохранён действующий план и предыдущий регистр. Только Draft #131 и существующее закрытое превью. S14 решает владелец. S15 CANCELLED. S16, merge и production HOLD. |

### Living Intelligence Motion System

| Сцена | Статус | Проверяемое действие |
| --- | --- | --- |
| Adaptive Studio · #l04 | VERIFIED | GENESIS выделяет марку и поднимает заголовок. RESERVE раскрывает фотографию и переводит внимание на прямой запрос. |
| Discovery · #l15 | VERIFIED | AURORA проходит от запроса к названию отеля. HORIZON выделяет факты и раскрытие сведений. |
| Reserve · #fp-offers | VERIFIED | YIELD связывает категорию с ценой. RESERVE переводит взгляд с комнаты на выбор дат. |
| Private Invitation · .fp-pass | VERIFIED | MEMORY выделяет персональное обращение. LOYALTY ведёт по монограмме к имени на конверте. Открывает его только сам посетитель. |
| Hotel Command · #l12 | VERIFIED | GENESIS собирает шапку и сводку. PULSE последовательно выделяет операционные показатели. |
| Доступность и экономия | VERIFIED | `public/signature/runtime.js` и `public/signature/flagship.css`. IntersectionObserver, SVG-контуры, кривые траектории через Web Animations, последовательный подъём текста и блоков, световая шторка на фото. Слой inert и aria-hidden, без захвата событий. Выход из кадра, фокус, касание, изменение размера или скрытие вкладки снимают эффект. Есть переключатель Agent motion. При reduced motion, экономии трафика или малой памяти декор не запускается. Реальные значения и состояние формы агенты не меняют. |
| Точность относительно видеореференса | GAP | Выполнена оригинальная хореография по описанию. Отдельного прикреплённого ролика Conduit в этом сообщении не было, покадровое совпадение не проверено. |

### Проверки и ограничения

- **VERIFIED · V12, CSP.** На исходном HEAD ответ приложения сохранял `default-src 'none'` без `script-src` и `media-src`. В нём также отсутствовали подключение модуля и выдача нужных ресурсов. У разрешённого GET / теперь единственный внешний модуль с SHA-384 в CSP и integrity. Медиа только с того же origin, script-src-attr и worker-src запрещены. Остальная политика и другие документы сохраняют прежние ограничения. `src/server.mjs`, `src/flagship-assets.mjs`, `test/flagship-runtime.test.mjs` проверяют allowlist, GET/HEAD, MIME, nosniff, 206/416, фактические байты JS, ограничения прочих маршрутов и отсутствие встроенных скриптов. Ни eval, ни разрешение всех скриптов origin не вводились.
- **VERIFIED · Chromium.** `scripts/verify-flagship-motion.cjs` на локальном createServer с внешним Playwright. Пять пар при входе и выходе на 1440×900, 834×1112, 390×844, 344×882, 690×840, 844×390. Для кликов воспроизведения и паузы на всех шести сценах проверены 344×882, 1440×900 и 844×390. Проверены отключение движения, клавиши управления телефоном, конверт и видео. На контрольном прогоне ошибок страницы и консоли приложения нет. Дополнительная локальная матрица из 196 утверждений на размер включала также 1920×1080 и 320×720. Горизонтального переполнения документа не обнаружено. Есть локальная прокрутка в интерфейсах. Fold проверен эмуляцией размеров, физический аппарат не использовался.
- **PARTIAL · Performance.** В локальном Chromium с подстановкой сохранённых изображений стартовая выборка LCP около 1–2 секунд и CLS 0. Это единичные лабораторные замеры без реальной мобильной сети. Видео не подгружаются все при старте. Системный reduced motion оставляет постеры до явного запуска. Полная проверка каждой ссылки касанием и реальных отправок форм не заявляется.
- **PARTIAL · Regression.** 343 теста относятся к ограниченной локальной выборке из 84 файлов. Для исторического числа 882 не установлена воспроизводимая пара SHA и команды. Полная выборка исходного HEAD из 204 файлов дала 943/953, 10 ошибок. Обновлены устаревшие проверки Flagship, в том числе старых имён контролов, тарифов, числа историй и запрета любых скриптов. Добавлены пять тестов, оставлены строгие ограничения вне главной страницы. `npm run verify:release` проверил синтаксис 524 модулей, 77 SQL-исходников без исполнения и локальный эталон QR. Повтор `node --test --test-timeout=30000` дал 954/958, 4 ошибки, пропусков нет. Проверка маршрутов сообщила 286 уникальных href, 235 локальных HTTP-адресов.
- **HOLD · Четыре прежних сбоя.** `test/design.test.mjs` (формулировка политики Ivory House), `test/imperial-command.test.mjs` (быстрая навигация Owner), `test/imperial-commerce.test.mjs` (отдельный выбор услуги гостем) и `test/ux-renaissance-r05.test.mjs` (ссылка на полотенца в Guest). Все четыре воспроизведены на 29a85a3 до правок. Эти продукты и тесты не менялись. Общий release gate остаётся красным.
- **GAP · GitHub Actions.** [Запуск 802](https://github.com/margaryanlabs/Atelvian/actions/runs/51571412514) и [запуск 806](https://github.com/margaryanlabs/Atelvian/actions/runs/51622842405) показывают startup_failure до создания первого задания. У 806 время создания и завершения совпало, 0 jobs. Workflow предусматривает Node 22, локальный запуск выполнялся в Node 24.24.0. API аннотаций недоступен через текущее подключение, браузер вернул 404. Конкретная причина отказа GitHub не установлена. Изменений инфраструктуры нет.
- **VERIFIED · Защищённое превью.** [Flagship, закрытая версия 3](https://atelvian-signature-s13-preview.margaryan-te-3673.chatgpt.site). `scripts/signature-review.html` и `scripts/signature-review.mjs` собирают ту же главную страницу, стили, модуль и медиа. Меню ☰ открывает панель проверки. 761 состояние, включая сохранённые синтетические примеры. Права доступа проверены, один пользователь, без групп и внешних посетителей. Просмотр использует локальные копии фотографий и изолированную навигацию. Реальная авторизация, POST и передача данных недоступны. Статус публикации закрытого превью succeeded. Полная идентичность всех состояний с основным приложением на физическом устройстве не проверена.
