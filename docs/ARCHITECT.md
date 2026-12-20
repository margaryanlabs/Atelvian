# ARCHITECT · Hotel Design Studio

SOV-06 · Private preview and owner decision · [Draft #49](https://github.com/margaryanlabs/Atelvian/pull/49)

## Try a design

Open a saved project in Studio, choose **Design studio**, then choose the collection, page, layout and guest language. **Preview together** shows a compact website opening and a guest guide for the same hotel and version. **Open website** follows saved pages and visible G11 sections. **Open guide** follows localized suggestions without accepting a guest request. Return through **Architect** to keep the proposed page and layout. **Reset preview** returns to the saved design and hotel language.

**Review changes** compares the saved and proposed values. An authorized owner must check the confirmation and choose **Save design as V…**. Saving appends a private SiteSpec. Review copy, media, G20 checks and G21 candidate eligibility again. To reverse the change, open **Website history**, compare the old version to the current one and restore it through G22. This copies the old site into another new draft. No permission or release history is restored.

| Context | Preview | Confirm in ARCHITECT |
| --- | --- | --- |
| Project manager | Yes | No |
| Owner with missing, suspended, expired or undersized website coverage | Yes | No |
| Covered owner, active approved profile | Other collections and layouts | Page layout within the approved collection |
| Covered owner, no profile binding | Text and available sections | Collection and page layout |
| Unrelated account or unavailable bound profile | No | No |

Coverage currently means an active or trial MERIDIAN term with website access and enough rooms. This uses the existing product feature per property. There is no separate design subscription. Ordinary Studio content editing retains its existing rules. G03 verifies the profile against the saved collection. Replacing a bound collection requires a compatible, independently reviewed profile transition. Skipping this check would break access to approved material.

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

The supported slots reflect the current G12 and G13 renderers. Page overrides allow Gallery and Immersive. A missing cover resolves to text. The website switches between inline and compact menus. Guest navigation stays dedicated to the guide. Rooms require inventory, galleries use one or two approved photos, and stories and services require available sections or localized data. A reservations page is a link only. The type classes use existing system fonts. Arrow and arrival motion honor reduced motion. These variants are a subset of the SOV-08 library targets.

## Decision and storage boundaries

* The private handler validates project membership, hotel and draft identity, version, allowed parameters and current profile. The two projections operate on one in-memory candidate. Navigating a different website page does not move the edit target. A trial never inherits prior page approvals.
* The review fingerprint covers hotel path, versioned selection, manifest revision, saved and proposed documents, profile projection and plan version. It does not authorize a write by itself. Studio requires the session, same origin, CSRF, an explicit confirmation and a fresh owner check.
* Foundation takes the existing site and entitlement locks in order. A server callback rechecks profile access after waiting. The next SQL statement verifies role, room limit, feature, expiration, term version and exact saved JSON. The existing draft function enforces the current version. The draft and site.design audit event commit together. External profile files are read separately and cannot share a PostgreSQL transaction.
* There are no guest, stay, payment, booking or publishing writes. Existing public Architect examples and in-memory proposals remain separate. No new service, database grant, migration or browser dependency.

## Reproduce

Use Node 22, the existing Chromium and Playwright QA environment and the disposable database setup documented for GENESIS. Set `ARCHITECT_QA` to a private screenshot directory for `node scripts/verify-studio-browser.cjs`. Set `ARCHITECT_DB_QA` for `ATELVIAN_CONFIRM_DISPOSABLE=YES_DISPOSABLE node scripts/verify-factory-postgres.cjs` only with a local disposable PostgreSQL container. Run `npm run verify:release` and `CHROME_BIN=/usr/bin/chromium npm run verify:magnum:browser` separately. [Visual evidence](VISUAL_ACCEPTANCE.md#architect-design-studio) uses synthetic hotels exclusively.
