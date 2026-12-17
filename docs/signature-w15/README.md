# W15 · Final Signature Polish

Review candidate for the private collection. The baseline is W14 at `1df439bd4f5d06a87c6538587d8675b44e4715a7`. No production deployment, new provider, paid service, real guest action or invitation was issued to a client.

## Visual review

[Compare W14 and W15](compare.jpg) with W14 on the left and W15 on the right. The four pairs cover Atelier, Discovery, Ecosystem and Proposal.

| Chromium contact sheet | Language |
| --- | --- |
| [Desktop 1440 × 900](1440x900.jpg) | English |
| [Landscape tablet 1024 × 768](1024x768.jpg) | English |
| [Fold inner 720 × 900](720x900.jpg) | Russian |
| [Phone 390 × 844](390x844.jpg) | English |
| [Fold cover 344 × 800](344x800.jpg) | Russian |

[Discovery in seven frames](discovery.jpg) shows the expanded autoplay sequence in Russian. [Design Atelier](atelier.jpg) shows all twelve fictional identities. Open a concept and use the preview action to apply its visual direction to the current property.

The accompanying offline archive contains 450 W14 and 450 W15 screenshots. Each set covers all 15 chapter entrances in English and Russian at 15 viewport sizes. The same chapter anchor was brought into view with reduced motion. These images capture the first screen of each chapter, including the actual navigation. They do not show all content below the fold. The 43 additional captures cover seven Discovery frames and each concept at three widths.

## Implementation

| Commit | Scope |
| --- | --- |
| fd52789 | Responsive spacing, fixed header clearance, touch navigation, editorial motion |
| 831b1a2 | Discovery provider treatments, query animation and one dialog across seven frames |
| 444441b | Original images, concept palettes and a separate digest registry for reviewed artwork |
| e3fd254 | Interactive orbit, shared journey, service handoffs, charts and chapter states |
| f6f2c25 | Professional at USD 499 setup and USD 49 per month, separate currencies and manual rate |
| a7947c0 | Fold shortcuts, channel retention, resize scheduling and browser matrix |
| 94decfb | Hotel contacts, optional external booking, private guest QR scope, three private fixtures |

The final visual pass caught an animation frozen at partial opacity inside the modal. Background motion still pauses while the active dialog can finish its transitions. Chapter navigation styles no longer rearrange the Discovery toolbar.

## Evidence

| Check | Observed |
| --- | --- |
| Native release preflight | 182 modules, 32 SQL source files, local QR reference and 296 tests passed |
| Final npm test | 296 passed with no skips |
| npm run verify:signature | 451 public and 127 private HTTP assertions passed |
| Browser interactions | 71 grouped Chromium checks at five sizes including a 344 → 720 → 344 resize, full-screen return and manual exchange rate |
| [Three-engine matrix](matrix.log) | Chromium 156, WebKit 27.2, Firefox 162. Both languages at 344 × 800, 720 × 900, 390 × 844, 768 × 1024, 1280 × 800 and 1440 × 900. 36 passes across 540 chapter entrances. No reported page errors, HTTP failures, wrong active chapters or document overflow |
| Motion enabled | Additional checks of orbit selection, expanded seven-step navigation and final opacity at 344, 720 and 1440 in each engine. Autoplay, reset, replay, skip, browser Back and focus restoration checked in Chromium |
| Concept pages | All 12 hero images decoded. Page widths and style application URLs verified at 344, 720 and 1440 in Russian |
| Automated accessibility sample | axe-core on the initial English presentation at widths 344, 720 and 1440 found no violations for the tested tags. Does not cover all interaction states or assistive technologies |

See [interaction results](browser.log), [playback and concept checks](details.log) and [profile instructions](../PRIVATE_COLLECTION.md). Run the two browser scripts with an isolated Playwright installation via PLAYWRIGHT_MODULE, CHROMIUM_PATH and PLAYWRIGHT_BROWSERS_PATH while the fictional preview is on loopback. Set the port as the first script argument.

The private fixtures use synthetic QA Alpha in Berlin with one room category, no extras and zero setup in EUR, QA Beta in Aviemore with a custom GBP proposal, logo and external booking URL, and QA Gamma in Lisbon with Russian first and standard Starter in USD. All three render the presentation, website, guest, owner, growth, invitation and collection pages in English and Russian. Checks cover contact isolation, absence of sample hotel names and local media access. No external booking transaction was attempted.

## Review still required

- Fold sizes and mobile touch profiles use browser emulation. Physical Galaxy Z Fold, Android Chrome and Apple Safari were not available. WebKit and desktop Chromium are engine checks. The screenshot set and test results are evidence for human review, not a visual score.
- Discovery uses labels and ATELVIAN symbols. The repository supplied no evidence authorizing official provider marks for this commercial context. The [Google](https://about.google/brand-resource-center/brand-elements/), [OpenAI](https://openai.com/brand/) and [Perplexity](https://www.perplexity.ai/hub/brand) guidance was reviewed. Authorized assets can be registered independently. All search and AI results are illustrative.
- AI concepts are fictional, with one original hero per direction. They do not certify a full photographic pack or depict an actual client's property. Each hotel needs its own verified profile, approved media, contacts and offer before an invitation is sent.
- The external mode is a direct link to the configured hotel booking site. The demo remains isolated and does not claim live availability or processing. Existing explicit offers, including zero setup, are preserved. When currencies differ the model requires a user-entered exchange rate to deduct fees.
