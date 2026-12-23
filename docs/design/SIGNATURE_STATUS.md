# ATELVIAN Signature V1.2 · 23 December 2026 · Draft #131

Branch `design/signature-visual-system-20261223` · baseline `c1dcbc5d0bfb289975eea030de04c2f6ef8882fd`. Evidence is tied to the commit introducing each entry. No owner acceptance, merge, integration or production deployment. No business, access, billing, data or server policy changes.

| Cycle | Status | Evidence or gate |
| --- | --- | --- |
| S01 | IMPLEMENTED | [Signature foundation](https://github.com/margaryanlabs/Atelvian/commit/cf3dde52f2ba5e127af1d37eed5acbf390ddba09), browser sample below |
| S02 | VERIFIED | F01–F02 in local Chromium, see evidence below |
| S03, S04, S05 | PLANNED | Flagship |
| S06, S07 | PLANNED | Ivory House |
| S08, S09 | PLANNED | Guest Intelligence |
| S10, S11 | PLANNED | Workspaces |
| S12, S13 | PLANNED | Motion and acceptance matrix |
| S14 | PLANNED | Owner only |
| S15 | HOLD | Requires Signature acceptance |
| S16 | HOLD | Separate integration decision |

| ID | Cycles | Status | Verification or gap |
| --- | --- | --- | --- |
| M01, M02, M03, M04 | S05–S09 | PLANNED | Card, benefits, return and collection. No live eligibility or identity assumed |
| M05, M06 | S05–S10, S13 | PLANNED | Placement and acceptance evidence pending |
| V01 | S01 | IMPLEMENTED | Corporate mark, existing wordmark, icon system, SVG and PWA PNG artwork. Social crawler and installed PWA untested |
| V02 | S01, S12 | PARTIAL | CSS primitives and reduced motion, final motion QA pending |
| V03 | S05–S10 | PLANNED | Membership |
| V04 | S04 | PLANNED | Preserve the seven-frame Villa Aurelia journey |
| V05 | S05 | PLANNED | Proposed figures are unapproved |
| V06 | S02–S05 | PARTIAL | Flagship navigation, Plans and Contact links verified. Further sections pending |
| V07 | S06, S10 | PLANNED | Presentation boundaries |
| V08 | S03 | PLANNED | Comparison |
| V09 | S01, S06–S07 | PARTIAL | Responsive crop and image ratios. Hotel photography pending |
| V10 | S12 | PLANNED | Device checks |
| V11 | S05, S08–S09 | PLANNED | Guest journey |
| V12 | S13–S14 | PLANNED | Acceptance evidence |
| SM01 | S02–S03 | PARTIAL | Architectural lines and photo transition verified. Connection to interactive product in S03 |
| SM02 | S03, S15 | PLANNED | Signature first, 11 identities on hold |
| SM03 | S05 | HOLD | P1 |
| SM04, SM05 | S04–S05 | PLANNED | Discovery and invitation |
| SM06 | S06 | PLANNED | Ivory House |
| SM07, SM09 | S07 | PLANNED | Room and journal |
| SM08, SM10 | S07 | HOLD | P1 |
| SM11 | S05, S09 | PLANNED | Art of Returning |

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
