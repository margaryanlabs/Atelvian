# ATELVIAN Signature V1.2 · 23 December 2026 · Draft #131

Branch `design/signature-visual-system-20261223` · baseline `c1dcbc5d0bfb289975eea030de04c2f6ef8882fd`. Evidence is tied to the commit introducing each entry. No owner acceptance, merge, integration or production deployment. No business, access, billing, data or server policy changes.

| Cycle | Status | Evidence or gate |
| --- | --- | --- |
| S01 | IMPLEMENTED | Signature foundation, browser sample below |
| S02, S03, S04, S05 | PLANNED | Flagship |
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
| V06 | S02–S05 | PLANNED | Commercial navigation |
| V07 | S06, S10 | PLANNED | Presentation boundaries |
| V08 | S03 | PLANNED | Comparison |
| V09 | S01, S06–S07 | PARTIAL | Responsive crop and image ratios. Hotel photography pending |
| V10 | S12 | PLANNED | Device checks |
| V11 | S05, S08–S09 | PLANNED | Guest journey |
| V12 | S13–S14 | PLANNED | Acceptance evidence |
| SM01 | S02–S03 | PLANNED | Digital Awakening |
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
