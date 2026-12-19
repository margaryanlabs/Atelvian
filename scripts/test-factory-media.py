"""Offline QA for the optional Pillow CLI. No live property input."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

from PIL import Image

SCRIPTS = Path(__file__).resolve().parent


class PrivatePhotos(unittest.TestCase):
    def setUp(self):
        sandbox = tempfile.TemporaryDirectory()
        self.addCleanup(sandbox.cleanup)
        self.root = Path(sandbox.name)
        self.masters = self.root / "masters"
        self.masters.mkdir(mode=0o700)
        self.stage = self.root / "pending"

    def run_cli(self, *roles, code):
        inventory = {"schemaVersion": 1, "profileSha256": "e" * 64,
                     "media": {r: {} for r in roles}}
        result = subprocess.run([sys.executable, "-I", SCRIPTS / "prepare-factory-media.py",
                                 self.masters, self.stage], text=True,
                                input=json.dumps(inventory), capture_output=True, timeout=40)
        self.assertEqual(result.returncode, code, result.stderr)

    def test_responsive_decode_and_no_exif_or_overwrite(self):
        photo = Image.new("RGB", (2400, 1440), "#37463c")
        exif = Image.Exif()
        exif[315] = "QA metadata"
        photo.save(self.masters / "hero.jpg", exif=exif)
        self.run_cli("hero", code=0)
        report = json.loads((self.stage / "review.json").read_text())
        self.assertFalse(report["approved"])
        variants = report["files"]["hero"]["variants"]
        self.assertEqual([v["width"] for v in variants], [1920, 640, 1280])
        for variant in variants:
            path = self.stage / "media" / variant["file"]
            self.assertEqual(path.stat().st_mode & 0o077, 0)
            self.assertEqual(hashlib.sha256(path.read_bytes()).hexdigest(), variant["sha256"])
            with Image.open(path) as image:
                self.assertEqual(image.width, variant["width"])
                self.assertFalse(image.getexif())
        self.run_cli("hero", code=1)

    def test_private_sources_and_incomplete_inventory(self):
        def put(role, size=(800, 600)):
            Image.new("RGB", size, "#463d23").save(self.masters / (role + ".png"))
        put("room")
        put("same")
        put("tiny", (100, 50))
        put("ambiguous")
        (self.masters / "ambiguous.jpg").write_bytes(b"")
        (self.masters / "invalid.webp").write_bytes(b"incomplete")
        (self.masters / "linked.png").symlink_to(self.masters / "room.png")
        expected = dict(room="reference_only", same="duplicate", tiny="too_small",
                        ambiguous="ambiguous", invalid="invalid", linked="invalid", lake="missing")
        self.run_cli(*expected, code=2)
        rows = json.loads((self.stage / "review.json").read_text())["files"]
        self.assertEqual({k: r["status"] for k, r in rows.items()}, expected)
        self.assertEqual(sorted(p.name for p in (self.stage / "media").iterdir()),
                         ["room.640.webp", "room.webp"])

    def test_reject_untrusted_paths(self):
        self.run_cli("../hotel", code=1)
        self.masters.chmod(0o755)
        self.run_cli("hero", code=1)
        self.assertFalse(self.stage.exists())

    def test_review_existing_fictional_study(self):
        shutil.copyfile(SCRIPTS / "fixtures/genesis/villa.webp", self.masters / "villa.webp")
        self.run_cli("villa", code=2)
        rows = json.loads((self.stage / "review.json").read_text())["files"]
        variants = rows["villa"]["variants"]
        self.assertEqual([v["width"] for v in variants], [1672, 640, 1280])
        self.assertLess(variants[1]["bytes"], variants[0]["bytes"])


if __name__ == "__main__":
    unittest.main()
