"""Check the release registry and optionally create or compare a source ZIP."""
import argparse
import re
from pathlib import Path

from release.archive import ROOT, manifest, package, verify_zip
from release.evidence import check_links, check_registry


def verify_docs():
    if not __debug__:
        raise SystemExit("Python assertions must be enabled.")
    files = {name.removeprefix("RepoGraph/") for name in manifest()}
    check_registry(ROOT, files)
    check_links(ROOT, files)
    for key in (".github/ISSUE_TEMPLATE/bug.md", ".github/ISSUE_TEMPLATE/proposal.md",
                ".github/pull_request_template.md", ".github/workflows/deploy.yml",
                "src/features/offline/shell.js", "tests/pages.mjs", "tests/lint.mjs",
                "tests/dependencies.mjs", "tests/browser/phase08_benchmark.py",
                "tests/browser/ci.py", "tests/browser/release_suite.py"):
        assert key in files, key
    for suite in [*(f"{n:02}" for n in range(1, 11)), "061"]:
        assert f"tests/browser/phase{suite}.py" in files
    inventory = (ROOT / "docs/release/CHANGES_10.md").read_text(encoding="utf-8")
    members = re.findall(r"^\| `([^`]+)` \| (?:Added|Changed|Preserved) \|$", inventory, re.M)
    assert len(members) == len(files) and set(members) == files, files.symmetric_difference(members)
    print("PASS release inventory and required build, template and QA files")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    choice = parser.add_mutually_exclusive_group()
    choice.add_argument("archive", type=Path, nargs="?")
    choice.add_argument("--create", type=Path, metavar="NEW_ZIP")
    args = parser.parse_args()
    verify_docs()
    if args.create:
        package(args.create)
    elif args.archive:
        verify_zip(args.archive)
