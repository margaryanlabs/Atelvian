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

## Draft #33 · Room inventory and service changes

Open **Prepare profile → Rooms & rates**. The left side lists the effective categories, including pending changes. The current approved value and its reference remain visible at the form. Choose an existing category or add the next slot. A category records its name, room count, area in square metres, guests per room, nightly reference rate and a source. The hotel supplies the currency. Use whole currency units as in the #28 profile. Zero is an explicit price. A blank rate, fractions and negative values are invalid. No availability or revenue is inferred.

The counter uses the proposed replacement once for each category plus the remaining approved categories. During a split, save the reduced count first, then the new category. The operator may save incomplete work. The review request requires the sum of affected inventory to equal Hotel DNA, unique category names and no missing positions. A price edit does not write to booking rates. There are up to 40 categories and 20 services. Large inventories have a collapsible chooser and a link directly to the edit form.

**Guest services** stores a separate name, description and evidence reference for each language. Positions follow #28, starting at zero internally. Both translations for the same service must use one price. An existing approved translation can remain unchanged. If the price changes, update all affected languages. A new service needs all languages enabled on the bound profile. On an unbound property, the primary language is required. The inherited service editor currently supports EN and RU. No machine translation is inserted. A missing or withheld value is never taken from an unapproved source.

### Request and withdraw

Review changes compares each approved value and each proposal. Resolve the displayed differences in totals, missing translations, duplicate names, price disagreements and stale revisions. Confirm **Request private review**. This records the request with its property and version in private intake.json. No message or API call is sent. Editing or discarding any proposal invalidates the submission. **Withdraw request** keeps the pending entries. The operator can resubmit a fresh request after corrections. Old browser submissions and media addresses do not carry over.

### Offline operator review

Use the existing trusted machine with Node 22+, Python 3 and Pillow with WebP support. No install is performed by the command. Set ATELVIAN_INTAKE_DIR and ATELVIAN_COLLECTION_DIR to the same private roots as the studio. Set ATELVIAN_CANDIDATE_DIR to a separate canonical private root outside the checkout and web server. All roots must be independent, mode 0700. Provision a mode 0700 subdirectory named by the property UUID under the candidate root. Protect candidate files as hotel data.

Read the UUID and the current saved site version from the authorized project. The CLI requires the operator to supply the current version. It does not query a production database or verify the operator's identity. Use the trusted collection slug for a bound profile. Use the literal --unbound only for a property that was never bound for this proposal. Do not use client-supplied paths.

```sh
umask 077
node scripts/factory-candidate.mjs prepare "$PROPERTY_UUID" "$SITE_VERSION" "$SLUG"
```

The new revision-N folder contains candidate.json, a pending review.json and only the proposed WebPs. Preparation checks the submitted revision and property, rereads active access and approvals where applicable, checks inventory consistency, compares photo digests and fully decodes the bytes locally with Pillow. It rejects an existing destination. It never writes to the approved profile, grant or SiteSpec.

A trusted reviewer independently examines each claim, source and photo. In review.json record a non-sensitive reviewer identifier, a sourceReference for each changed entry and an additional rightsReference for every photograph. Record checkedAt as UTC epoch milliseconds at or after the request and no later than now. Use expiresAt for time-limited evidence or leave null. Preserve the generated keys and candidateSha256. These are manual attestations. The tool can check their presence, scope, time and file consistency. It cannot determine their truth or enforce reviewer independence through an external identity system.

```sh
node scripts/factory-candidate.mjs verify "$PROPERTY_UUID" "$SITE_VERSION" "$SLUG"
node scripts/factory-candidate.mjs assemble "$PROPERTY_UUID" "$SITE_VERSION" "$SLUG"
```

Verify is read-only. Assemble repeats those checks and creates profile-draft.json once, combining authorized room and service fields with the reviewed changes. It carries changed flags, per-language sources, the property currency and proposed photo references. It omits hidden profile fields, Wi-Fi, invitation credentials, commercial offers, payment and provider data. The output is an **inactive private studio draft**. Every approval starts false. It is a partial projection with no legacy website template or activation capability. Never rename it to profile.json or serve the candidate directory. Guest-facing content, asset permissions and release still require the existing independent acceptance process.

Withdrawal or rotation blocks subsequent verification. It cannot recall an already exported file. Keep the directory access-controlled, revalidate the current site and request before using it, and retire stale copies under the property's retention policy. If a source changes, save the correction and submit a new revision. A failed review never authorizes use of the previous data.

Before passing a draft to a reviewer, recheck the current site version and run the read-only command below. The earlier verify command checks inputs and evidence only. This final step also reconstructs the expected draft and requires an exact byte match, including prices and approval flags. A successful result includes draftSha256 for the checked file. A missing or changed draft, expired evidence, closed access or a withdrawn request fails the check. Keep the result with the private review record. A matching digest grants no approval.

```sh
node scripts/factory-candidate.mjs verify-draft "$PROPERTY_UUID" "$SITE_VERSION" "$SLUG"
```

## Private adoption and rollback

Draft #34 adds a working profile within the authenticated studio. The original collection, approved profile, invitation grant, saved SiteSpec and guest pages stay separate. All flags in the archived draft remain false. A studio decision selects an exact private projection, including its reviewed photo files, for the working version screen only. This does not authorize publication or change live pricing.

### Trusted setup

Use the private roots and offline operator workflow above. Supply absolute, independent paths outside all served trees. Only trusted operators may write the offline output. Give the studio read access to that output and write access to intake. Keep each property on one local filesystem with reliable atomic rename and exclusive directory creation. No database or role migration is required.

```js
import {createFactoryAdoption} from './src/factory-adoption.mjs';
import {composeIdentityRuntime} from './src/identity-runtime.mjs';

const factoryAdoption = createFactoryAdoption({
  intakeRoot,
  outputRoot,
  bindings: [{propertyId, reviewerIds: [reviewerUserId]}]
});
const server = composeIdentityRuntime({
  ...trustedDependencies,
  factoryProfiles,
  factoryAdoption
});
```

Here outputRoot is the offline ATELVIAN_CANDIDATE_DIR. The trusted property binding selects the matching intake store for adoption. An optional factoryIntake remains available to other properties. Keep the original factoryProfiles binding in place for hotels with an approved collection. Omit factoryAdoption to disable decisions. Never expose the actor resolver or a filesystem path through the browser API.

1. Choose a reviewer who already has owner or manager access for this property. Use the canonical lowercase staff UUID for reviewerUserId. The allowlist adds a restriction and cannot grant project membership. The signed-in actor is resolved through the server vault on every request. The current hotel and site come from the authorized application.
2. Submit the changes from a different account. Every retained proposal must have a recorded author. Resave legacy fields and photos through the enabled studio and submit again if authorship is missing. Neither the submitting account nor an author of a retained change may accept the package.
3. Run the offline workflow above including assemble and verify-draft. Use the exact reviewerUserId as review.json reviewer for this flow. The operator still checks the actual sources, photo rights and decoded images. Keep review references and identifiers private. A digest cannot establish legal rights.
4. In **Profile versions**, the designated reviewer opens **Awaiting decision**, checks the projection, source references and differences, gives a short reason and confirms. Reasons are visible to authorized project members. Never enter personal or sensitive data. A stale form requires reloading. The request, candidate, draft, review, images, evidence deadlines, saved version and access scope must agree. The web process does not invoke Python.
5. **Working profile** shows the selected version. Later edits create a separate proposal. They do not replace this selection. Explicit withdrawal of a submitted revision blocks that revision, including subsequent media reads. Removing its reviewer from the trusted binding also withholds it. Remove reviewer bindings when deprovisioning staff. The archived reviewer assignment is checked against configuration. The current caller's membership is checked in the database.
6. **Restore point** shows the immediate previous selection if its original scope, files and rights still pass. Confirm with a reason to restore it. Repeat for an earlier eligible version. **Return to original profile** clears the whole selection stack. History remains. A rolled-back or cleared version requires a new submission to be accepted again. Reset is available when the selected package is withheld but project access and the decision journal are intact. An unavailable bound collection closes the workspace.

### Storage and recovery

Each property uses the same .intake-lock for saves and decisions. A decision appends a numbered decision-NNNNNNNNNN.json record with its predecessor checksum, actor, time, action, target and reason. Acceptance also records the submitter and package identity. Files are installed by atomic rename. An explicit attributed withdrawal writes withdrawn-N.json first. Its presence takes precedence over a restored intake.json for the same revision. Missing intake with a journal, a gap in the decision sequence, an invalid checksum or a manifest older than an accepted revision closes access.

Back up the complete property intake directory, offline revision directories and approved scope together while writes are paused. Record the last decision number, checksum and withdrawal inventory independently with the backup. During recovery keep the feature disabled, compare these records with the latest retained operations and reconcile revocations before reopening. Do not reconstruct permissions from a draft. A linked local journal cannot independently detect a privileged rewrite or loss of an entire valid tail and its markers. Do not delete individual decisions to roll back. If a crash leaves a lock, stop writers, verify no process owns it, inspect the retained records, then remove only the abandoned empty lock. Rehearse recovery on a private copy first.

Current scope is a single trusted host. Separate database reads and filesystem writes do not provide a cross-store transaction. Each subsequent display and photo request rechecks scope. Previously downloaded files cannot be recalled. Distributed storage, external identity verification, publication rollback and real device acceptance remain open.

## Hotel content and identity

Draft #35 extends the same private workflow. The original reviewed collection and the selected working version remain distinct. Keep the previous CLI and the [adoption controls](#private-adoption-and-rollback).

### Localized content

* **English / Русский → Hotel story** uses the hotel's own narrative. The optional original comes from brand.story. Each language has an independent content grant. The discovery description and AI answers remain outside this scope.
* **Amenities** supports up to 40 positions. Enter the name, guest conditions and source separately in each language. Choose Included, Extra charge or Ask the hotel. The terms must agree between translations. Extra charge does not create a price, service or booking. Use the service editor for reference prices. Duplicate names within a language block submission. Pending entries can be saved one at a time.
* **Room details** uses the existing inventory position and category name. Choose a language or a photograph. Descriptions, including their sources, are independent of price approval. A category rename requires a deliberate recheck of previously proposed material. Removed categories keep dependent proposals accessible for discard. No automatic reassignment.
* **Photography → Hotel logo** accepts a prepared WebP with the same file, rights and source checks as other private media. Preserve the complete mark and clear space. The logo is displayed without cropping. A room image keeps a focal point and its own rights reference. Both use the same scoped delivery checks as other intake and version photos. No SVG, remote image fetch or third-party processing.

### Review and compatibility

The pending review generator includes content keys story.en, story.ru and roomcopy.N.en or roomcopy.N.ru for supported original languages. Grant only the exact fields for which a source, permitted use, review date and applicable expiry are known. The reader additionally requires current inventory permission for a room description. Leave fields pending when unknown. A prior review with no content entries grants nothing new. Adding grants changes the profile scope and requires rechecking dependent work. Retain earlier files for recovery.

Each edited text group needs copy for the bound hotel's languages or the unbound property's primary locale. This editor currently covers EN and RU. It creates no translations automatically. New keys use amenity.N.LANG for facilities and category-N for room photography. Positions start at zero. For each fact the offline checklist requires independent evidence. Each image also needs independent usage rights. The existing private roots, 512 KiB manifest limit, single-frame WebP limit of 2 MiB, minimum width of 640 px and full offline decode still apply. No new dependency.

Use prepare, verify, assemble and verify-draft before choosing a working version. Compare the sources, language, category, changes and medium. Assembly preserves the old projection shape if no new content exists. Selecting a revision does not publish a website, push a guest message or apply a tariff. A rollback restores the eligible private selection and revokes the superseded version's media URLs. The original intake store remains separate.

Before reverting code to #34, use the new studio to restore an eligible earlier working version or the original profile as appropriate. Pause private writes and preserve the complete property intake, original approved collection, decisions, withdrawal markers and offline packages together. Keep properties containing the new keys disabled in an older runtime. Never edit digests, remove individual history files or force a downgrade in place.

## G11 Section Builder

From the authenticated project editor open **Page sections** under the opening image. Select the saved page. The original title, body and layout stay in **Edit page**. New pages must first be saved in the existing page editor. **Add section** lists compatible types and explains unavailable sources. Each page can hold up to 16 additional sections, including hidden ones. This is a new editor limit. The existing 30 page limit remains.

* Editorial text, photo features, questions and page invitations use an authored heading (120 characters) and body (1,400 characters). Use plain text. A photo feature references a currently approved image slot. Invitations point only to another saved page in the same project. A saved invitation uses that page's current title and preserves temporary collection choices while navigating the private proof.
* Hotel story, rooms and rates, guest services, breakfast, location, stay policies and contacts each use one typed reference per compatible page. Only the heading is authored here. The private studio resolves current approved values and checks the property locale for localized sections. Missing rights or approvals withhold the source on the next view. Author copy is independent and requires separate review. Do not paste restricted facts, guest information or credentials into copy.
* **Preview changes** temporarily renders the proposed section and **View change** locates it. A hidden section is visible for that preview only. **Cancel** drops unsaved edits. **Save section**, the two move controls, **Hide**, **Show** and confirmed removal each create a site version. **Locate** jumps to a visible section. The saved proof excludes hidden rows. Placing a matching room or contact block takes control of the original automatic details, even when hidden. Removing it restores the original page behavior.
* Reopen a stale form after another edit or a profile change. Check pending profile requests and private working selections again after saving. Their original site-version scope cannot be carried forward by a section edit. Neither a pending proposal nor a selected working profile is a grant for a proof. Publication, reservations, availability and live rate changes are outside this workflow.

### Section storage and rollback

The private route is `/studio/project/<property UUID>/sections?page=<slug>`. The studio resolves the session, current project membership, property, site version and approved material on the server. POST requires the same origin and CSRF token. The form fingerprint detects stale page and profile context. It never grants access. Each command operates on a fresh copy of the current page. The existing version check and transaction in `bridge_save_draft` protect concurrent site writes. Profile approvals are rechecked on reads and media requests separately from that database transaction.

SiteSpec v2 omits `sections` on pages without rows. Nonempty lists store stable UUIDs, type, visibility, heading and only the supported copy, slot or target fields. No schema migration or separate history store. Older normalizers discard this new field. Before downgrading code, stop draft writes and preserve the complete site versions and linked private review history. Keep a section-aware writer for affected sites. To reverse individual edits, use the editor, or remove rows with confirmation after retaining the prior version. A new save advances the version, even when the visible result matches a previous page. The #34 profile selector does not restore a website version.

Run `node --test test/*section*.test.mjs` and `node scripts/verify-studio-browser.cjs`. For the [joined exercise](VISUAL_ACCEPTANCE.md#genesis-section-builder), use the existing isolated Docker setup with `ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE FACTORY_SECTION_QA=/path/to/empty-output node scripts/verify-factory-postgres.cjs`. It completes the original workflow first, then checks the new site versions and revokes two fixture approvals. No external property, identity provider or public website is used.

## G12 private hotel website

In the project editor or **Preview saved site**, choose **Open hotel website**. This opens the current saved page in its own full-width document. Use the hotel navigation, the compact **Menu**, questions, invitations and links between pages. **Studio preview** returns to the same page and design. Trying a collection in the studio carries through website navigation without modifying the site. The page editor controls the saved layout. Unsaved G11 changes stay in the editor.

Only an authenticated owner or manager listed for that property can use this view. The GET route is `/studio/project/<property UUID>/website?page=<slug>&version=<current version>`. A collection override must be a known design. Repeated keys, unknown options, stale versions and unavailable pages are rejected. Every page request resolves the project and current approved profile afresh. The site uses same-origin private media and a dedicated stylesheet, no external photo fallback, no scripts and no outbound forms. Contact values are displayed as text. Reference rates have no availability check. The studio, private website and public fictional demos stay separate.

### Reviewing website copy

The default view lets authorized editors check all saved pages. Its top bar identifies the current copy status. An active profile can carry a separate review of the authored text. The operator workflow extends the existing protected `studio-review.json` file.

1. Confirm the property, saved version and original language. Inspect the opening and every section of each page, including links and hidden content in **Page sections**. Check factual claims, personal information and rights manually. Replace placeholders or sensitive material before recording a review.
2. In **Preview saved site**, expand **Website copy review**. The read-only pending JSON identifies each saved page without reproducing the text. The server generates digests from the property, version, saved collection, identity, locale, currency and normalized page. A digest is an identifier only.
3. In a protected staging copy of the current review file, put the pending object under the top-level key `website`. Keep all other grants unchanged. For a page checked by a trusted operator, retain its exact `sha256`, set `approved` to true and supply the existing review fields `source`, `approvedAt` and optional `expiresAt` in UTC epoch milliseconds. Leave every unchecked page pending. Preserve existing current decisions only when their version and digest still match. Never commit property records.
4. Install the reviewed file atomically with the original private permissions. Updating the file rotates the profile revision and invalidates prior media URLs. Recheck pending proposals and private working selections. Open the status menu in the hotel view and choose **Show reviewed pages**. The optional `view=reviewed` navigation includes only currently reviewed pages, omits links to all others and preserves that filter as you move between pages. Returning to the studio exits the filter.
5. To withdraw a review, mark the specific entry unapproved or remove it. Removing `website` cancels all copy reviews. A new site version requires fresh review. Revoking the underlying profile closes the reviewed view. On the next request, withdrawn data, dependent images and unavailable sections are omitted. Independently typed copy remains in the private draft, so review any text that referred to withdrawn material.

This filter does not grant access, authorize release or replace the G21 inspector. The existing profile overlay supports EN/RU. The private website includes EN/RU/KA/HY interface labels and does not translate authored copy or supply missing hotel facts. No migration. To disable this increment, return to the section-aware #36 writer at 9a5696e and keep protected review records and version history intact. Do not downgrade past the [G11 storage boundary](#section-storage-and-rollback).

### Reproducing the website exercise

Run `node --test test/factory-website.test.mjs` and `node scripts/verify-studio-browser.cjs` with the existing browser prerequisites. The latter covers unbound projects, three properties, native keyboard navigation and 200% root text at 320 px across all collection choices. Use `ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE FACTORY_WEBSITE_QA=/path/to/empty-output node scripts/verify-factory-postgres.cjs` on the isolated QA host. It uses fictional records and actual PostgreSQL transactions. See the [comparison and results](VISUAL_ACCEPTANCE.md#genesis-private-hotel-website).

## G13 private guest guide

From a saved project, choose **Guest guide**. The welcome page, local questions, dining, services and hotel guide use the current SiteSpec version and collection. The preview is a staff-only read of one project. It works without a selected profile and renders only the basic hotel identity and available navigation in that case. A stale version returns 409. Return to the studio and reopen the latest version.

Choose EN, RU, KA or HY from the language menu. Reviewed localized content currently covers EN and RU. The guide reads only matching approved fields for the story, breakfast, check-out, location, rules and services. Shared phone, email and website details are displayed as text. Service rates are references in the property currency. The guide does not infer availability, substitute an unrelated translation or send requests. It excludes draft page bodies, review notes, guest identities, room credentials and Wi-Fi secrets.

Use a quick question or type a short phrase such as “Когда завтрак?”. The same-origin form checks the session, origin, CSRF token, property and version. The local intent router and guide phrases select a fixed topic. The redirect carries the topic without the question text. The destination rechecks current authorization and approvals. Unknown questions lead to reception guidance. Room service and status require a verified stay through the separate guest runtime. The studio neither creates that capability nor dispatches guest actions. No external model, QR issuance, public link or analytics collection is involved.

Run `node --test test/factory-guest.test.mjs` and `node scripts/verify-studio-browser.cjs`. On the disposable QA host run `ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE FACTORY_GUEST_QA=/path/to/empty-output node scripts/verify-factory-postgres.cjs`. See [visual evidence](VISUAL_ACCEPTANCE.md#genesis-private-guest-guide). No migration or change to stored profiles. To roll back the guide, restore #37 at 79ab0dc with the existing private approvals, journals and SiteSpec versions intact.

## G14 private owner overview

With an authenticated owner session, open a saved studio project and select **Owner overview**. The version in the URL binds the site material to the selected draft. Each request reloads the approved profile and takes a fresh operational snapshot. The time shown comes from the database, converted to the hotel's time zone. This is a read-only studio view in English. It does not restore past financial data when a site version changes.

* **Overview** separates the number of rooms declared by the hotel from the readiness of registered rooms. The service summary covers property-wide tasks. Overdue tasks are part of the open count. The booking request link filters the reservation ledger. No staff action is taken.
* **Reservations** shows the latest 500 entries at most, in creation order with newest first. Status filters and pages of 12 affect the table only. Confirmed booking value sums the totals of currently confirmed entries in this window. Cash recorded sums their recorded payments. Balance due subtracts those payments from the confirmed value. All values use the existing integer hundredths contract and the property currency. A confirmed zero is displayed explicitly. Without a confirmed booking the workspace explains when balances appear. The figures exclude requested, completed and cancelled reservations. They do not establish recognized revenue, profit, occupancy or lifetime totals. A refresh may move entries between pages.
* **Digital property** links to each saved page, the current website, profile, guest guide and existing growth report. A reviewed page has a matching private copy approval. Media and inventory keep their independent controls. The authenticated report remains available through its existing route with its own permissions. No new publication authority is implied.

### Access and verification

The navigation hint uses `owner.access`. The direct route always calls `owner.snapshot` through the persistent staff dispatcher. PostgreSQL applies the existing owner membership predicate and row policies in the same statement as the room counts, CONTINUUM list and SYNAPSE summary. The profile and SiteSpec are separate authorized reads. Snapshot rows omit guest and staff identities, room labels, receipt keys, channels and booking identifiers. Project membership alone is insufficient. On 409 reopen the current saved project. If owner access is unavailable, keep the existing editor and report. Never substitute the public owner scenario.

Run `node --test test/factory-owner.test.mjs test/owner-command.test.mjs test/postgres-adapter.test.mjs` and `node scripts/verify-studio-browser.cjs`. For [browser and database evidence](VISUAL_ACCEPTANCE.md#genesis-private-owner-overview) run `ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE FACTORY_OWNER_QA=/path/to/empty-output node scripts/verify-factory-postgres.cjs` with the existing isolated image. Test entries exist only in the disposable database. Roll back to #38 at eac3e28 without a migration. Preserve protected review files, saved versions and all operating records.

## G15 staff workspace

Open **Staff preview** in a saved project. The studio verifies project membership, property ID, the current SiteSpec version and a property-wide UNITY queue. A new draft makes the old preview URL stale. Return to the editor and reopen it. The version binds the collection and project, while the queue is read again at each request. The preview omits worker and task IDs, stay credentials, guest names, owner finances, forms and profile source records. A department count indicates matching role memberships only. It makes no assertion about workloads or shift availability.

**Open team workspace** appears in the integrated runtime. Separate studio hosts without UNITY keep the view read-only. Operational users can enter through `/team` and choose an authorized hotel directly. The operational queue uses the Signature palette without requiring access to draft material. The preview uses the saved collection. Both views use English labels.

* Property coordinators see the authorized property queue. Choose the correct team member from the eligible department before submitting **Assign service**. Verify the person separately. The current directory supplies department and position in the list. Positions can change when memberships change.
* Housekeeping handles cleaning and towels. Maintenance handles repairs. Workers see only their own assignments. Use **Accept task**, **Start service** and **Complete service** in sequence. FLOW checks authorization, department, task version, active stay and privacy rules. On a conflict, return to the queue and verify the latest status before retrying.
* Filters apply within UNITY's 500 most recent authorized entries. Counts reflect the selected service. Each page shows up to twelve tasks. Unassigned requests come first, followed by active work and recent history. A completed or cancelled entry has no action. Use **Refresh** for updates. The verified guest can refresh the existing stay page and rate a completed request. Push notifications and a full historical archive remain outside this view.

### G15 verification and rollback

Run `node --test test/factory-staff.test.mjs test/unity-workspace.test.mjs` and `node scripts/verify-studio-browser.cjs`. On the isolated verifier host run `ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE FACTORY_STAFF_QA=/path/to/empty-output node scripts/verify-factory-postgres.cjs`. The fixture creates a fictional stay and separate staff and guest cookies. It never connects to a real hotel. See [G15 visual evidence](VISUAL_ACCEPTANCE.md#genesis-staff-workspace).

The original browser form returned 403 on the parent implementation. UNITY now uses a same-origin referrer policy so same-origin browser POSTs carry the required Origin. Exact origin, CSRF, cookie separation, optimistic versions and PostgreSQL grants remain enforced. No schema changes. A rollback to #39 at a74c873 restores the previous queue and its browser form issue. Keep the same-origin fix when rolling back presentation alone. Preserve all recorded task transitions, version history and grants.

## G16 Growth Observatory

Open **Growth Observatory** in the studio or the owner report. The English workspace reads the current Hotel DNA, saved SiteSpec, permitted profile image and optionally the [private operator index](PROMPTENCE_INTEGRATION.md#g16--matched-monitoring-in-41). Owner and manager membership is checked on each visit. Open the latest draft after a version conflict. No public link, write operation or approval is provided by this view.

* **Overview** presents the first outstanding check, website findings, API evidence availability and direct acquisition figures when supplied. The active hotel collection controls typography and colour. Media withdrawal removes the photograph.
* **AURORA** groups auditSEO findings by page and links to the existing editor. The release checklist and optional ZERO inspection of supplied website files have separate sources. Profile selection alone cannot verify legal identity, listings or domain ownership.
* **HORIZON** keeps draft English guest questions separate from API results. A valid offline packet adds intent coverage, per-question uncertainty, competitors and optional matched peers. Unknown data stays unavailable.
* **Actions** combines ownerActions, website checks and supported measurement reviews. The owner report estimates labour for the same ordered list using hours × an optional per-request hourly rate in hotel currency. Effects are uncertain. The view does not write task completions.
* **History** reads up to twelve saved versions via the existing foundation executor and RLS. Only version, timestamp, counts and page/rule changes leave the bridge. An earlier flag can reappear. The oldest retained version is the baseline in this window. Matched API history is shown separately.

The private URL is `/studio/project/<id>/growth?version=<saved version>&view=overview`. Allowed views are overview, aurora, horizon, actions and history. Extra or repeated query keys fail closed. No guest, account or booking record is required. [Visual evidence](VISUAL_ACCEPTANCE.md#genesis-growth-observatory).

## G17 Revenue Intelligence

Open **Revenue Intelligence** in the private editor or the owner overview. The English document is `/studio/project/<id>/revenue?version=<saved version>&view=overview`. It uses the saved hotel collection, timezone and currency. Navigation is owner-only. Every GET and cost POST requires an active studio session, owner membership and matching current version. The grouped query uses the existing owner predicate in the same statement as the read, with the operations executor and RLS. No schema changes or broader permissions.

* **Overview** shows confirmed booking value, cash recorded against those bookings and the balance due. Requested, completed and cancelled rows remain separate. All dates includes future stays. Optional from and to dates filter arrival inclusively. Cash is associated with the selected reservations regardless of payment date. This is a current status view. It does not reconstruct past ledger states. The G14 preview still lists at most 500 recent entries. G17 aggregates all matching entries in PostgreSQL, grouped by status, currency and booking channel, before returning data to the server. Guest details, reservation IDs and receipt references are excluded.
* **Channels** uses the existing distribution definitions. Direct share = confirmed website, phone and walk-in bookings ÷ all confirmed bookings. Unknown sources remain in the denominator. Cash is separate from booking value. The service order section reads only the existing commerce report's all-date currency totals. Accepted and fulfilled order value does not establish collected cash, incremental revenue or service margin.
* **Acquisition** uses the [optional operator packet](PROMPTENCE_INTEGRATION.md#g17--paid-performance-in-42). It has its own dates and attribution. The reservation filter has no effect on it. Without an export it shows an explicit absence of evidence.
* **Costs** needs positive confirmed OTA value. Enter commission, proportion shifted, variable direct cost, fixed period costs and setup. Include all incremental charges once. All money inputs are major units of the property currency. Nothing is converted from USD. Values travel by same-origin CSRF-checked POST and are used only for that response. A changed OTA basis or stale version requires a refresh.

The L07/L16 contribution calculation uses the actual OTA amount here. Gross avoided fees equal OTA value × shifted fraction × commission rate. Subtract variable costs on shifted value, then fixed period costs and one-time setup. Return on incremental costs divides that last change by variable + fixed + setup costs. A zero denominator yields no return estimate. Before setup, break-even shift divides fixed costs by OTA value × (commission rate − variable rate), only for a positive margin and a feasible shift. For an explicitly selected full calendar month, setup payback divides positive setup by positive monthly change before setup. The first-year estimate repeats the selected month twelve times and subtracts setup once. No guarantee of demand, savings or profit. Seasonality, cancellations, taxes and contract-specific commission bases need owner review.

[Visual evidence](VISUAL_ACCEPTANCE.md#genesis-revenue-intelligence). G18 scenario comparison remains distinct. Public plan pricing and public forecast assumptions are unchanged.

## G18 Scenario Simulator

Open **Revenue → Costs** as an authorized hotel owner. Enter commission, share of OTA value to move, variable direct cost, fixed costs for the period and one-time setup. **Compare scenarios** submits the current inputs and date range directly to the simulator. **Scenarios** in the navigation starts a fresh comparison. Expand a row to inspect its components, edit the assumptions and recalculate, or reset. No scenario is saved.

* **Confirmed bookings** use G17's complete confirmed OTA value for arrivals in the selected inclusive range or all dates. Amounts use the hotel currency. No booking rows, paid export, service amounts or guest details enter the estimate. Zero confirmed value offers date selection and the optional plan.
* **Plan a 30-day month** starts with editable Hotel DNA room count. The owner supplies occupancy, average nightly rate, OTA share of room value and costs. Modeled OTA value = rooms × 30 × occupancy × nightly rate × OTA share. No arrival filters or ledger value enter that formula. Enter the subscription and any marketing and payment expenses only once. No exchange rate or offer is inferred.
* **Sensitivity** holds prices, total volume and costs constant. Default comparison points are half and 1.5 times the base share, capped at 100%. Enter optional lower and upper percentages on either side of the base. The conservative result uses the higher share when direct costs exceed avoided commission. Equal shares combine labels. The limits at 0% and 100% always include fixed costs and setup.
* **Period result** = shifted OTA value × (commission rate − variable direct rate) − fixed costs − setup. Divide by positive total incremental costs including setup for return. The minimum share to recover all costs equals (fixed + setup) ÷ (OTA value × rate spread). Use fractions for rates. Exact integer ceiling division rounds this threshold up to 0.01 percentage point. Show an explanation when no shift yields positive contribution or 100% is insufficient. G17 retains its separate pre-setup threshold. Differences from base use displayed amounts.
* **Time** requires one complete calendar month or the explicit planning month for first-year change and payback. Repeat the pre-setup change twelve times and deduct setup once. Divide positive setup by positive monthly change for payback. Seasonality, demand changes and commissions are uncertain. No probabilities, reconciled savings or guaranteed returns are inferred.

The existing owner checks, session, POST origin and CSRF rules apply. The request includes the hotel path, version, period, model and currency for mismatch detection. The server re-reads the authorized total and rejects a stale booking value. Neither context nor the submitted basis grants access. Invalid bounds retain numeric inputs for correction and suppress results. The private form has no external requests or write path. Reverting the G18 code requires no data migration. See [browser evidence](VISUAL_ACCEPTANCE.md#genesis-scenario-simulator).

## G19 Private hotel proposal

Owners can open **Hotel proposal** from the studio or Owner overview. The private page uses the saved hotel design, name, location, declared capacity and currently authorized hero image. Select EN or RU and a period of 1, 3, 6, 12 or 24 months. The default is twelve. The browser's print command uses the selected period. Recheck access in the studio before use. A printed copy cannot follow later withdrawal.

**Individual terms.** The owner projection uses the existing private collection offer. Provide plan, complete localized scope and terms, and explicit setup, monthly and currency in profile.json. Amounts are whole currency units from 0 through 1,000,000 under the existing contract. A negotiated zero is valid. Missing prices inferred by the older collection renderer are ineligible. No conversion to hotel operating currency. To amend an offer, follow the existing controlled profile replacement, review and grant process. Keep the prior record for recovery.

**Private disclosure.** After verifying the exact profile, matching studio review and current issuance, run the following as a trusted operator with the existing ATELVIAN_COLLECTION_DIR, slug and property UUID. The command prints a pending template only. Store it outside the checkout in the protected property directory. Never overwrite an active approval with the pending output.

```sh
node scripts/prepare-factory-offer.mjs "$slug" "$property_id"
```

1. Independently verify the property, amounts, currency, scope and terms for each requested language against the authorized source. The template carries no prices or invitation code.
2. In the matching languages.en or languages.ru record, set approved to true, supply a short source reference, approvedAt as positive epoch milliseconds and a future expiresAt no later than the prefilled access deadline. Unchecked languages remain pending. This is permission to display terms privately to the hotel owner only.
3. Install the file as studio-offer.json in the same protected folder using a mode 0600 temporary file and atomic rename. Retain the template kind, schemaVersion, propertyId and binding. The reader verifies the current profile bytes, invitation issuance, hotel, studio review revision, locale and approval dates on each offer request. Changing the separate grant leaves the shared profile inspection and existing adoption checksums unchanged.
4. Withdraw one language by clearing its approval or withdraw both by removing the grant. Rotating the invitation requires a new template and independent approval. Expiry, malformed evidence and missing access withhold the terms on the next read. The studio and public plan comparison remain available to authorized owners.

**Public plans.** The comparison uses the existing USD catalog and scope matrix. Essential and Professional are the initial comparison pair. Owners may choose any two published plans. The difference is the second total less the first. Each total includes setup once plus the monthly fee multiplied by the selected duration. Prices stay separate from the individual offer and G18 estimates. Account activation, payment, external transmission, CRM, publication and access grants remain separate. The existing #28 recipient flow stays independent.

**Rollback.** Withhold the commercial grant and revert the G19 routes, view and reader together. No database migration, plan changes or access rotation required to remove this feature. Preserve the protected evidence under the applicable retention policy. [G19 browser checks](VISUAL_ACCEPTANCE.md#genesis-private-hotel-proposal).

## G20 Hotel quality review

Open **Review draft → Quality review** in the private studio, or **Owner overview → Digital property → Quality review**. The authorized project list controls access for owners and managers. The owner link requires the separate owner access check. The route is GET-only and bound to the current saved site version. Reopen the studio after a save. Recheck the report after a change to permissions.

* **Overview** prioritizes blockers, items for review and notes. The numbers count findings, with one entry per reason and page. The summary uses the highest priority across the whole draft. Filters narrow the list. Use the action beside a finding to inspect or repair it in the existing editor. The inspector and Growth Passport share missing-page and draft-copy findings. The existing placeholder, heading and length heuristics cannot establish factual accuracy or search visibility.
* **Pages** uses the same composition as the private website. A placement intentionally hidden by the editor is distinct from a visible section suppressed for lack of a current source. A link to an unreviewed destination disappears in the reviewed-only view. Open the saved proof to prepare copy review. Copy approval does not grant access to photos or inventory.
* **Hotel data** checks current profile availability, declared and approved capacity, contact count, readable photography, duplicate files and guest facts in the primary and configured profile languages. Only counts and missing topics appear. Use the existing profile and guide for details.
* **Operator review** shows independent observations. No evidence is the default. Automated browser results, the speed of form filling and the absence of blockers cannot substitute for an independent session, hardware review or recipient consent. The report cannot send, publish, activate or authorize any action.

### Optional quality evidence

Use **Prepare a review record** to copy the pending template for an active profile. A trusted operator checks the hotel, current version and supporting evidence independently. Store the approved observations outside the checkout as studio-quality.json in the same protected property directory, using a 0600 temporary file and atomic rename. Keep the template kind, schemaVersion, propertyId, version and scope. The expiry must be in the future and no later than the current profile access deadline.

1. Leave unchecked entries pending. For a completed check, use result **pass** or **issue**, checkedAt in positive UTC epoch milliseconds and a short private evidence reference in evidence. Keep the underlying records separately. Do not put personal information, access codes or guest records in this file.
2. Device keys cover desktop, laptop, tablet, phone, foldClosed and foldOpen. Record actual device checks separately from emulation. Independent checks cover visual and keyboard review, hotel facts and translations, rights and recipient eligibility. Eligibility is an observation only.
3. For timing, use result **measured**, prepared **true** and actual startedAt and finishedAt in epoch milliseconds along with checkedAt and evidence. Start with prepared assets at the beginning of the hotel workflow. Finish when the private project is ready for independent review. Only elapsed times strictly below 900,000 ms meet the target. No automated timing is converted to this evidence.
4. A changed property, normalized site, effective profile, invitation or version invalidates the previous scope. Invalid, malformed or expired records cannot contribute a pass. Recheck the effective projection before replacing the evidence. Remove the file to withdraw all observations. The browser receives result labels and duration only, with no retained evidence references. The separate pending template contains no completed observations.

Rollback removes the G20 entry points and optional evidence reader together. Preserve the protected evidence under the applicable retention policy. No data migration, approval rewrite or grant change is needed. See [visual evidence](VISUAL_ACCEPTANCE.md#genesis-hotel-quality-review).

## G21 Private publishing

Draft #46 adds an owner-controlled release candidate to the authenticated studio. A staged site stays under the existing Studio host. The proposed domain is a recorded destination only. This workflow never modifies DNS, registers a domain, routes visitors, delivers invitations, activates a plan, connects reservations or enables indexing. The original in-memory simulatePublish remains a separate local simulation.

### Enable a private workspace

Use the existing trusted #28 collection and G20 reader. Provision a separate local journal root and one empty directory named for each authorized property UUID. Both directory levels must be canonical, private (0700), outside the checkout, collection, intake, offline packages and served paths. Allow the application to write only the journal. Keep the collection operator-controlled. Configure this in the trusted composition root, never from a request.

```js
import {createFactoryPublishing} from './src/factory-publishing.mjs';

const factoryPublishing = createFactoryPublishing({
  root: privateJournalRoot,
  propertyIds: [hotel.id]
});
// Pass factoryProfiles and factoryPublishing to composeIdentityRuntime
// or createPrivateStudio with the existing persistent application.
```

Without this opt-in the publishing links remain hidden and requests are denied. The studio requires the current owner role and authenticated identity on every read and action, including images. A copied link confers no authority. The separate operator and manager review paths remain unchanged.

### Prepare and stage a version

1. In **Quality review**, repair all blockers and review each saved page. Confirm approved room capacity and at least one contact. Complete the independent G20 device, visual, rights, facts and timing checks with current evidence. The timed session must be below 900 seconds. Recipient eligibility remains a separate requirement for any future delivery. G21 sends nothing.
2. From the owner overview or Quality review, open **Publishing → Checks**. Once all five hotel checks pass, copy the pending template under **Prepare a release record**. The scope binds the property, current SiteSpec, invitation, effective permissions, G20 record, rendered G12 website and stylesheet. Recompute the template whenever any of these changes. Keep the material reviewed for this release.
3. A trusted operator checks the six independent approvals for this exact hotel, version and destination. Record a lowercase ASCII hostname without scheme, path, credentials, port or trailing dot in host and again in each grant. Confirm owner authority, domain control and TLS, approved content, brand and media rights, booking path and entitlement. Every grant requires approved true, approvedAt in positive UTC epoch milliseconds at or before review time, and a nonempty private reference in evidence (up to 240 characters). Use the earliest evidence deadline for expiresAt, never later than the template expiry. Never insert bearer tokens, credentials or guest data. These are operator attestations. No network check, paid subscription or live verification is implied.
4. Keep kind, schemaVersion, propertyId, version and scope unchanged. Atomically install the completed JSON as studio-release.json next to studio-quality.json in the protected profile directory with mode 0600. The interface presents the proposed host and check states. Evidence references never appear in the response. A partial record cannot authorize staging.
5. The owner returns to **Overview**, verifies the proposed host, version and deadline, confirms the decision and selects **Stage candidate**. **Open candidate** displays only the reviewed site. Navigation and photos require the same current candidate. Times use the hotel's timezone. **History** shows stage and revoke decisions in reverse order.
6. Use **Revoke candidate** for permanent withdrawal of this link, including when access is suspended or expired. A missing record temporarily suspends access and restoring identical evidence can lift the suspension. Explicit revocation survives restoration and re-staging issues a different link. A new save never silently replaces the staged version. Previously delivered bytes cannot be recalled.

### Recovery and limits

Stage and revoke use the existing HTTPS origin and CSRF checks, a decision stamp, an exclusive property lock, repeated owner checks and atomic local file replacements. The journal stores the property, actor, time, version, content identity, expiry and predecessor digest. The separate publishing-head.json records the last sequence and digest. An interrupted write, gap or mismatched head closes the workspace. Preserve the full directory, including the head and events. Quiesce writers before maintenance, verify the latest complete history against independent records and resolve any abandoned lock offline. Never discard a revocation to reopen access. If history cannot be established, disable the binding and rotate the collection grant before recovery.

This is a single trusted filesystem design. It cannot detect a complete rollback of both events and head by a privileged operator. Database saves and journal writes are separate operations. Requests revalidate the current draft and permissions. No historical copy is served from an expired scope. Remove the opt-in to disable the workspace while retaining evidence. G22 handles version recovery. Public routing, external provider verification, real-device acceptance and activation remain separate.

See [browser evidence](VISUAL_ACCEPTANCE.md#genesis-private-publishing).

## G22 Website history

An owner opens **Website history** in the Studio editor or under Owner overview → Digital property. **Profile versions** still selects approved hotel material separately. Save any outstanding edits before opening the history. Only saved site versions participate.

1. The newest eight records appear first. The property time zone is shown beside the page number. Older versions reaches the first draft even when it has left the G16 twelve-version summary.
2. Choose **Compare V…**. Read changes from the current draft to the selected version. The view aligns pages by slug and sections by stable ID, including hidden sections, order, layout, text, photo subjects and page destinations. Open a page disclosure or preview the whole selected design.
3. Preview uses the selected G12 composition. A matching active collection can supply currently permitted material. Withdrawn sources stay unavailable. Old permissions, approvals, files, inventory and rates are never loaded from an archive. Historical text may itself be outdated. Inspect it before restoring.
4. For a changed version only, check the confirmation and save the displayed next version. This restores the entire saved SiteSpec. Every previous version remains selectable. To reverse a restore, compare the preceding draft and save it again as another new version.
5. Recheck G12 page approvals, G20 quality and G21 evidence before staging. A previous candidate stops opening when its version is no longer current. Even restoring identical earlier content later cannot revive that link. Publication, billing, activation, access grants and the working-profile journal remain independent.

### Recovery boundary

The Studio route `/studio/project/<property>/history?version=<current>` accepts either a bounded page or an earlier source version. Optional preview selects one slug under that source. History and preview are read-only. The comparison form requires the existing HTTPS session, same origin and CSRF protection. The persistent actions `site.history`, `site.compare` and `site.restore` use the actor from the session. The comparison stamp identifies the property, both versions and both normalized specs. It confers no authority.

The bridge reloads both property-scoped rows under RLS and owner checks. A spec must survive normalization unchanged. Unknown shapes, gaps in the requested history window, mismatched comparisons and stale writes fail closed. The final SQL reads the exact selected row, rechecks ownership and calls `bridge_save_draft` with the expected head. The existing property lock and version guard serialize saves. The same statement records `site.restored:<source>:<destination>` with actor and property. A failed write cannot leave a restore event. Reopen the editor after a conflict and compare the new head before deciding again.

See [visual and database evidence](VISUAL_ACCEPTANCE.md#genesis-website-history). The private English Studio requires the persistent application. Public site rollback, infrastructure recovery and independent release approval retain their own gates.

## G23 Private activation

An owner with a current matching private profile can open **Activation** from Owner overview or Digital property. Plan and Checks are private Studio views. Management access to the project alone does not open either view. Earlier claim links and invitation acceptance receipts do not establish the owner role. The reference ACQUISITION claim workflow creates a property in memory. It cannot authenticate a persistent owner. The persistent flow starts with an existing, server-verified membership.

### Free preview

1. Verify the hotel, room count, plan and invitation dates. Studio uses hotel-local time. A withdrawn invitation closes this route. A missing approved room inventory or direct phone/email withholds the form. A website URL alone cannot serve as the contact.
2. Check the confirmation and choose **Register preview**. The existing MERIDIAN enrollment records a free preview for the property. Only an authorized operator with a separate commercial identity can assign, change or suspend a term. G19 pricing, offer acceptance, manual plan assignment and money collection remain independent. The Studio action cannot change plan limits, grant access to modules, open bookings, publish or send messages.
3. An active or trial term displays its own room limit and included modules from MERIDIAN. Exceeding the limit, suspension and expiration prevent a positive capacity check. Expiration or suspension does not delete the draft. Review a changed term with the platform operator.

### Verification

Checks reads the current G19 offer permission for the Studio proposal language (RU for a Russian hotel locale, EN otherwise), G20 fact and image observations, approved inventory and direct contact, and current plan coverage. G19 approval permits presentation of terms. The operator independently checks agreement to those terms. Changed prices and new versions require a fresh record.

When the hotel checks pass, expand **Operator review form** for the blank JSON. Only the trusted operator writes `studio-activation.json` in the protected, bound profile directory. Preserve its kind, schema version, property, draft version, exact scope and check keys. Keep the expiry at or below the template limit. Set each independently verified row's `approved` to true with `checkedAt` in Unix milliseconds and a private `evidence` reference of 1–240 characters. Include the agreement, verified contact, commercial media rights and one actual test per assigned module. Use references without customer information or credentials. Store by atomic replacement in the private directory, with owner-only file permissions. Never commit real records.

The review is scoped to the effective approved profile, invitation, saved design, offer, operator observations and manual entitlement version. Studio reads the current sources again on navigation. An expired or mismatched record cannot complete the checklist. The review discloses only statuses and a blank template. A completed checklist does not provision services. G21 candidate authority and G22 history stay independent.

### Transaction and deployment boundary

The form accepts only CSRF, comparison stamp and explicit confirmation over the existing same-origin session. The server derives the property, decision scope and expiry. The guarded `billing.enroll` path takes the existing site and entitlement advisory locks in order, rereads private invitation and approval validity, then checks the owner role, latest draft, expiry and absence of a prior enrollment under RLS. A single database transaction calls `meridian_enroll` and appends `billing.enrolled:<draft version>:<scope>` to the property audit. Replays and stale submissions fail. The internal, parameterless enrollment API retains idempotent behavior. Founder assignments retain the dedicated MERIDIAN event history. A browser cannot supply the in-process approval callback.

A filesystem and PostgreSQL cannot commit atomically. A withdrawal after the final file read can leave the free property registration intact. Future access still requires a live profile. Preview registration provides no commercial grant. Retain the existing [MERIDIAN limitations](MERIDIAN.md), staging restrictions and SOV-24A requirements for shared identity, audit, entitlements and deployment. [Verification and screenshots](VISUAL_ACCEPTANCE.md#genesis-private-activation).

## ARCHITECT and G22

The original collection match remains the default. For an additional authored design, use the [private operator record](ARCHITECT.md#approve-an-additional-collection) and the owner review. The same hotel profile and approved data remain authoritative. An expired or withdrawn alternate cannot supply private media. Use [G22 recovery](ARCHITECT.md#withdrawal-and-interrupted-writes) with the original design and a current invitation. This does not change G03 package selection or restore any approval.

## Measure a prepared session

Private pilot after migration 020. Pass `timingEnabled: true` in the persistent application pool configuration with the existing approved profile reader. This optional control is off by default. The usual untimed workflow still works. No browser clock or client-supplied dates enter the measurement.

1. Prepare authorized facts and assets. Sign in to Studio and expand **Time a prepared session** before entering any hotel data. Confirm preparation and start. Use the creation form on that response. Leaving before creation abandons that start.
2. Create the hotel. PostgreSQL binds the start to the original actor and the existing onboarding request. After creation, signing in again as that account preserves elapsed time. Use normal editing, review, media, inventory and contact workflows. Time spent waiting counts.
3. Open **Quality review → Operator review**. Completion requires the original account with current ownership, reviewed pages, an active profile, matching inventory, a contact, a photograph and zero structural blockers. Confirm readiness for independent review. One completion is recorded against the saved version and effective review scope. Repeated submissions do not revise the clock.
4. Keep the timing reference with the independent evidence in the protected project folder. A reviewer checks the run, source approvals and complete workflow before using the existing G20 record format. A time of 900 seconds or longer misses the target. Automated tests must never become human observations.

A changed version or effective profile invalidates use of the reference. The original observation is retained. A profile withdrawal after the in-lock recheck can still race a database commit. The timing event has no publishing, entitlement or activation authority. Retain the 020 table when disabling the option. Define abandoned-session retention and operational rate limits before enabling a live workflow.

## G12 and G21 private inquiry rehearsal

With a trusted private Studio composition, pass inquiryRehearsals as an explicit array of fictional property UUIDs. The default is empty. Use Publishing → Rehearse a stay inquiry. The owner needs an active G21 candidate, visible room and contact pages, approved inventory and email, and current website and reservation access within capacity. The private candidate itself stays informational. Neither the candidate nor its digest incorporates a submission action.

Use English or Russian and fictional notes. The test address must be guest@example.invalid or guest followed by one to four digits at that same reserved domain. The request is checked in memory. Arrival uses the hotel's calendar date. The existing stayNights rule enforces valid dates and 1–90 nights. Check capacity for one preferred room or any approved room type. The owner can review an escaped summary. No personal data should be entered. No message, storage, reservation, availability claim, payment or integration follows. Changes to the release, permissions or configuration invalidate stale forms.

Reproduce with the disposable PostgreSQL harness and --inquiry-pilot, optionally setting INQUIRY_QA to a private capture directory. Remove the property from inquiryRehearsals to disable. No migration. This does not authorize a change to SOMI or establish its operating mode. Before a real pilot, obtain confirmed hotel instructions, approved contact and privacy terms, consent and retention handling, abuse controls and separate permission to test delivery. Verify actual receipt independently. Do not infer booking confirmation or payment from a request.

## Accelerated creation and commercial review · #77

In Studio, expand **Build the website now** when creating a hotel. Supply up to 450 characters of plain text per page in the selected hotel language. Home, rooms and contact remain editable even when left blank. Copy for gallery, services or location adds those pages. One onboarding transaction writes the first SiteSpec with localized headings. The private website opens immediately when copy is supplied. Blank creation still opens the original editor. The existing approval process supplies eligible rates, photography and profile details. Reopen the editor to correct the draft or use existing G22 recovery after later changes.

From an approved G19 offer in the hotel's proposal language choose **Check price and modules**. G23 displays the quoted currency, setup, monthly and 12-month amounts with the scope, terms, capacity, assigned plan code and effective module codes. Public catalogue comparisons and alternate languages cannot establish the basis for review.

The protected operator record described above now requires schema version 2. Generate a fresh blank record. Keep every earlier check and independently verify these two additional rows against the agreement.

- In `checks.price` enter `currency`, `setup` and `monthly` exactly as agreed. Use numeric amounts in the G19 currency, including zero when explicitly agreed.
- In `checks.planFit` enter the assigned MERIDIAN `plan` code and the agreed `modules` as an array of unique codes. The set must exactly match effective coverage after both restriction layers. Confirm the scope with the operator. No automatic text or title mapping exists.

Both rows also need independent approval, a private reference and a timestamp at or after offer approval. Legacy records, missing evidence, changed scope and expired terms cannot complete the review. Resolve differences by correcting the approved offer or authorized assignment and repeating review. This record does not create a subscription, grant access or publish anything.

Run the disposable harness with --activation-pilot. See [creation](sovereign-05/accelerated/creation-1440.jpg), [mobile](sovereign-05/accelerated/creation-390.jpg), [checks](sovereign-05/accelerated/checks-1440.jpg) and [narrow checks](sovereign-05/accelerated/checks-320.jpg) on a fictional hotel.

## Resume preparation

With timing enabled, choose **Resume preparation** from Your hotels or the editor. The directory reads the current saved version for unfinished sessions in the existing 200-project selection. Only the original account with current ownership gets the shortcut. Closing the page after creation or signing out keeps time running. Unsaved edits are excluded. A stale link requires reopening Studio.

Follow the remaining structural, profile, page, inventory, contact and photo checks. After resolving them, confirm readiness in Operator review. Finishing records elapsed time once. An independent reviewer still checks all observations. No public access or trial starts. Disable timing or revert this change to remove the shortcuts. Keep migration 020 and all earlier records.

[Desktop](sovereign-05/timing/preparation-1440.jpg) · [Phone](sovereign-05/timing/preparation-390.jpg) · Synthetic Chromium examples.

## Continue independent checks

Open **Publishing → Checks** and follow the named observation. Reported issues and missed timing take priority over pending observations. The operator review shows the ten checks for the website separately from the intended recipient. A changed or expired record loses its reported results. Update evidence only through the trusted review process.

When the website observations pass, an authorized owner with publishing enabled can return to release checks. All other gates and owner decisions still apply. Changing a record can invalidate the release scope. Revert this change to restore the original ordering and navigation. No migration.

[Desktop](sovereign-05/quality/remaining-1440.jpg) · [Phone](sovereign-05/quality/remaining-390.jpg) · Synthetic Chromium examples.

## Category photographs in the Design Library

The current approved inventory indexes each room photo against its own category. The media reader checks inventory approval for category-only files and always checks the original photo grant and bytes. Existing independent image uses such as an approved cover retain their own scope. Review the selected room image in intake. Pending uploads do not substitute for reviewed profile files. Updating the effective profile projection can invalidate previous quality evidence, including for earlier designs. Review and stage again as necessary. See [room editions and recovery](ARCHITECT.md#room-and-gallery-editions).

## Inquiry correction and reply preview

In the allowlisted private rehearsal, select a room too small for the party. If another approved category fits, the form retains valid dates, party size, fictional address and escaped notes. Choose a new category and confirm the fictional input again. A malformed submission or an unapproved address does not receive the retained fields.

Review the eligible category or all suitable options for the requested party. The photograph follows the approved category, including after a correction. Missing photo rights suppress the image. The published nightly amount is reference information. It does not establish availability or the rate for the selected dates. The English or Russian sample response includes the dates, party size and room preference. It omits the test address, private notes and prices.

The response remains in the private page. No storage, contact, payment, hold, publication or reservation occurs. The information-only exclusion, approval review, owner session, scope and entitlement checks remain in place. To disable, remove the fictional property from inquiryRehearsals. Revert the rehearsal view and its scoped styles together if needed.

[Capacity correction](sovereign-05/publishing/inquiry-retry-390.jpg) · [Reply on mobile](sovereign-05/publishing/result-en-390.jpg) · [Desktop](sovereign-05/publishing/result-en-1440.jpg) · Synthetic owner review.

## Owner decision on a linked proposal

Apply migration 040 before enabling the new review. In the private Studio, prepare G19 in the hotel language, verify G20 recipient and G21 release permissions, and use Publishing to link the independently reviewed request. The linked hotel owner opens **Review and approve proposal**. This is an in-workspace handoff only. The separate G19 calculator still permits other periods and languages. Only the linked twelve-month estimate in the primary proposal language can enter this decision.

On explicit confirmation the existing handoff row keeps the server-generated document, decision time and original owner. The version, hotel, plan, fees, estimate, currency, scope, terms and display grant dates remain fixed. No media, contact address, session or operator evidence enters the document. Each read checks the latest grant, edition, owner, link, qualifying receipt, hold, term and release again. The independent file and database stores cannot share a transaction. Inspect current status before relying on any receipt. A printout cannot reflect later changes.

**Withdraw approval** preserves the document for restricted audit and permanently closes that decision. An owner can still withdraw in Publishing during suspension. Removing the link also closes access. A new decision requires a new independently verified revision and link. Withdrawing approval does not remove the operator's separate G19 display permission. Withdraw that grant separately to withhold the underlying estimate. No signature, outreach permission, entitlement, activation, payment or publication results.

Review the synthetic [desktop proposal](sovereign-05/proposals/decision-1440.jpg) and [mobile decision](sovereign-05/proposals/approved-390.jpg). Roll back by suspending affected links, withdrawing the applicable grants and reverting the application change. Retain migration 040 and restricted records under approved retention controls.

## Linked proposal checks before onboarding

After the first presentation link, Owner overview, Activation checks and Launch review require a current owner decision for commercial readiness. Follow **Review the linked proposal** from Owner overview to the exact edition. Approval opens the independent operator review. The saved decision alone cannot pass the agreement, rights, contact, pricing, capacity or module checks. Registration for free preview and hotels without presentation history keep their original workflow.

Prepare a fresh G23 record after the decision. The existing schema 2 scope now includes a binding to that approval for linked hotels only. Record all independent checks at or after owner approval, within the shortest applicable deadline. Keep the file in the protected property directory. Changing the link or version invalidates earlier evidence even at the same price.

A withdrawal, removed link, disabled presentation capability, suspended access or missing evidence cannot clear the commercial checks. The calculator may remain available under a separate display grant. Use Publishing to resolve access or retire an obsolete link, then obtain a fresh independent review and owner decision. An existing operational plan is unchanged. No public release, signature or payment follows.

For rollback, withhold linked activation evidence and pause commercial onboarding before reverting these surfaces and their server checks together. Retain the decision history. Inspect current source permissions again after any restore.

Review the fictional [operator checks](sovereign-05/proposals/onboarding-1440.jpg) and [withdrawal state](sovereign-05/proposals/paused-390.jpg). Repeat with the disposable handoff and activation pilots.
