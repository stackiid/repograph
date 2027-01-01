from unittest import TestCase
from tempfile import TemporaryDirectory
from pathlib import Path
from archive import ASSETS, TOP, FOLDERS, manifest
import json

class AssetTests(TestCase):
    def test_asset_allowlist(self):
        assets = json.loads(Path("tests/ui/assets.json").read_text())
        self.assertEqual(set(assets), ASSETS)
        with TemporaryDirectory() as temp:
            root = Path(temp)
            for name in TOP:
                (root / name).touch()
            for name in FOLDERS:
                (root / name).mkdir()
            for name in assets:
                path = root / name
                path.parent.mkdir(exist_ok=True, parents=True)
                path.touch()
            self.assertTrue(all("RepoGraph/" + item in manifest(root) for item in ASSETS))
            for bad in ["public/unreviewed.webp", "public/unreviewed.png", "src/copied.png", "src/shared/brand/assets/debug.svg",
                        "src/shared/theme/fonts/private.woff2", "docs/secret.txt"]:
                file = root / bad
                file.touch()
                with self.assertRaises(ValueError):
                    manifest(root)
                file.unlink()
