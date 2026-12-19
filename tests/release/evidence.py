"""Cross-check each feature's implementation, test inventory and historical phase."""
from pathlib import Path
import re

END = (8, 13, 24, 34, 42, 49, 54, 60, 69, 70)


def check_registry(root, files):
    docs = root / "docs/features"
    index = (docs / "FEATURE_INDEX.md").read_text(encoding="utf-8")
    registry = (docs / "PHASE_STATUS.md").read_text(encoding="utf-8")
    rows = [line.split("|")[1:-1] for line in registry.splitlines() if re.match(r"^\| \d{3} ", line)]
    assert len(rows) == len(list(docs.glob("feature-*.md"))) == 70
    assert len(re.findall(r"\(feature-\d{3}-", index)) == 70
    references = set()
    for n, row in enumerate(rows, 1):
        feature = f"{n:03}"
        number, label, phase, status, implementation, tests, evidence, gap, artifact = map(str.strip, row)
        assert number == feature and int(phase) == next(i for i, end in enumerate(END, 1) if n <= end)
        doc, = docs.glob(f"feature-{feature}-*.md")
        title = label.split("]")[0][1:]
        text = doc.read_text(encoding="utf-8")
        assert f"({doc.name})" in label and f"- {feature} {label}" in index, feature
        assert title in text.splitlines()[0] and feature in text.splitlines()[0], feature
        assert status in {"COMPLETE", "EXISTING-VERIFIED"} and status in text[:300], feature
        assert "- [ ]" not in text and text.count("- [x]") >= 2, feature
        assert "Verified" in evidence and gap.startswith("None") and artifact.endswith(".zip"), feature
        for path in re.split(r", | and ", implementation + ", " + tests):
            assert path in files and path in text, (feature, path)
            references.add(path)
        for path in re.findall(r"^- `([^\s`]+)`", text, re.M):
            assert path in files, (feature, path)
        assert any(p in tests for p in ("tests/", "src/test/")), feature
    assert "(PNG_EXPORT.md)" in index and "(PNG_EXPORT.md)" in registry
    assert "COMPLETE" in (docs / "PNG_EXPORT.md").read_text(encoding="utf-8")
    for phase in [*(f"{n:02}" for n in range(1, 11)), "06_1"]:
        report = root / "docs/release" / f"PHASE_{phase}_REPORT.md"
        headings = re.findall(r"^## (\d+)\. ", report.read_text(encoding="utf-8"), re.M)
        assert headings == list("123456789"), report
        assert report.with_name(f"PHASE_{phase}_PLAN.md").is_file(), phase
    print("PASS 70 feature records and", len(references), "distinct evidence paths, PNG and 11 phase reports")


def check_links(root, files):
    for name in files:
        if not name.endswith(".md"):
            continue
        doc = root / name
        for link in re.findall(r"\[[^\]\n]+\]\(([^)\n]+)\)", doc.read_text(encoding="utf-8")):
            if not link.startswith(("http:", "https:", "#")):
                target = (doc.parent / link.split("#")[0]).resolve().relative_to(root)
                assert target.as_posix() in files, (doc, link)
    print("PASS local Markdown links point to packaged files")
