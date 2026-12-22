# ARCHITECT · Hotel Design Studio

SOV-06 · Private preview and owner decision · [Draft #49](https://github.com/margaryanlabs/Atelvian/pull/49) and [Draft #50](https://github.com/margaryanlabs/Atelvian/pull/50)

## Try a design

Open a saved project in Studio, choose **Design studio**, then choose the collection, page, layout, website navigation and guest language. **Preview together** shows a compact website opening and a guest guide for the same hotel and version. **Open website** follows saved pages and visible G11 sections. **Open guide** follows localized suggestions without accepting a guest request. Return through **Architect** to keep the proposed page and layout. **Reset preview** returns to the saved design and hotel language.

**Review changes** compares the saved and proposed values. An authorized owner must check the confirmation and choose **Save design as V…**. Saving appends a private SiteSpec. Review copy, media, G20 checks and G21 candidate eligibility again. To reverse the change, open **Website history**, compare the old version to the current one and restore it through G22. This copies the old site into another new draft. No permission or release history is restored.

| Context | Preview | Confirm in ARCHITECT |
| --- | --- | --- |
| Project manager | Yes | No |
| Owner with missing, suspended, expired or undersized website coverage | Yes | No |
| Covered owner, active approved profile | Other collections and layouts | Page layout, site navigation and separately approved collections |
| Covered owner, no profile binding | Text and available sections | Collection, page layout and site navigation |
| Unrelated account or unavailable bound profile | No | No |

Coverage currently means an active or trial MERIDIAN term with website access and enough rooms. This uses the existing product feature per property. There is no separate design subscription. Ordinary Studio content editing retains its existing rules. For a bound profile the original design remains the default. Each additional collection needs a current operator decision for the exact profile and recipe. The private site version selects the active design. No profile replacement or second guest data source is involved.

## Approve an additional collection

Only a trusted operator with access to the existing [private collection directory](GENESIS_PROFILES.md#operator-workflow) can prepare this permission. Use the approved profile's slug and property UUID, plus an exact stable ID from the table below. Work outside the checkout and any public path. The following command prints a **pending** JSON template to private stdout.

```sh
node scripts/prepare-design-review.mjs SLUG PROPERTY_UUID COLLECTION_ID
```

1. Set `ATELVIAN_COLLECTION_DIR` to the existing operator-owned directory before running the command. Keep the generated record private. Never paste it into a ticket or commit it.
2. Check the hotel identity, selected recipe, the actual website and guide, and the rights for the new use. The template fixes the property, profile digest, original design, alternate ID and recipe revision. Repeat the review after a profile or recipe change. The application never supplies an approval.
3. On approval, set `approved` to true, `source` to a traceable private reference, `approvedAt` to the actual approval time and `expiresAt` to the end of authorization. Both times are Unix milliseconds. Use a new private file with mode 0600 and atomically rename it in the same hotel directory to `studio-design-COLLECTION_ID.json`, for example `studio-design-alpine.json`. An incomplete or invalid record cannot activate the alternate. This record grants no new media, copy, pricing, commercial, public or invitation rights.
4. The owner returns to **Review changes**. Only an eligible selection presents the confirmation. The original G03 files, inventory, G11 sections, stays and billing are unchanged. The approved recipe applies to the website and guide on the next draft. Recheck G12 copy and G20/G21 evidence for that version.

### Withdrawal and interrupted writes

The versioned PostgreSQL draft is the single selection record. The web application reads the files without writing a pointer, replacing the profile or rotating the invitation. Changing the alternate approval invalidates its earlier media paths and open decisions. The original collection retains its previous media revision algorithm. Both designs require valid profile access.

* If the server stops before commit, the saved draft and design audit roll back together. If the response is lost, inspect **Website history** before retrying. Replaying the old decision cannot create a second version.
* Remove the alternate permission to withdraw it. Future reads of that design with private material fail closed. The saved SiteSpec stays in history. With the original profile and invitation still current, an owner can restore a prior original-design version through G22 even without a paid term. If the invitation itself was revoked, the operator must first restore legitimate access. A restore copies the whole selected SiteSpec, including the page content of that version.
* Switching back to a previously used alternate through G22 needs fresh profile approval and eligible coverage. Restoring within a collection keeps the existing G22 rules. Ordinary page and section saves cannot change the collection.
* The decision is checked again after waiting for the site and plan locks. SQL also checks the effective deadline. A file replacement after the last read cannot participate in the database transaction. Subsequent reads enforce current permissions. No automatic rollback silently discards page edits.

## Authored recipes

The schema v1 manifest in [theme-manifest.mjs](../src/theme-manifest.mjs) compiles the collection index, design profiles, world compositions and Royale material references. The immutable recipes have individual revisions and a shared digest. SiteSpec v2 still stores a collection ID and page layouts. History restores the saved specification using the currently installed recipes. A manifest digest invalidates an open review after recipe changes. Pixel-exact archival playback would also need retained renderer and asset versions.

| Stable ID | Default opening | Cover ratio | Display type | Existing reference |
| --- | --- | --- | --- | --- |
| signature | Editorial split | 16/10 | Serif | Warm natural textures |
| metropolitan | Image first | 4/3 | Sans | Precise urban lines |
| heritage | Gallery | 16/10 | Serif | Stone and craft |
| mediterranean | Editorial split | 5/4 | Serif | Sunlit courtyards |
| alpine | Panorama | 21/9 | Serif | Mountain and timber |
| nordic | Image first | 4/5 | Sans | Functional calm |
| imperial | Gallery | 16/9 | Serif | Formal materials |
| coastal | Panorama | 2/1 | Serif | Water and sky |
| urban-loft | Image first | 5/4 | Sans | Industrial detail |
| wellness | Editorial split | 4/3 | Serif | Natural materials |
| desert | Panorama | 21/9 | Serif | Sculptural earth tones |
| avant-garde | Gallery | 16/9 | Sans | Offset Royale composition |

Heritage, Metropolitan, Coastal, Alpine and Mediterranean match names in the master plan. Signature and Imperial merit review for Quiet Luxury and Grand Signature, Nordic for Minimal, and Wellness for Botanical. Nature, Art Deco and Tropical still need authored directions. Urban Loft, Desert and Avant-Garde keep their own identities. No automatic aliases, remapping or new collection approvals.

At SOV-06 the supported slots reflected the current G12 and G13 renderers. Page overrides allow Gallery and Immersive. A missing cover resolves to text. The website switches between inline and compact menus. Guest navigation stays dedicated to the guide. Rooms require inventory, galleries use one or two approved photos, and stories and services require available sections or localized data. A reservations page is a link only. The type classes use existing system fonts. Arrow and arrival motion honor reduced motion. These variants are a subset of the SOV-08 library targets.

## Decision and storage boundaries

* The private handler validates project membership, hotel and draft identity, version, allowed parameters and current profile. The two projections operate on one in-memory candidate. Navigating a different website page does not move the edit target. A trial never inherits prior page approvals.
* The review fingerprint covers hotel path, versioned selection, manifest revision, saved and proposed documents, profile projection and plan version. It does not authorize a write by itself. Studio requires the session, same origin, CSRF, an explicit confirmation and a fresh owner check.
* Foundation takes the existing site and entitlement locks in order. A server callback rechecks profile access after waiting. The next SQL statement verifies role, room limit, feature, expiration, term version and exact saved JSON. The existing draft function enforces the current version. The draft and site.design audit event commit together. External profile files are read separately and cannot share a PostgreSQL transaction.
* There are no guest, stay, payment, booking or publishing writes. Existing public Architect examples and in-memory proposals remain separate. No new service, database grant, migration or browser dependency.

## Reproduce

Use Node 22, the existing Chromium and Playwright QA environment and the disposable database setup documented for GENESIS. Set `ARCHITECT_QA` to a private screenshot directory for `node scripts/verify-studio-browser.cjs`. Set `ARCHITECT_DB_QA` for `ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE node scripts/verify-factory-postgres.cjs` only with a local disposable PostgreSQL container. Run `npm run verify:release` and `CHROME_BIN=/usr/bin/chromium npm run verify:magnum:browser` separately. [Visual evidence](VISUAL_ACCEPTANCE.md#architect-design-studio) uses synthetic hotels exclusively.

Set `ARCHITECT_TRANSITION_QA` to capture the five transition states in the disposable harness. Append `--architect-pilot` for the separate V1 photo comparison. Omit the flag for the full GENESIS regression, where G22 has withdrawn the hero. Use different output directories. The interruption test adds and removes an audit constraint **only** inside the isolated test cluster. [Transition comparisons](VISUAL_ACCEPTANCE.md#architect-approved-collections).

## Private Cinema

Open **Studio → Design studio → Cinema** on a current private draft. Choose collection, page, layout, website navigation and guest language in Preview first. The three possible chapters use the selected website page, a distinct rooms page if it exists and the guest guide. When starting from rooms, there are two chapters. Select a chapter number or use Left, Right, Home and End on the chapter links. Open the full website page or guide from the active frame. Architect returns to the same trial. Use Review separately to decide whether to save a change.

* The new GET surface uses the same hotel, membership, draft version, profile and strict parameter checks as the paired view. The website keeps its property locale. The guide uses the selected supported language. A trial remains private and can include draft copy. No writes, approval, new media permission, external player or publication.
* Composition reads G12 and G13 projections. G12 chooses eligible photos, deduplicates a gallery pair and respects hidden room sections. The optional rooms chapter lists only names already in its projection. Focus metadata controls both cropping and camera origin. A missing opening image leaves a title on the collection primary color. Rights are checked on a fresh request. A revoked file is denied on refetch. Previously displayed pixels cannot be withdrawn from a browser.
* The document contains ordinary chapter links and articles. Only the Cinema response permits the exact local script via matching CSP and integrity hashes. If scripting is unavailable, scroll through the articles. With scripting, inactive chapters are inert. Play tour starts one pass. Pause, Resume and Replay use the browser animation clock. Escape pauses and requests exit from native full screen. Availability of full screen depends on the browser.
* Reduced motion, a reported low resource budget or unavailable Web Animations keeps manual selection. No asset prefetch service, session replay, persistent client state, new library, migration or Markarian runtime. The Cinema stylesheet is isolated from G21. The existing website stylesheet still hashes to `4e298734d23edefdd35dd913298998aa9e08397859eab6d41dfbf61828cfd78c` (SHA-256, also checked on 071ba3e).

### Reproduce Cinema

Use a private output directory and the local disposable setup above. Run `ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE CINEMA_QA=/path/to/private/output node scripts/verify-factory-postgres.cjs --cinema-pilot`. This creates a synthetic Juniper Court V1, exercises the private browser with separate accounts and withdraws fixture approvals. The [screens and checks](VISUAL_ACCEPTANCE.md#private-cinema) include an independent capture of the paired view on 071ba3e. The default GENESIS run and the focused Cinema run are separate.

## Design Library

SOV-08 · [Draft #52](https://github.com/margaryanlabs/Atelvian/pull/52) · [Visual comparisons](VISUAL_ACCEPTANCE.md#design-library)

1. Open **Studio → Design studio**. Set the collection, target page and guest language, then choose **Preview together**. Enter **Library** for the full G12 page with all visible sections and real internal navigation.
2. Choose the page opening and site navigation. Use **Preview design** to apply both in the trial. The arrows step through the twelve openings from the last rendered choice. **Reset to saved** discards the proposed changes. The studio preview and Cinema remain available through **Architect**.
3. **Review changes** separates the collection, the opening of the selected page and navigation across the website. The existing owner and MERIDIAN checks govern confirmation. The ordinary editor can still change content and move pages. Change a Library-specific layout through Design studio.
4. **Website history** shows both navigation settings even for a navigation-only difference. Restore the selected SiteSpec as a new draft. Check current media permissions, copy and candidate eligibility again.

### Compatibility and storage

The [registry](../src/design-library.mjs) supplies the IDs to SiteSpec, the theme manifest, projections and controls. Existing `editorial` still follows the collection family. Explicit `split` pins the editorial split. The optional site-wide `navigation` key is absent for Automatic, preserving the existing canonical v2 shape. The G13 guide retains its own navigation. Cinema maps new openings to its existing shot treatments.

Inline falls back to Menu beyond five pages or a label of more than 25 characters. Centered does so beyond eight pages or 32 characters. The Library reports the effective mode. Key pages uses only existing rooms and contact pages other than the active page. All modes keep the full list reachable on compact screens. Missing media uses the collection’s text treatment, with no substitution of unapproved photos. A diptych may use one approved subject.

The preview and write paths use one proposal function. The signed-in review covers the manifest, selection, proposal, current profile, authorization and exact Library stylesheet path. The generic PostgreSQL save compares the site navigation and the slug-to-layout mapping for Library-specific openings while allowing page reordering and legacy content edits. The existing site version, owner, profile and entitlement controls still apply to design changes. G21 hashes the rendered pages. New treatments link a stylesheet named by its content digest. Parent pages keep their original HTML and base stylesheet when the extra CSS is unnecessary. No database migration or script is required.

### Reproduce the library pilot

Use Node 22, the existing Playwright environment and the local disposable PostgreSQL setup. Supply a private path to `ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE LIBRARY_QA=/path/to/private/output node scripts/verify-factory-postgres.cjs --library-pilot`. The pilot creates only synthetic records. Run the default harness and `--cinema-pilot` separately. Keep all three output directories separate.

## Hotel Journal

In the private Library choose Site details → Hotel Journal → Preview design. Reset to saved discards the proposal. Review changes shows both editions. Only the current owner with website coverage can confirm. The site-wide optional field is `edition: "journal"`. Classic omits it. G22 can append a prior Classic version, and reapplying Journal requires coverage even within the same collection.

Place a Rooms section in G11 to show the register with approved room names, descriptions, occupancy, floor area and reference rates. A visible Contact page with an approved phone or email provides a local next step. Use consecutive Feature sections to compose a spread with approved images, titles and captions. Another section ends the spread. Repeated images keep their captions. Story, text, service and contact content follow existing approvals. Media withdrawal also applies to older versions. No reservation, availability request, payment, delivery or change to the guest guide follows from selecting the edition.

## Room and gallery editions

Select the room page in the private Design Library. Under Site details, try a layout and choose Preview design. Use Reset to saved to discard the trial. Each edition pairs room and gallery compositions across the site. The original opening and navigation choices remain independent.

| Edition | Room layout | Feature sequence |
| --- | --- | --- |
| [Room portraits](sovereign-08/rooms/portraits-1440.jpg) | Alternating photo and description | Paired arches |
| [Travel atlas](sovereign-08/rooms/atlas-390.jpg) | Two columns on larger screens | Wide, narrow and full-width plates |
| [Grand salon](sovereign-08/rooms/salon-390.jpg) | Centered full entries | Alternating captions |
| [Room catalogue](sovereign-08/rooms/catalogue-1440.jpg) | Compact columns with aligned rates | Square contact sheet |
| [Panorama album](sovereign-08/rooms/panorama-1440.jpg) | Wide photographs with split pricing | Landscape sequence |
| [Field notebook](sovereign-08/rooms/notebook-390.jpg) | Small studies beside the text | Margin illustrations |

The images above are synthetic layout fixtures. They do not attest to the accuracy of any room photo. Classic and Hotel Journal remain available. Compare actual room contents, photographs and pricing with the owner. The approved room order binds each category slot. The renderer avoids repeating the cover, authored feature photographs and identical image files. Missing photographs leave a readable text entry. Rates remain indicative. The Contact link needs a visible contact destination. No booking or public access is created.

Only an owner with current website coverage can save a new edition or restore a different non-default edition. Check review permissions again after a change. Use History to append an earlier version. Return to Classic before reverting support for newly persisted edition IDs. Retain support for reading any saved versions. Run the disposable Journal pilot for preview, restore, rights withdrawal and session checks. Remaining design breadth, independent devices and owner approval are still open.
