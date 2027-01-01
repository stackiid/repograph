"""Exercise Git's legacy lowercase templates without relaxing other paths."""
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from zipfile import ZipFile

from archive import FOLDERS, TOP, TEMPLATES, manifest, verify_zip
from evidence import check_links


class TemplateTests(TestCase):
    def setUp(self):
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name).resolve()
        for name in TOP:
            (self.root/name).touch()
        for name in FOLDERS:
            (self.root/name).mkdir()
        (self.root/".github/ISSUE_TEMPLATE").mkdir()

    def files(self):
        return {k.removeprefix("RepoGraph/"): f for k, f in manifest(self.root).items()}

    def test_legacy_checkout_preserves_contents_and_links(self):
        for key in TEMPLATES:
            path = self.root/key
            path.with_name(path.name.lower()).write_text("# Checklist\n" + key, encoding="utf8")
        (self.root/"README.md").write_text(
            "\n".join(f"[Template]({name}#checklist)" for name in TEMPLATES), encoding="utf8")
        files = self.files()
        self.assertTrue(TEMPLATES <= files.keys())
        check_links(self.root, files)
        archive = self.root/"check.zip"
        with ZipFile(archive, "w") as z:
            for key, path in manifest(self.root).items():
                z.write(path, key)
        verify_zip(archive, manifest(self.root))
        with ZipFile(archive) as z:
            for name in TEMPLATES:
                self.assertEqual(z.read("RepoGraph/"+name).decode(), "# Checklist\n" + name)

    def test_different_case_twins_are_rejected(self):
        first = self.root/".github/ISSUE_TEMPLATE/PROPOSAL.md"
        first.touch()
        alias = first.with_name("proposal.md")
        if alias.exists():
            self.skipTest("This volume cannot store two case variants")
        alias.touch()
        with self.assertRaisesRegex(ValueError, "Ambiguous"):
            manifest(self.root)

    def test_unrelated_lowercase_and_missing_links_still_fail(self):
        other = self.root/"docs/proposal.md"
        other.touch()
        with self.assertRaises(AssertionError):
            check_links(self.root, self.files())
        other.unlink()
        (self.root/"README.md").write_text("[Proposal](.github/ISSUE_TEMPLATE/PROPOSAL.md)")
        with self.assertRaises(AssertionError):
            check_links(self.root, self.files())
