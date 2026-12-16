"""Prepare local, unapproved concept photo derivatives. Requires Pillow.
Never upscale, write into public assets, or grant approval.
Usage: python scripts/prepare-concept-media.py signature /path/to/masters /path/to/staging
Masters: hero.png, arrival.png, ... (one image per role, PNG/JPEG/WebP).
"""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageOps

ROLES = ("hero", "arrival", "lobby", "suite", "deluxe", "classic",
         "bathroom", "dining", "grounds", "experience", "detail", "evening")
SIZES = (640, 1280, 1920)
IDS = ("signature", "imperial", "metropolitan", "mediterranean", "alpine",
       "nordic", "heritage", "coastal", "urban-loft", "wellness", "desert", "avant-garde")
LIMIT = 2 * 1024 * 1024

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def prepare(collection, masters, staging):
    masters, staging = masters.resolve(), staging.resolve()
    if not masters.is_dir():
        raise ValueError("Masters directory does not exist")
    if staging == masters or masters in staging.parents or staging in masters.parents:
        raise ValueError("Masters and staging must be independent directories")
    if "public" in staging.parts or "concept-media" in staging.parts:
        raise ValueError("Use a separate non-public staging directory")
    out = staging / collection
    out.mkdir(parents=True, exist_ok=False)
    report = {"collection": collection, "approved": False, "roles": []}
    seen = set()
    for role in ROLES:
        matches = [p for p in masters.iterdir() if p.is_file() and
                   p.stem == role and p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp")]
        entry = {"role": role, "status": "missing", "variants": []}
        report["roles"].append(entry)
        if not matches:
            continue
        if len(matches) != 1:
            entry["status"] = "ambiguous"
            continue
        source = matches[0]
        try:
            with Image.open(source) as im:
                if getattr(im, "n_frames", 1) != 1:
                    raise ValueError("Animated master")
                photo = ImageOps.exif_transpose(im).convert("RGB")
                width, height = photo.size
                source_hash = digest(source)
                # Pixel digest catches identical decoded images with different metadata.
                pixel_hash = hashlib.sha256(str(photo.size).encode()+photo.tobytes()).hexdigest()
                entry.update(source=source.name, sha256=source_hash, width=width, height=height)
                if pixel_hash in seen:
                    entry["status"] = "duplicate"
                    continue
                seen.add(pixel_hash)
                entry["status"] = "ready_for_review" if max(width, height) >= 2400 and width >= 1920 else "reference_only"
                for size in SIZES:
                    if width < size:
                        continue
                    h = round(height * size / width)
                    if not 200 <= h <= 2500:
                        continue
                    target = out / f"{role}-{size}.webp"
                    derivative = photo.resize((size, h), Image.Resampling.LANCZOS)
                    for quality in (88, 82, 76, 70):
                        derivative.save(target, "WEBP", quality=quality, method=6)
                        if target.stat().st_size <= LIMIT:
                            break
                    if target.stat().st_size > LIMIT:
                        target.unlink()
                        continue
                    with Image.open(target) as check:
                        check.load()
                        if check.size != (size, h) or check.format != "WEBP":
                            raise ValueError("Derivative decode failed")
                    entry["variants"].append({"width": size, "height": h,
                        "bytes": target.stat().st_size, "sha256": digest(target)})
                if len(entry["variants"]) != len(SIZES):
                    entry["status"] = "reference_only"
        except (OSError, ValueError) as exc:
            entry["status"] = "invalid"
            entry["error"] = str(exc)
            for target in out.glob(f"{role}-*.webp"):
                target.unlink()
            entry["variants"] = []
    report["ready_for_review"] = all(r["status"] == "ready_for_review" for r in report["roles"])
    (out / "review.json").write_text(json.dumps(report, indent=2)+"\n", encoding="utf-8")
    return report

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("collection", choices=IDS)
    parser.add_argument("masters", type=Path)
    parser.add_argument("staging", type=Path)
    args = parser.parse_args()
    result = prepare(args.collection, args.masters, args.staging)
    print(json.dumps(result, indent=2))
