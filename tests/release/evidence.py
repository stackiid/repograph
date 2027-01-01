"""Verify documentation layout, historical acceptance criteria and live source references."""
from pathlib import Path
from functools import lru_cache
import re

END = (8, 13, 24, 34, 42, 49, 54, 60, 69, 70)
ROOT_DOCS = set("README SECURITY CONTRIBUTING CHANGELOG GOVERNANCE LICENSE".split())
GUIDES = set(("GETTING_STARTED WORKSPACE LANGUAGES ARCHITECTURE ANALYSIS EXPORT_FORMATS "
              "PRIVACY_AND_STORAGE PERFORMANCE TESTING RELEASE DEPENDENCIES "
              "THIRD_PARTY_NOTICES FEATURES COMMANDS_AND_COVERAGE").split())


def check_registry(root, files):
    assert {p.name for p in root.glob("*.md")} == {n+".md" for n in ROOT_DOCS}
    assert {p.relative_to(root/"docs").as_posix() for p in (root/"docs").rglob("*.md")} == {
        n+".md" for n in GUIDES}
    readme = (root/"README.md").read_text(encoding="utf8")
    charts = re.findall(r"^```mermaid\n(.*?)^```$", readme, re.M | re.S)
    assert 6 <= len(charts) <= 8 and len(set(charts)) == len(charts)
    assert all(chart.startswith("flowchart LR\n") for chart in charts)
    assert all(f"(docs/{n}.md)" in readme for n in GUIDES)
    assert all(f"({n}.md)" in readme for n in ROOT_DOCS - {"README"})
    registry = (root/"docs/FEATURES.md").read_text(encoding="utf8")
    rows = [line.split("|")[1:-1] for line in registry.splitlines() if re.match(r"^\| \d{3} ", line)]
    sections = re.split(r"^## Feature \d{3}\n", registry, flags=re.M)[1:]
    assert len(rows) == len(sections) == 70
    references = set()
    for n, (row, section) in enumerate(zip(rows, sections), 1):
        feature = f"{n:03}"
        number, label, phase, status, implementation, tests, evidence, gap, artifact = map(str.strip, row)
        assert number == feature and int(phase) == next(i for i, end in enumerate(END, 1) if n <= end)
        title = label.split("]")[0][1:]
        assert f"(#feature-{feature})" in label and f"**{title}**" in section[:300], feature
        assert status in {"COMPLETE", "EXISTING-VERIFIED"} and status in section[:300], feature
        assert "- [ ]" not in section and section.count("- [x]") >= 2, feature
        assert "Verified" in evidence and gap.startswith("None") and artifact.endswith(".zip"), feature
        for path in re.split(r", | and ", implementation + ", " + tests):
            assert path in files and f"](../{path})" in section, (feature, path)
            references.add(path)
        assert any(p in tests for p in ("tests/", "src/test/")), feature
    assert "Phase 6.1 · COMPLETE" in registry.split("## PNG export")[1]
    print("PASS 6 root documents, 14 guides,", len(charts), "charts, 70 features, PNG and",
          len(references), "distinct primary evidence paths")


@lru_cache(maxsize=None)
def anchors(doc: Path):
    result = set()
    for heading in re.findall(r"^#+ (.+)$", doc.read_text(encoding="utf8"), re.M):
        slug = re.sub(r"[^\w -]", "", heading.lower()).replace(" ", "-")
        result.add(slug)
    return result


def check_links(root, files):
    """Validate published paths using the matching physical checkout bytes."""
    total = 0
    for name, doc in sorted(files.items()):
        if doc.suffix.lower() in {".woff2", ".png", ".ico"}:
            continue
        text = doc.read_text(encoding="utf8")
        assert "\u2014" not in text, name
        if doc.suffix.lower() != ".md":
            continue
        assert re.fullmatch("[A-Z0-9_]+[.]md", Path(name).name), name
        assert text.count("```") % 2 == 0, name
        for link in re.findall(r"\[[^\]\n]+\]\(([^)\n]+)\)", text):
            if link.startswith(("https:", "mailto:")):
                continue
            path, _, fragment = link.partition("#")
            target = (doc.parent / path).resolve() if path else doc
            assert target.relative_to(root).as_posix() in files, (name, link)
            if fragment:
                assert fragment in anchors(files[target.relative_to(root).as_posix()]), (name, link)
            total += 1
    print("PASS local Markdown links and anchors", total, "and source punctuation")

