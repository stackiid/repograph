"""Check the release registry and optionally create or compare a source ZIP."""
import argparse
from hashlib import sha256
import json
import re
from pathlib import Path

from release.archive import ASSETS, ROOT, manifest, package, verify_zip
from release.evidence import check_links, check_registry


def verify_docs():
    if not __debug__:
        raise SystemExit("Python assertions must be enabled.")
    files = {name.removeprefix("RepoGraph/") for name in manifest()}
    digests = json.loads((ROOT / "tests/ui/assets.json").read_text(encoding="utf-8"))
    assert set(digests) == ASSETS and ASSETS <= files
    for file, digest in digests.items():
        assert sha256((ROOT / file).read_bytes()).hexdigest() == digest, file
    print("PASS reviewed asset manifest and digests")
    check_registry(ROOT, files)
    check_links(ROOT, files)
    for key in ("docs/release/MAJOR_2_2_REPORT.md","src/test/languages/major22.test.ts","src/test/languages/major22-ui.test.tsx","src/test/languages/major22-performance.test.ts","tests/browser/language_projects.py","docs/release/MAJOR_2_1_REPORT.md","src/test/languages/major21.test.ts","src/core/languages/catalog.ts","src/shared/ui/LanguageIcon.tsx","tests/browser/phasemajor2.py","docs/release/MAJOR_2_REPORT.md","docs/release/MAJOR_1_REPORT.md","src/features/graph-explorer/scale/MapLayer.tsx",
                "src/workers/lanes.worker.ts","tests/browser/phasemajor1.py","tests/browser/scale_map.py",
                "src/core/graph/routing/pipelines.ts","docs/release/UI_07_REPORT.md","docs/release/DEPLOY_UI_07.md","docs/release/CHANGES_UI_07.md","tests/browser/phaseui07.py","tests/browser/map_fixture.py","tests/release/site_audit.py","src/core/graph/routing/route.ts","src/features/graph-explorer/PanPad.tsx","src/features/graph-explorer/motion/GraphCountdown.tsx","site/consent/choices.ts","docs/ui/REVIEW.md","docs/release/UI_06_REPORT.md",
                "tests/browser/phaseui06.py","tests/browser/phase10_upgrade.py",
                "src/features/export/png/ScopePicker.tsx","src/features/export/png/scope.ts",
                "src/features/graph-explorer/motion/SignalEdge.tsx",
                "src/features/graph-explorer/motion/useReplay.ts",
                "src/features/graph-explorer/motion/useSoftDrag.ts",
                "src/features/insights/ReviewOverview.tsx","src/features/insights/ReviewRail.tsx",
                "src/features/workspaces/ConflictRecovery.tsx","site/shared/curtain.css",
                "docs/ui/WORKSPACE.md", "docs/release/UI_05_REPORT.md",
                "tests/browser/phaseui05.py", "src/app/panes/SidePane.tsx",
                "src/features/graph-explorer/tree/RepositoryTree.tsx",
                "src/shared/ui/overlays/motion.ts", "src/shared/ui/feedback/GraphLoader.tsx",
                "site/shared/transition.ts", "src/app/WorkspaceToolbar.tsx",
                "docs/ui/GUIDED_IMPORT.md", "docs/release/UI_04_REPORT.md",
                "tests/browser/phaseui04.py","tests/browser/import_network.py",
                "src/features/project-import/SourceTabs.tsx","src/features/graph-explorer/ActivityRail.tsx",
                "src/shared/theme/scrollbars.css","site/entry.mjs","site/build.mjs","site/settings.mjs", "tests/browser/phaseui03.py",
                "docs/ui/PUBLIC_SITE.md","docs/release/UI_03_REPORT.md",
                "src/features/source-viewer/syntax.ts","src/features/source-viewer/editor.css",
                "tests/browser/phaseui02.py", "tests/ui/controls.mjs", "tests/ui/gallery.mjs",
                "docs/ui/INTERACTIONS.md", "docs/release/UI_02_REPORT.md",
                "tests/browser/phaseui01.py", "tests/ui/stage.mjs", "docs/ui/COVERAGE.md",
                "docs/ui/ROUTES.md", "docs/ui/BRAND.md", "docs/release/UI_01_REPORT.md",
                ".github/ISSUE_TEMPLATE/bug.md", ".github/ISSUE_TEMPLATE/proposal.md",
                ".github/pull_request_template.md", ".github/workflows/deploy.yml",
                "src/features/offline/shell.js", "tests/pages.mjs", "tests/lint.mjs",
                "tests/dependencies.mjs", "tests/browser/phase08_benchmark.py",
                "tests/browser/ci.py", "tests/browser/release_suite.py"):
        assert key in files, key
    for suite in [*(f"{n:02}" for n in range(1, 11)), "061"]:
        assert f"tests/browser/phase{suite}.py" in files
    inventory = (ROOT / "docs/release/CHANGES_MAJOR_2_2.md").read_text(encoding="utf-8")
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
