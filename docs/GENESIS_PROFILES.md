# GENESIS Factory · private hotel review

Draft #31 builds on #30 at 9a0c366 and issue #23. This is an opt-in, read-only overlay for a signed-in studio. The authoritative draft stays in SiteSpec. A new review, a grant rotation or a saved version invalidates previous image URLs. Revoking access closes subsequent reads. A browser cannot recall previously delivered bytes.

## Existing implementation reused

[Private Collection #28](https://github.com/margaryanlabs/Atelvian/pull/28) at [16b02f0](https://github.com/margaryanlabs/Atelvian/tree/16b02f02b1e806412e5ff5d7d4103dd996e9efcd) supplies the hotel validator, commercial plan defaults, preview template, invitation CLI, access and receipt rules, WebP dimensions and fictional Villa, Lake, Suite, Alpine and Coastal studies. The access reader now accepts a bounded private file reader. Its private website and public media registration remain on their own branch. The offline photo tool adapts its prepare-concept-media.py implementation. No new runtime dependency, database, provider, account, service or secrets.

## Operator workflow

Use a private host and an isolated, operator-owned working directory. The collection root and each slug directory must be absolute, canonical, mode 0700 and outside the checkout and any served path. Only trusted operators may write them. Keep files private, use umask 077, never commit real data or record CLI output in CI. Work on an inactive copy when preparing a replacement.

1. Use an existing reviewed #28 hotel or run `node scripts/private-collection.mjs init SLUG` with ATELVIAN_COLLECTION_DIR set. The initial profile.json is fictional. Replace every sample field, including commercial and discovery data, before assessing a real hotel. The old schema requires these fields. If information is missing, leave the property unbound. Never fill gaps with fictional values.
2. Match the saved property UUID and the exact name, city, country, currency, timezone, room total, primary locale and collection. The current private template supports EN and RU. Unsupported profiles remain closed. The order of room and service rows is part of the profile digest.
3. Use existing verified WebP files in the hotel's private media directory, or use the optional offline preparation below. Keep sources, proof of rights and license records outside the application. Verify each file visually and remove personal or sensitive metadata before approval.
4. Run `node scripts/prepare-factory-review.mjs SLUG PROPERTY_UUID` and save its JSON in a new private file. It only prepares pending entries. Check schemaVersion, propertyId, profileSha256, contacts, inventory, stay and media against the sources. The review must be regenerated when profile bytes change. Do not edit digests to force a match.
5. For each supported item with permission for **private studio display**, supply a concise non-sensitive source reference, approvedAt as positive UTC epoch milliseconds, an optional expiresAt in the same units and the boolean approved. Keep all other entries pending. The reference is visible to authorized property users. Stay permissions are per language and field, including each service by index. Inventory applies to the full room and rate set. No implicit approval flows from another locale. Wi-Fi instructions, booking URLs, sales terms and discovery answers are excluded. Review is an operator attestation, not independent verification of legal rights.
6. For each image, additionally record alt text, a rights reference and origin of owner-provided, licensed or original-generated. Focus can be center, left, right, top or bottom. Each listed smaller variant needs its own approved flag under the same parent rights, scope and lifetime. Confirm matching composition and alternative text for the compact cover. Install the completed record as studio-review.json by atomic replacement. Existing records without stay or variants expose neither.
7. The #28 CLI retains `status SLUG`, `issue SLUG` and `revoke SLUG`. Issue only in a private interactive terminal for an isolated test or authorized review. Issue rotates the grant for up to seven days and displays a secret for the separate collection service. Never distribute or log that URL. The studio consumes no bearer URL. The older website does not enforce this studio review. Keep it disconnected from this directory. Do not invite a prospect with this workflow.

## Optional private photo preparation

Use an isolated operator environment with Pillow 13.0.0 and WebP support, exercised with libwebp 1.6.0. The web process never runs Python. Source and staging parent directories are private mode 0700, on a local trusted filesystem, outside the checkout. The staging path must be new and separate. Name each input after the corresponding profile stem with one PNG, JPEG or WebP extension.

```sh
umask 077
node scripts/prepare-factory-review.mjs "$SLUG" "$PROPERTY_UUID" |
  python3 -I scripts/prepare-factory-media.py "$MASTERS" "$NEW_STAGING"
```

Only the inventory of referenced stems is processed. No write to the masters or live hotel. Inputs are single-frame, at most 24 MiB, 8192 pixels per axis and 24 megapixels. Orientation is applied, metadata removed, exact decoded duplicates flagged. The largest output is capped at 1920 pixels wide. Smaller 1280 and 640 files are prepared only below the original width. The converter verifies decoding, dimensions and a 2 MiB per-file budget. No enlargement. Exit 1 indicates invalid setup. Exit 2 means the report contains an exception such as a missing, ambiguous, invalid, duplicate, small or reference-only master. The #28 quality threshold is 1920 pixels wide and 2400 on the long edge. Exit 0 means eligible for human review. No exit status grants rights.

Inspect staging review.json and all photos. Compare its profileSha256 to the current pending record. Resolve exceptions before real use. On a new inactive property, install only the verified contents of staging/media in the private media folder. Keep the staging report separate. Re-run the Node review generator on those installed bytes. The studio checks bounded WebP headers and SHA-256 on reads. Its header reader cannot replace an offline decode, source inspection or rights check. The review source is a trust boundary. A privileged filesystem writer can change it.

## Trusted composition and withdrawal

```js
import {createFactoryProfiles} from './src/factory-profiles.mjs';
import {composeIdentityRuntime} from './src/identity-runtime.mjs';

const factoryProfiles = createFactoryProfiles({
  root: privateRoot,
  bindings: [{propertyId, slug}]
});
const server = composeIdentityRuntime({...trustedDependencies, factoryProfiles});
```

Bindings come only from trusted server configuration, one property per folder. The existing session and persistent application must authorize hotel.get and site.get for the same property before any review or media lookup. The profile view is GET /studio/project/PROPERTY_UUID/profile. Media is same-origin with no-store and noindex. Only the current preview slots are routable. Every requested size rechecks the original, approval and exact derivative bytes. No additional public route, action or entitlement. Bound projects fail closed. Unbound projects retain their original illustrative photography. Changing a review never overwrites the saved draft or owner edits.

To withdraw, revoke the grant and verify closed status. A new issuance requires a matching profile. Remove a single approval to withdraw that item on the next request. To disable the feature omit factoryProfiles at composition and restart the private candidate. No schema rollback. Omission restores unbound behavior. Never point a prospective customer to the isolated QA server.

## Reproduction

Run Node 22 npm run verify:release, python3 -I scripts/test-factory-media.py, then node scripts/verify-studio-browser.cjs with QA-provided Chromium, Playwright and OpenSSL. See [evidence](VISUAL_ACCEPTANCE.md). Test files and times are synthetic. No real hotel data, signed-in production client, authorization policy change, customer communication, paid API, booking or deployment was exercised.

## Draft #32 · Prepare profile

The studio now accepts **private proposals** independently of the approved overlay. Configure an absolute, existing 0700 directory outside the checkout, the collection root, web roots and backup exports. Provision a separate 0700 subdirectory named by the exact lowercase property UUID for each participating property. Only the private server and trusted operators should have access. No directory is created from a browser-supplied path.

```js
import {createFactoryIntake} from './src/factory-intake.mjs';

const factoryIntake = createFactoryIntake({
  root: independentIntakeDirectory,
  propertyIds: enabledPropertyIds
});
const server = composeIdentityRuntime({
  ...trustedDependencies, factoryProfiles, factoryIntake
});
```

The option defaults to off. Every form, submission and image requires the existing session, inclusion in hotel.projects, matching hotel.get and site.get, and a configured property. This uses the current owner or manager project list including its 200-row limit. No new role grant. For a bound property the studio also requires current collection access. A proposal saved against a bound profile stays closed if the reader is removed. An unbound property can start with no facts or photographs. It does not need the fictional template, a commercial offer or an invitation.

1. Open **Prepare profile** from the private project editor. Photography accepts a proposed main cover, compact cover, rooms, interior, exterior, dining or services photograph. Submit a prepared single-frame WebP with its source, origin, rights reference, accessible description, focal position and permission for private review. The initial submission needs a file. Reopen it to adjust focus without uploading again. The 16/9 and 4/5 previews are framing guides. The saved website remains unchanged.
2. The upload allows one simple VP8 or VP8L image chunk, 640–8192 px wide, 200–2500 px high, up to 2 MiB. The server checks structure, dimensions, hash and exact duplicates across proposed slots. Browser decode is exercised separately. A header check alone cannot validate decoded pixels, ownership, metadata provenance or license terms. Use the offline preparation and visual review above before accepting real files. Complex, animated and metadata-bearing containers are excluded.
3. Propose phone, email or HTTPS website values under **Contacts**. Select **English** or **Русский** for location, hotel policy, breakfast and checkout. A source reference is required for each entry. An omitted language stays empty. Do not put secrets or guest information in these fields.
4. **Review changes** lists only pending entries with their current approved counterpart, submission date and source. Recheck any flagged changes against the latest site and profile. The same proposal can be corrected or discarded independently with confirmation. Saving the proposal cannot approve, publish, send messages or alter a rate. To adopt a change, a trusted reviewer must independently verify the evidence and incorporate it into a new inactive copy using the procedure above. The browser cannot activate a profile, send a link or transfer consent to another language.

### Private storage and recovery

Each property directory holds intake.json and candidate WebP files named by SHA-256. Only the proposal store uses these files. Nothing reads them into the live template or approved preview. Writes acquire a property-specific lock, check the submitted snapshot against current content and replace the manifest by rename. Concurrent or stale writes return a conflict. Reload before trying again. Removed or superseded photos are inaccessible through the previous URL. This is local operator storage with no automatic backup or multi-region replication.

If a process is interrupted, stop writers before reviewing an abandoned .intake-lock directory, temporary files or unreferenced photos. Compare the protected manifest and file hashes before recovering. Preserve any evidence required by the operator's retention rules. Never expose the directory via a static server. To disable the feature remove factoryIntake from private composition. That stops access while preserving pending data. Remove a binding and revoke its grant separately when withdrawing approved access.

### Integrated QA

Use the reviewed local image from the #31 evidence, the repository's locked pg driver and QA-provided Chromium, Playwright and OpenSSL. Run the command only on the local Docker context with an isolated, disposable database.

```sh
ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE node scripts/verify-factory-postgres.cjs
```

The runner reuses verify-isolated-db.mjs with no network, published ports or mounts. It applies all migrations and serial fixtures, then creates separate temporary identity, foundation and operations logins. The driver connects to the container's loopback through Docker stdio. The application uses its actual PostgreSQL vault, encrypted staff cookies, HTTP adapter, private forms and dispatcher. Two synthetic actor IDs enter at the existing trusted verification boundary. No upstream identity service, production database or external session is used. The browser exercises project onboarding, a proposed email, image upload, independent owner scope, unchanged approved data and revocation. [Run output](sovereign-05/intake/postgres-studio.txt). The separate three-hotel viewport matrix still uses an application double.
