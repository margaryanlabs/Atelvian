"""Offline private photo staging. Adapted from #28 prepare-concept-media.py at 16b02f0.

Pass pending prepare-factory-review JSON on stdin. Never writes to a hotel directory.
"""
import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import re
import stat
import sys

from PIL import Image, ImageOps, __version__ as pillow_version

LIMIT = 2 * 1024 * 1024
MAX_INPUT = 24 * 1024 * 1024
SIZES = (640, 1280, 1920)
REPO = Path(__file__).resolve().parents[1]


def private_dir(path):
    if (not path.is_absolute() or path.resolve() != path or
            path == REPO or REPO in path.parents or "public" in path.parts or
            not path.is_dir() or path.stat().st_mode & 0o077):
        raise ValueError("Use absolute private directories outside the checkout")


def read_master(path):
    with os.fdopen(os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK), "rb") as src:
        info = os.fstat(src.fileno())
        if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or not 0 < info.st_size <= MAX_INPUT:
            raise ValueError("Invalid master")
        raw = src.read(MAX_INPUT + 1)
        if len(raw) != info.st_size:
            raise ValueError("Changed master")
    with Image.open(io.BytesIO(raw), formats=["JPEG", "PNG", "WEBP"]) as im:
        if (getattr(im, "n_frames", 1) != 1 or max(im.size) > 8192 or
                im.width * im.height > 24000000):
            raise ValueError("Invalid master size or animation")
        oriented = ImageOps.exif_transpose(im)
        mode = "RGBA" if oriented.has_transparency_data else "RGB"
        photo = oriented.convert(mode)
        photo.info.clear()
        return photo, hashlib.sha256(raw).hexdigest()


def encode(photo, width):
    height = round(photo.height * width / photo.width)
    if not 200 <= height <= 2500:
        raise ValueError("Unsupported aspect ratio")
    derivative = photo.resize((width, height), Image.Resampling.LANCZOS)
    for quality in (88, 82, 76, 70):
        buf = io.BytesIO()
        derivative.save(buf, "WEBP", quality=quality, method=6)
        data = buf.getvalue()
        if len(data) <= LIMIT:
            break
    else:
        raise ValueError("Oversized derivative")
    with Image.open(io.BytesIO(data), formats=["WEBP"]) as check:
        check.load()
        if check.size != (width, height) or check.n_frames != 1 or check.getexif():
            raise ValueError("Derivative decode failed")
    return data, {"width": width, "height": height, "bytes": len(data),
                  "sha256": hashlib.sha256(data).hexdigest()}


def prepare(review, masters, staging):
    private_dir(masters)
    private_dir(staging.parent)
    if (not staging.is_absolute() or staging.name in ("", ".", "..", "public", "media") or
            staging.resolve() != staging or masters == staging or masters in staging.parents):
        raise ValueError("Independent new staging directory required")
    media = review.get("media")
    if (review.get("schemaVersion") != 1 or not isinstance(media, dict) or not 1 <= len(media) <= 128
            or not re.fullmatch("[0-9a-f]{64}", review.get("profileSha256", ""))
            or not all(re.fullmatch("[a-z][a-z0-9-]{0,50}", key) for key in media)):
        raise ValueError("Invalid profile inventory")
    staging.mkdir(mode=0o700)
    out = staging / "media"
    out.mkdir(mode=0o700)
    report = {"approved": False, "profileSha256": review["profileSha256"],
              "pillow": pillow_version, "files": {}}
    sources = {}
    for source in masters.iterdir():
        if source.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp"):
            sources.setdefault(source.stem, []).append(source)
    seen = {}
    for role in media:
        matches = sources.get(role, [])
        entry = {"status": "missing", "variants": []}
        report["files"][role] = entry
        if not matches:
            continue
        if len(matches) != 1:
            entry["status"] = "ambiguous"
            continue
        try:
            photo, digest = read_master(matches[0])
            width, height = photo.size
            pixels = hashlib.sha256(str((photo.mode, photo.size)).encode())
            pixels.update(photo.tobytes())
            entry.update(sha256=digest, width=width, height=height)
            if pixels.digest() in seen:
                entry.update(status="duplicate", duplicateOf=seen[pixels.digest()])
                continue
            largest = min(width, max(SIZES))
            if largest < min(SIZES):
                entry["status"] = "too_small"
                continue
            widths = [largest] + [w for w in SIZES if w < largest]
            outputs = []
            for size in widths:
                data, info = encode(photo, size)
                name = role + ("" if size == largest else f".{size}") + ".webp"
                outputs.append((name, data, info))
        except (OSError, ValueError, SyntaxError, Image.DecompressionBombError):
            entry["status"] = "invalid"
            continue
        for name, data, info in outputs:
            with (out / name).open("xb") as target:
                target.write(data)
            entry["variants"].append({"file": name, **info})
        seen[pixels.digest()] = role
        entry["status"] = ("ready_for_review" if max(width, height) >= 2400 and
                           width >= 1920 else "reference_only")
    with (staging / "review.json").open("x", encoding="utf-8") as target:
        json.dump(report, target, indent=2)
        target.write("\n")
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("masters", type=Path)
    parser.add_argument("staging", type=Path)
    args = parser.parse_args()
    os.umask(0o077)
    try:
        pending = json.loads(sys.stdin.buffer.read(512 * 1024 + 1))
        results = prepare(pending, args.masters, args.staging)
    except (AttributeError, TypeError, OSError, ValueError):
        sys.exit("Check the profile inventory and private input and output directories.")
    blocked = sum(r["status"] != "ready_for_review" for r in results["files"].values())
    print(f"Private review generated. {blocked} files require attention. No approval issued.")
    sys.exit(2 if blocked else 0)
