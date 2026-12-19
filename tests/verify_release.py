"""Verify the registry and optionally compare a packaged checkout with this tree."""
from pathlib import Path, PurePosixPath
from zipfile import ZipFile
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs" / "features"
EXCLUDED = {"node_modules", ".git", "dist", "coverage", "__pycache__", ".cache", ".vite"}
ALLOWED_ROOT = {"src","docs","tests",".github","index.html","package.json","package-lock.json",
                "CONTRIBUTING.md","README.md","SECURITY.md","CHANGELOG.md","tsconfig.json","vite.config.ts"}


def verify_docs():
    index = (DOCS / "FEATURE_INDEX.md").read_text()
    registry = (DOCS / "PHASE_STATUS.md").read_text()
    rows = [line.split("|")[1:-1] for line in registry.splitlines() if re.match(r"^\| \d{3} ", line)]
    assert len(rows) == len(list(DOCS.glob("feature-*.md"))) == 70
    assert len(re.findall(r"\(feature-\d{3}-",index)) == 70
    for n,row in enumerate(rows,1):
        feature = f"{n:03}"
        assert len(row)==9 and row[0].strip()==feature, feature
        doc, = DOCS.glob(f"feature-{feature}-*.md")
        assert f"({doc.name})" in row[1] and f"({doc.name})" in index, feature
        assert row[3].strip() in {"PLANNED","PARTIAL","BLOCKED","IN_PROGRESS","IMPLEMENTED-UNVERIFIED","EXISTING-VERIFIED","COMPLETE"}
        assert row[3].strip() in doc.read_text()
        assert (row[3].strip()=="COMPLETE") == (n<=69), feature
    for file in [*ROOT.glob("*.md"), *(ROOT/"docs").rglob("*.md")]:
        for link in re.findall(r'\[[^\]\n]+\]\(([^)\n]+)\)',file.read_text()):
            if not link.startswith(("http:", "https:", "#")):
                assert (file.parent/link.split("#")[0]).is_file(), (file,link)
    assert "(PNG_EXPORT.md)" in index and "(PNG_EXPORT.md)" in registry
    assert "COMPLETE" in (DOCS / "PNG_EXPORT.md").read_text()
    assert (ROOT / "tests/browser/phase061.py").is_file()
    for name in ("browser/phase07.py", "browser/phase08.py", "browser/phase08_benchmark.py", "browser/phase09.py", "browser/ci.py", "lint.mjs", "pages.mjs", "dependencies.mjs"):
        assert (ROOT / "tests" / name).is_file(), name
    for name in ("ISSUE_TEMPLATE/bug.md", "ISSUE_TEMPLATE/proposal.md", "pull_request_template.md", "workflows/deploy.yml"):
        assert (ROOT / ".github" / name).is_file(), name
    assert (ROOT / "src/features/offline/shell.js").is_file()
    print("PASS 70 feature documents, index, status rows through Phase 9, Phase 6.1 PNG addendum and local documentation links")


def sources():
    for path in sorted(ROOT.rglob("*")):
        rel = path.relative_to(ROOT)
        if rel.parts[0] not in ALLOWED_ROOT or EXCLUDED.intersection(rel.parts):
            continue
        if path.is_file() and path.suffix not in {".pyc",".log",".tmp",".zip"}:
            assert not path.is_symlink() and not path.name.startswith(".env")
            yield path


def verify_zip(file):
    expected = {"RepoGraph/"+p.relative_to(ROOT).as_posix():p for p in sources()}
    with ZipFile(file) as archive:
        assert archive.testzip() is None
        assert len(archive.namelist())==len(expected)
        assert set(archive.namelist())==set(expected)
        for member in archive.infolist():
            name = PurePosixPath(member.filename)
            assert not name.is_absolute() and ".." not in name.parts
            assert member.external_attr >> 16 & 0o170000 != 0o120000
            assert archive.read(member) == expected[member.filename].read_bytes(),name
    print("PASS CRC, unique safe names, release exclusions and byte comparison for",len(expected),"files")


if __name__ == "__main__":
    verify_docs()
    if len(sys.argv)>1:
        verify_zip(sys.argv[1])
