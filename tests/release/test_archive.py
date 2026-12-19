from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from zipfile import ZipFile, ZipInfo
import warnings

from archive import verify_zip, manifest, TOP, FOLDERS


class ReleaseArchiveTests(TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.folder = Path(temp.name)
        self.file = self.folder / "source.zip"
        self.original = self.folder / "original"
        self.original.write_bytes(b"original")
        self.name = "RepoGraph/src/index.ts"
        self.expected = {self.name: self.original}

    def test_only_expected_files(self):
        for bad in ("../index.ts", "/tmp/file", "RepoGraph/.env", "RepoGraph/dist/index.html",
                    "RepoGraph/src/Index.ts", "RepoGraph/src\\index.ts"):
            with self.subTest(bad=bad):
                with ZipFile(self.file, "w") as z:
                    z.writestr(bad, b"original")
                with self.assertRaises(ValueError):
                    verify_zip(self.file, self.expected)

    def test_duplicate(self):
        with ZipFile(self.file, "w") as z, warnings.catch_warnings():
            warnings.filterwarnings("ignore", message="Duplicate name")
            for _ in range(2):
                z.writestr(self.name, b"original")
        with self.assertRaises(ValueError):
            verify_zip(self.file, self.expected)

    def test_link(self):
        with ZipFile(self.file, "w") as z:
            info = ZipInfo(self.name)
            info.external_attr = 0o120777 << 16
            z.writestr(info, b"original")
        with self.assertRaises(ValueError):
            verify_zip(self.file, self.expected)

    def test_wrong_size_or_content(self):
        for payload in (b"x", b"tampered"):
            with ZipFile(self.file, "w") as z:
                z.writestr(self.name, payload)
            with self.assertRaises(ValueError):
                verify_zip(self.file, self.expected)

    def test_exclusions_and_case_collisions(self):
        for name in TOP:
            (self.folder / name).touch()
        for name in FOLDERS:
            (self.folder / name).mkdir()
        for name in ("trace.log", "helper.pyc", "artifact.zip"):
            (self.folder / "src" / name).touch()
        self.assertEqual(len(manifest(self.folder)), len(TOP))
        (self.folder / "src/A.ts").touch()
        if (self.folder / "src/a.ts").exists():
            return
        (self.folder / "src/a.ts").touch()
        with self.assertRaises(ValueError):
            manifest(self.folder)
