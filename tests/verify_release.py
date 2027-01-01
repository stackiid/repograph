"""Check the release registry and optionally create or compare a source ZIP."""
import argparse
from hashlib import sha256
import json
from pathlib import Path

from release.archive import ASSETS, ROOT, manifest, package, verify_zip
from release.evidence import check_links, check_registry


def verify_docs():
    if not __debug__:
        raise SystemExit("Python assertions must be enabled.")
    physical = {name.removeprefix("RepoGraph/"): path for name, path in manifest().items()}
    files = set(physical)
    digests = json.loads((ROOT / "tests/ui/assets.json").read_text(encoding="utf-8"))
    assert set(digests) == ASSETS and ASSETS <= files
    for file, digest in digests.items():
        assert sha256((ROOT / file).read_bytes()).hexdigest() == digest, file
    print("PASS reviewed asset manifest and digests")
    check_registry(ROOT, files)
    check_links(ROOT, physical)
    for key in ("src/core/technologies/multi.json", "src/core/technologies/multi/readers.ts",
                "src/test/languages/multiTechnologies.json", "src/test/languages/major43.test.ts",
                "tests/browser/contact_delivery.py", "tests/release/test_templates.py", "tests/browser/phaserefine5.py", "tests/browser/phaserefine4.py", "tests/browser/phaserefine3.py", "tests/browser/phaserefine2.py", "tests/browser/phaserefine1.py", "tests/browser/phasemajor43.py", "tests/browser/major43_mixed.py",
                "src/core/technologies/javascript.json", "src/core/technologies/javascript/syntax.ts",
                "tests/browser/phasemajor42.py", "tests/browser/major42_mixed.py",
                "src/test/languages/javascriptTechnologies.json","src/test/languages/major42.test.ts",
                "docs/contracts/graph-1.5.0.schema.json", "docs/contracts/graph-1.6.0.schema.json", "docs/contracts/graph-1.7.0.schema.json",
                "src/core/technologies/python.json", "src/core/technologies/registry.ts",
                "src/test/languages/major41.test.ts", "src/test/languages/major41Archives.test.ts",
                "src/test/languages/major41-ui.test.tsx", "src/shared/ui/technologyGlyphs.ts",
                "tests/browser/phasemajor41.py", "tests/browser/major41_mixed.py",
                "tests/browser/large_zip_fixture.py", "tests/browser/major41_zip.py",
                "src/test/languages/major22.test.ts","src/test/languages/major22-ui.test.tsx","src/test/languages/major22-performance.test.ts","tests/browser/language_projects.py","src/test/languages/major21.test.ts","src/core/languages/catalog.ts","src/shared/ui/LanguageIcon.tsx","tests/browser/phasemajor2.py","src/features/graph-explorer/scale/MapLayer.tsx",
                "src/workers/lanes.worker.ts","tests/browser/phasemajor1.py","tests/browser/scale_map.py",
                "src/core/graph/routing/pipelines.ts","tests/browser/phaseui07.py","tests/browser/map_fixture.py","tests/release/site_audit.py","src/core/graph/routing/route.ts","src/features/graph-explorer/PanPad.tsx","src/features/project-import/folder/FolderPanel.tsx","site/consent/choices.ts","tests/browser/phaseui06.py","tests/browser/phase10_upgrade.py",
                "src/features/export/png/ScopePicker.tsx","src/features/export/png/scope.ts",
                "src/features/graph-explorer/motion/SignalEdge.tsx",
                "src/features/graph-explorer/motion/useReplay.ts",
                "src/features/graph-explorer/motion/useSoftDrag.ts",
                "src/features/insights/ReviewOverview.tsx","src/features/insights/ReviewRail.tsx",
                "src/features/workspaces/ConflictRecovery.tsx","site/shared/curtain.css",
                "tests/browser/phaseui05.py", "src/app/panes/SidePane.tsx",
                "src/features/graph-explorer/tree/RepositoryTree.tsx",
                "src/shared/ui/overlays/motion.ts", "src/shared/ui/feedback/GraphLoader.tsx",
                "site/shared/transition.ts", "src/app/WorkspaceToolbar.tsx",
                "tests/browser/phaseui04.py","tests/browser/import_network.py",
                "src/features/project-import/SourceTabs.tsx","src/features/graph-explorer/ActivityRail.tsx",
                "src/shared/theme/scrollbars.css","site/entry.mjs","site/build.mjs","site/settings.mjs", "tests/browser/phaseui03.py",
                "src/features/source-viewer/syntax.ts","src/features/source-viewer/editor.css",
                "tests/browser/phaseui02.py", "tests/ui/controls.mjs", "tests/ui/gallery.mjs",
                "tests/browser/phaseui01.py", "tests/ui/stage.mjs", ".github/ISSUE_TEMPLATE/BUG.md", ".github/ISSUE_TEMPLATE/PROPOSAL.md",
                ".github/PULL_REQUEST_TEMPLATE.md", ".github/workflows/deploy.yml",
                "src/features/offline/shell.js", "tests/pages.mjs", "tests/lint.mjs",
                "tests/dependencies.mjs", "tests/browser/phase08_benchmark.py",
                "tests/browser/ci.py", "tests/browser/release_suite.py"):
        assert key in files, key
    for suite in [*(f"{n:02}" for n in range(1, 11)), "061"]:
        assert f"tests/browser/phase{suite}.py" in files
    # Pin the exact path set without shipping repeated per-version path tables.
    for key in ("site/catalog/records.ts", "site/catalog/page.mjs", "site/catalog/signals.mjs",
                "site/catalog/filter.ts", "site/styles/coverage.css", "tests/release/catalog.py",
                "src/shared/ui/languageGlyphs.ts","src/shared/brand/coverageURL.ts"):
        assert key in files, key
    listing = "\n".join(sorted(files)).encode()
    recorded = json.loads((ROOT/"tests/release/paths.json").read_text())
    assert recorded == {"files":len(files), "sha256":sha256(listing).hexdigest()}, "Review the source manifest change"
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
