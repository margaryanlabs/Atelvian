# SIGNATURE / Ivory House — photographic production brief

Fictional property, not a real hotel or a booking offer. All imagery must be original-generated for this collection or licensed for commercial use, with recorded rights and explicit approval. Do not copy the Villa Aurelia library, use unrelated property photos, or imply that an architectural illustration is a photo.

## Art direction
Contemporary courtyard retreat. Warm ivory limestone, pale oak, flax textiles, aged bronze, olive trees. Quiet luxury; Mediterranean light, understated detailing; consistent rectangular courtyard, single two-storey building with flat roof and deep shaded loggias. Exterior and interiors must match. No visible trademarks, signage, people, text overlays, watermarks, or implausible architectural features.

| Role | Shot |
|---|---|
| hero | Wide establishing image, warm late-afternoon light, central courtyard and two-storey limestone facade; leave negative space for typography. |
| arrival | Approach through the same stone portal with oak doors and olive trees. |
| lobby | Same limestone flooring and bronze accents; low linen seating, soft natural light. |
| suite | Large corner suite, courtyard-facing, king bed, oak furniture, warm ivory linen. |
| deluxe | Mid-size room, recessed window and reading chair, same finishes. |
| classic | Compact room, same building and restrained material language. |
| bathroom | Limestone basin, walk-in shower, brushed bronze. |
| dining | Covered courtyard breakfast terrace with neutral table settings. |
| grounds | Courtyard from opposite side; maintain facade and garden continuity. |
| experience | Quiet reading lounge overlooking olive garden. |
| detail | Close-up of stone, linen, oak and bronze junction. |
| evening | Same exterior architecture as hero, blue-hour warm interior lights. |

Produce the hero first; use it as visual reference for subsequent shots. Review all 12 together before approval. Preserve separate masters (minimum long edge 2400px). Export non-animated WebP at widths 640, 1280 and 1920, with the same crop and ratio per role, no upscaling, each under 2 MiB. Browser image decoding and a visual contact sheet are required before sign-off; the registry validates headers and integrity, not aesthetics or licensing authenticity.

## Local import
Place derivatives in public/private-collection/concept-media/signature/<role>-<width>.webp. The manifest stays empty until the assets and rights are verified. Use scripts/register-concept-media.mjs after approval to calculate actual dimensions and SHA256 from files and write the manifest. The manifest records provenance; originals remain outside the served directory. Never add private guest/property images to this fictional registry. The renderer selects a photo-led layout only for a full validated pack. No upload, generation, or paid service is executed by the import script.

## Acceptance
- 12 distinct original compositions, 36 derivatives, no cross-collection duplicate byte hashes.
- All original masters reviewed for consistent architecture.
- Real photographs or original generated photoreal imagery labeled as fictional conceptual visuals.
- 320/390/829/1440/1920 width checks, image decode and gallery navigation.
- Real hotel profile and existing demo reservations unchanged; applying a style preserves hotel identity and its own media.

## PERFECTION P02 — first reference
Generated original fictional courtyard reference c73e5542-c1d3-4dbe-9f02-fccfebb738cd on 2026-12-16. Actual source 1672 × 941 pixels, SHA256 04ca1962ec852afa26010bc03bbde87e76b2359abd8234e388292dbc29f4125a. This is a visual reference, not an approved master: it does not meet the 2400px long-edge requirement. No upscaling. The other eleven roles remain to be produced, using this architecture as reference.

New offline staging command:
`python scripts/prepare-concept-media.py signature /path/to/masters /path/to/non-public-staging`

Requires Pillow. Generates only derivatives supported by the original dimensions, decodes each derivative, records SHA256 and exact dimensions, detects duplicate decoded pixels and invalid or ambiguous sources, and writes a non-approved review.json. It refuses nested source/output and public staging paths. Existing staging is not overwritten. A complete review report is not approval; use the existing explicit registration procedure only after full media and rights review.

Actual reference staging: 640 × 360 WebP (80,208 bytes), 1280 × 720 WebP (265,422 bytes). No 1920 variant. Binary files are local to the working environment, not committed: direct binary transfer from the generated file to GitHub was unavailable. Manifest stays empty; the current hosted collection remains an architectural sketch. No release or paid service used.


## PERFECTION P08.2 — courtyard reference iteration
Generated fictional courtyard image 2c46161b-dd69-4d87-8f7c-6457c3ab2c21. Actual PNG dimensions 1672 × 941; SHA256 acc76eada7ea7ca89635a64480644a9e92bae479d1cd11e8f5d39890ab6fb85d. This is an unapproved reference, not a replacement approved master. Architecture direction remains rectangular limestone facade, flat roof, recessed loggias, olive planting and reflecting pool.

Local derivatives were generated without upscaling and decoded:
- 640 × 360, 79,422 bytes, SHA256 f8516f1227b751fa10cba239e14f694c7f779424236f17c9d17e1586b925b2e0.
- 1280 × 720, 274,984 bytes, SHA256 37058061b962a318d1efdcbb325faaaf92c24da2fa36297e19a1e60f5f8db5d5.

A second generation returned a composite presentation mockup rather than a standalone interior. Rejected: it includes misleading completion labels, inconsistent architecture and no separate masters. Do not extract its tiles or use it as a verification record. No 1920 derivative, approved asset pack, binary Git upload or hosted release. Manifest remains unchanged. Next gate: independently rendered masters matching the architectural reference and native resolution requirements.
