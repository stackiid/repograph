"""Verify documentation layout, historical acceptance criteria and live source references."""
from pathlib import Path
from functools import lru_cache
import re
import json

END = (8, 13, 24, 34, 42, 49, 54, 60, 69, 70)
ROOT_DOCS = set("README SECURITY CONTRIBUTING CHANGELOG GOVERNANCE SUPPORT PRIVACY".split())
GUIDES = set(("GETTING_STARTED WORKSPACE LANGUAGES ARCHITECTURE ANALYSIS EXPORT_FORMATS "
              "PRIVACY_AND_STORAGE PERFORMANCE TESTING RELEASE DEPENDENCIES "
              "THIRD_PARTY_NOTICES FEATURES COMMANDS_AND_COVERAGE IMPORTS CHANGE_REVIEW SEO").split())


def check_registry(root, files):
    assert {p.name for p in root.glob("*.md")} == {n+".md" for n in ROOT_DOCS}
    assert {p.relative_to(root/"docs").as_posix() for p in (root/"docs").rglob("*.md")} == {
        n+".md" for n in GUIDES}
    readme = (root/"README.md").read_text(encoding="utf8")
    charts = re.findall(r"^```mermaid\n(.*?)^```$", readme, re.M | re.S)
    assert len(charts) == 7 and len(set(charts)) == len(charts)
    assert all(chart.startswith("flowchart LR\n") for chart in charts)
    assert all(f"(docs/{n}.md)" in readme for n in GUIDES)
    assert all(f"({n}.md)" in readme for n in ROOT_DOCS - {"README"})
    assert "(LICENCE)" in readme and (root / "LICENCE").is_file()
    assert len(re.findall(r"\[`[^`\n]+`\]\(",readme)) >= 4
    registry = json.loads((root / "tests/release/capabilities.json").read_text(encoding="utf8"))
    guide = (root/"docs/FEATURES.md").read_text(encoding="utf8")
    rows = [line for line in guide.splitlines() if re.match(r"^\| \d{3} ", line)]
    assert len(rows) == len(registry["records"]) == 70
    references = set()
    for n, (row, item) in enumerate(zip(rows,registry["records"]), 1):
        feature = f"{n:03}"
        assert row.startswith(f"| {feature} | ") and item["id"] == feature
        assert len(row.split("|"))==6 and len(row.split("|")[3].strip())>25
        assert item["stage"] == next(i for i, end in enumerate(END, 1) if n <= end)
        assert item["name"] and item["status"] in {"COMPLETE","EXISTING-VERIFIED"}
        assert len(item["checks"]) >= 2 and all(item["checks"])
        assert "Verified" in item["evidence"] and item["gap"].startswith("None") and item["artifact"].endswith(".zip")
        for path in item["source"] + item["tests"]:
            assert path in files, (feature, path)
            references.add(path)
        assert any(p.startswith(("tests/", "src/test/")) for p in item["tests"])
        assert f"](../{item['source'][0]})" in row, feature
    assert "Phase 6.1 · COMPLETE" in registry["png"] and registry["png"].count("[x]") == 2
    assert "PNG" in guide and "png-artwork" in anchors(root/"docs/EXPORT_FORMATS.md")
    print("PASS 7 root documents, 17 guides,",len(charts),"charts, 70 features, PNG and",
          len(references),"distinct primary evidence paths")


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
        if doc.suffix.lower() in {".woff2", ".png", ".ico", ".webp"}:
            continue
        text = doc.read_text(encoding="utf8")
        assert "\u2014" not in text, name
        if doc.suffix.lower() != ".md":
            continue
        assert re.fullmatch("[A-Z0-9_]+[.]md", Path(name).name), name
        assert not re.search(r"(?:phase|defeat|refine|major[- ]\d)|!\[|<img\b|<picture\b", text, re.I), name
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

