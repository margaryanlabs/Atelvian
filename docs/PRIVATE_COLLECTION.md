# ATELVIAN — The Private Collection

Private Collection — Hotel Acquisition & Master Template Engine

Markarian Technologies · Road to 100 Hotels

## Run the presentation

Use Node 22.12+ and `npm start` from this checkout. Open [the fictional presentation](http://localhost:3000/private-collection/preview). The main ATELVIAN page stays at `/`. This module is mounted only in the development preview runtime. The locked service and isolated staging do not mount it.

| Path under `/private-collection` | Experience |
| --- | --- |
| `/` or `/preview` | Villa Aurelia, an explicitly fictional Lake Como concept |
| `/<slug>` | Private presentation after key exchange |
| `/<slug>/website` | Website, room selection, extras, request review and simulated submission |
| `/<slug>/guest` | Local concierge, service confirmation and tracking |
| `/<slug>/owner` | Synthetic channel comparison, pending inquiries, staff handoffs and adjustable fee model |
| `/<slug>/growth` | Search and answer previews, content audit, launch checks and attribution |
| `/<slug>/invitation` | Scope, preferences, review, nonbinding acceptance and downloadable response |

Substitute `preview` for the slug in any experience to use the public sample. Choose a language from the header or use `?lang=ru`. Open Chapters, use the arrow controls or press ← and →. Sound is opt-in. Motion follows the system preference.

## Prepare an invitation

Use an approved private, persistent filesystem outside the web root and Git checkout. Run the CLI and preview runtime as the same unprivileged user. Use a distinct slug for each recipient. The preview needs an HTTPS terminator for private access. Keep the default demo server free of private profiles unless its access and storage have been reviewed.

```sh
export ATELVIAN_COLLECTION_DIR="$HOME/atelvian-invitations"
node scripts/private-collection.mjs init example-villa
```

Edit `$ATELVIAN_COLLECTION_DIR/example-villa/profile.json`. The initializer copies [the complete sample](../src/private-collection/preview.json) and refuses to replace an existing directory.

| Edit | Effect |
| --- | --- |
| `name`, `city`, `country`, `location`, `timezone`, `currency` | Hotel DNA, place line, local stay dates and monetary formatting |
| `logo`, optional `logoPhoto`, `brand` | Monogram or local image, primary color, headline, story and initial design |
| `languages` | Ordered subset of `en`, `ru`. The first is the default. Include each selected language in all localized fields. |
| `photos`, `rooms[].photo`, `services[].photo` | Local WebP stems. Set both hero and compact. Upload approved media to the private slug's `media/` directory. Use lowercase letters, digits and hyphens starting with a letter. |
| `rooms` | Names, floor area in m², capacity, inventory, nightly rates and descriptions. Inventory determines the room count. |
| `services`, `facts`, `policy` | Optional extras priced once per stay, approved concierge answers and cancellation terms |
| `discovery` | Proposed title, description, traveller question, answer and its source |
| `offer` | Keep plan, localized scope and terms. For catalogue pricing omit setup, monthly and currency together. For a private price specify all three in whole currency units. An explicit zero is preserved. |
| Optional `qrOrigin` | A verified short HTTPS origin without trailing slash. Only this origin and the scoped guest path can be encoded. Private links still need authorization. Without the origin the card is a relative-path specimen. Longer than 53 bytes, it uses the direct guest link only. |
| Optional `contacts` | Supply hotel-approved `email`, `phone` or HTTPS `website`. Only supplied fields appear on the identity board and hotel location panel. |
| Optional `bookingMode` | Default `direct_inquiry` keeps the demo estimate and request. With `external`, also provide an approved HTTPS `bookingUrl`. This adds a clearly marked external link. The demo never forwards guest data or confirms a reservation. |

Keep the bundled file stems to use the illustrated fixtures. Replace them before presenting a real property. Use local WebP derivatives for all private material. The sample uses Professional with USD 499 setup and USD 49 monthly, while guest rates stay in EUR. The revenue model shows commission savings before costs until a user supplies a manual exchange rate when currencies differ. Confirm all commercial terms and image rights with the team before issuing a key.

```sh
node scripts/private-collection.mjs issue example-villa
node scripts/private-collection.mjs status example-villa
```

Run `issue` in an interactive terminal. Prefix the printed path with the approved HTTPS origin. Share it only with the intended recipient via a protected channel. Keep fragments out of tickets, logs, screenshots and third-party link shorteners. The entire link is a bearer credential. It expires after seven days and can be revisited until then. Opening the base slug alone shows an access form. Alternatively give the recipient the key separately.

The page removes the fragment from browser history and submits the key in a same-origin POST. Only the digest and expiry are stored. The server checks the slug, session, current key generation, expiry and profile digest before rendering protected content or serving private images. Browser sessions are capped at two hours or the remaining invitation lifetime, whichever is shorter. They use scoped Secure, HttpOnly, SameSite=Strict cookies and separate CSRF tokens. The gateway must forward Sec-Fetch-Site. A shared proxy will share the failed-key rate limit unless the edge adds its own controls.

Reissuing rotates the key. Changing profile bytes requires a new key. To revoke immediately, run `node scripts/private-collection.mjs revoke example-villa`. Revoke before swapping media. Personalize another presentation by repeating these steps with a new slug. No application edits or restart are required once the directory is configured.

## Acceptance and retention

The recipient chooses a design, priority and meeting format, checks the proposal and explicitly consents to discussion. Private acceptance stores one atomic, first-write-wins `acceptance-*.json` in the private slug directory. It contains the reference, timestamp, offer snapshot, language and selected preferences. The team can read the active invitation's record using `status`. Record the response before rotating or revoking. Prior files remain for team review and must be handled under the team's retention policy.

This does not transfer ownership, verify a person's identity, open a platform account, sign a contract, send a message, process payment or activate a hotel. Follow up using the original invitation channel. The public response stays in the browser's isolated server session. Closing a private session invalidates its cookie. Server restart discards all demo state. Only private acceptance records written on persistent storage survive.

## Review guide

The fifteen chapter anchors are independent of the L01–L20 flagship IDs.

| Chapters | What to check |
| --- | --- |
| 01 Arrival · 02 Identity · 03 Website | Hotel configuration, cover and editorial site handoff |
| 04 Discovery · 05 Direct booking · 06 Revenue | Switch SEO and GEO, review a stay, change the OTA shift and compare monthly fees |
| 07 Guest · 08 Invisible technology · 09 Owner | Ask about breakfast, confirm towels, advance the four staff steps and return to guest status |
| 10 Growth · 11 Atelier · 12 Ecosystem | Inspect audit findings, compare Signature, Heritage, Metropolitan and Coastal, switch roles in one session |
| 13 Proposal · 14 Activation · 15 Invitation | Review costs, expand stages, choose priorities, confirm and download a response |

The server reuses Hotel DNA, design profiles, SiteSpec and Growth Passport, native AI routing, knowledge, concierge, operations, reservations, revenue, distribution, ROI, locale, sessions and QR. Each visitor gets a fresh in-memory foundation and seven clearly labelled sample nights. No production adapters, live guest identities, lead intake, external requests, ranking data, real availability or external AI are involved. The saved offer is independent of the operational demo.

All artwork is original generated editorial imagery for a fictional concept. Local WebP files include a smaller cover. The bundled Latin and Cyrillic WOFF2 subsets use Cormorant Garamond 400 and Manrope 500 from Fontsource 5.3.1 and 5.3.2 respectively. Both SIL Open Font Licenses are in `public/private-collection/`.

### Artwork and channel permissions

The twelve files in `public/private-collection/studies` are fictional AI studies created for W15. Their SHA-256 manifest is separate from the approved photo packs. Never use these illustrations as photographs of a client hotel. The full photographic workflow in `signature-media.mjs` still requires every role and rendition.

Channel labels use house symbols by default. To supply an approved logo, record the rights reference, scope and approval in the review record before shipping the authorized WebP file. Use `mark-google.webp`, `mark-overview.webp`, `mark-chatgpt.webp`, `mark-perplexity.webp` or `mark-local.webp`. The manifest entry must contain `origin` set to `licensed`, `approved` set to true, a nonempty `rights` reference and the lowercase `sha256` digest. Do not include confidential license text in a public asset. A registry entry records a review and cannot itself grant trademark rights.

## Verification and rollback

```sh
node --test test/private-collection.test.mjs
npm run verify:release
node --check public/private-collection/collection.js
node --check scripts/verify-private-collection.cjs
```

The optional browser runner requires Playwright available to Node, Chromium or WebKit and OpenSSL. It creates a temporary TLS certificate and synthetic private profile, restricts requests to its own loopback origin and cleans up afterward. Set `PC_SHOTS` to an existing output directory for screenshots. Use `PC_CHROMIUM` or `PC_WEBKIT` for an installed executable.

```sh
PC_CHROMIUM=/usr/bin/chromium node scripts/verify-private-collection.cjs
PC_ENGINE=webkit node scripts/verify-private-collection.cjs
```

Rollback by stopping the feature preview or reverting its merge. No database changes or provider actions are required. Remove the private directory binding from any retired runtime and retain or dispose of records separately. Before external use verify persistent storage, TLS and trusted edge settings, recipient authorization, branding, device behavior and the approved offer.
