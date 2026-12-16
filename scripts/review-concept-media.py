"""Build a local contact sheet from staged concept media; never approve or publish.
Usage: python scripts/review-concept-media.py /path/to/staging/signature
Requires Pillow. Exit 1 if any role is missing or cannot be verified.
"""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

ROLES = ("hero", "arrival", "lobby", "suite", "deluxe", "classic",
         "bathroom", "dining", "grounds", "experience", "detail", "evening")
SIZES = (640, 1280, 1920)


def review(directory):
    directory = directory.resolve()
    if "public" in directory.parts or "concept-media" in directory.parts:
        raise ValueError("Use non-public staging")
    report = json.loads((directory / "review.json").read_text(encoding="utf-8"))
    if report.get("approved") is not False or report.get("collection") != directory.name:
        raise ValueError("Invalid staging report")
    entries = report["roles"]
    if len(entries) != len(ROLES) or {r["role"] for r in entries} != set(ROLES):
        raise ValueError("Invalid role inventory")
    entries = {r["role"]: r for r in entries}
    sheet = Image.new("RGB", (1440, 1190), "#eee9e0")
    draw = ImageDraw.Draw(sheet)
    draw.text((24, 20), f"ATELVIAN / {directory.name.upper()} / UNAPPROVED CONTACT SHEET", fill="#242424")
    failures = []
    seen = set()
    for i, role in enumerate(ROLES):
        x, y = 24 + i % 3 * 472, 60 + i // 3 * 278
        entry = entries[role]
        preview = None
        try:
            variants = entry["variants"]
            widths = [v["width"] for v in variants]
            if len(widths) != len(set(widths)) or not set(widths).issubset(SIZES):
                raise ValueError("Invalid derivative inventory")
            best_width = 0
            for variant in variants:
                width = variant["width"]
                path = directory / f"{role}-{width}.webp"
                data = path.read_bytes()
                digest = hashlib.sha256(data).hexdigest()
                if not 200 <= variant["height"] <= 2500 or len(data) > 2 * 1024 * 1024 or digest != variant["sha256"] or digest in seen:
                    raise ValueError("Invalid or duplicate derivative")
                seen.add(digest)
                with Image.open(path) as im:
                    im.load()
                    if im.format != "WEBP" or getattr(im, "n_frames", 1) != 1 or im.size != (width, variant["height"]):
                        raise ValueError("Invalid image decode or dimensions")
                    if width > best_width:
                        preview = ImageOps.contain(im.convert("RGB"), (444, 238))
                        best_width = width
            if entry["status"] != "ready_for_review" or set(widths) != set(SIZES):
                raise ValueError("Incomplete master or derivatives")
            if entry["width"] < 1920 or max(entry["width"], entry["height"]) < 2400:
                raise ValueError("Master below minimum resolution")
        except (KeyError, TypeError, OSError, ValueError) as exc:
            failures.append({"role": role, "error": str(exc)})
        draw.rectangle((x, y, x+444, y+238), fill="#d9d2c5")
        if preview is not None:
            sheet.paste(preview, (x+(444-preview.width)//2, y+(238-preview.height)//2))
        draw.text((x, y+245), f"{i+1:02d} / {role.upper()} / " + ("CHECK FAILED" if failures and failures[-1]["role"] == role else "REVIEW REQUIRED"), fill="#242424")
    output = directory / "contact-sheet.png"
    # Do not replace an earlier review artifact silently.
    with output.open("xb") as f:
        sheet.save(f, format="PNG")
    return {"collection": directory.name, "approved": False, "verified_roles": len(ROLES)-len(failures), "failures": failures, "contact_sheet": str(output)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    result = review(parser.parse_args().directory)
    print(json.dumps(result, indent=2))
    raise SystemExit(bool(result["failures"]))
