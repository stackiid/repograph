"""Render and check the UI responsibility map against the product and Phase 10 evidence."""
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[2]
dest = root / "docs/ui/COVERAGE.md"
def read(name):
    return (root / name).read_text(encoding="utf8")

# Lines follow the original ID order. The left field owns the regression.
destinations = """Release UI 7 | Release audit and compatibility ledger
Foundation UI 1 | Component boundaries and import checks
Data UI 7 | Import and export version guards
Import UI 4 | Error details, retry and diagnostics
Import UI 4 | ZIP review and safety limits
Inspector UI 5 | Relationship evidence and confidence
Inspector UI 5 | Import locations and unresolved links
Import UI 4 | Language coverage and unsupported files
Inspector UI 5 | Python edges and source
Inspector UI 5 | Go and Java edges and source
Insights UI 6 | Framework and route explorer
Editor UI 5 | File symbols and definitions
Inspector UI 5 | Call and data-flow filters
Analysis UI 6 | Cycle list and graph highlight
Analysis UI 6 | Review candidates with confidence
Analysis UI 6 | Depth and entry hierarchy
Analysis UI 6 | Coupling and cohesion
Analysis UI 6 | Critical file ranking
Analysis UI 6 | Layer checks
Analysis UI 6 | Boundary warnings
Analysis UI 6 | Complexity panel
Analysis UI 6 | Architecture health overview
Analysis UI 6 | Risk overlay and list
Analysis UI 6 | Rule editor and preview
Graph UI 5 | Layout commands and selector
Graph UI 5 | Focus mode, hops and reset
Graph UI 5 | Group expansion and original members
Graph UI 5 | From and To path finder
Explorer UI 5 | File search and filters
Explorer UI 5 | Jump to file and commands
Graph UI 5 | Appearance panel
Graph UI 5 | Overview, focused subset and table
Explorer UI 5 | Navigation history, pins and bookmarks
Graph UI 5 | Legend and evidence keys
Editor UI 5 | Source tab and line navigation
Editor UI 5 | Definition and references
Editor UI 5 | Project search
Insights UI 6 | Impact panel
Insights UI 6 | Compare saved or uploaded projects
Insights UI 6 | Routes and entry points
Insights UI 6 | Component links
Insights UI 6 | Test associations
Export UI 6 | Vector diagram
Export UI 6 | Mermaid download
Export UI 6 | Graph JSON and data tables
Export UI 6 | Printable report and PDF
Export UI 6 | Scope, labels, notes and appearance
Export UI 6 | Architecture Markdown
Export UI 6 | Portable snapshot and source opt-in
Projects UI 4 | Saved projects, reopen, refresh and delete
Projects UI 6 | Named views, annotations and drafts
Projects UI 6 | Storage, recovery and conflict resolution
Projects UI 6 | Reanalyze and review changes
Platform UI 3 | Offline launch, repair, update and clear
Privacy UI 4 | Network disclosure and local-only settings
Privacy UI 6 | Local findings and safe export
Release UI 7 | Dependency audit and asset notices
Access UI 2 | Keyboard focus and screen-reader alternatives
Platform UI 7 | Performance panel and browser budgets
Privacy UI 6 | Sanitized diagnostics
Commands UI 5 | Context actions, shortcut help and palette
Import UI 4 | Guide, restart and isolated demo
Foundation UI 2 | Theme, scale, motion and density
Insights UI 6 | Local extension review
Community UI 3 | About, permissions and contribution documents
Release UI 7 | Build and source gates
Insights UI 6 | Profiles and runs
Insights UI 6 | Decisions and Markdown notes
Insights UI 6 | Design system and components
Release UI 7 | End-to-end release, rollback and compatibility""".splitlines()

actions = {
    "settings":"Import or workspace settings, privacy and recovery",
    "theme":"Import or workspace theme switch",
    "zip":"Import > Local ZIP", "github":"Import > Public GitHub when network allowed",
    "snapshot":"Import > Snapshot or JSON", "demo":"Import > Isolated demo",
    "guide":"Import > Getting started > Restart guide", "cancel":"Active analysis > Cancel",
    "search":"Workspace > Code search", "analysis":"Workspace > Architecture",
    "profiles":"Insights > Profiles", "decisions":"Insights > Decisions",
    "design":"Insights > Design system", "extensions":"Insights > Extensions",
    "impact":"Insights > Impact", "save":"Workspace > Save locally with available source",
    "export":"Workspace > Export", "import":"Workspace > Import another project",
    "help":"Workspace > Shortcuts", "history":"Navigation > Pinned, bookmarks and history",
    "legend":"Graph > Legend", "view":"Graph > Appearance", "reset":"Graph > Reset filters and focus",
    "fit":"Graph > Fit current selection when present", "source":"Inspector > Available source only",
}
registry = read("src/features/commands/registry.ts")
aliases = re.findall(r'alias:\s*"/([a-z]+)"',registry)
assert set(aliases) == set(actions) and len(aliases)==len(actions)
assert '"bookmark-" + b.name' in registry
layouts = read("src/core/graph/layoutEngine.ts").split("const layouts:",1)[1].split("};",1)[0]
for key,label in re.findall(r'(\w+):\s*"([^"]+)"',layouts):
    actions[key] = "Graph > Layout > " + label
assert len(actions)==30
rows=[line.split("|")[1:-1] for line in read("docs/features/PHASE_STATUS.md").splitlines() if re.match(r"^\| \d{3} ",line)]
assert len(rows)==len(destinations)==70
lines=["# UI compatibility ledger","","Major-2.2 includes [70 languages](../release/MAJOR_2_2_REPORT.md), filename search and additional mixed-project checks.","","Major-2.1 expands [coverage to 60 languages](../release/MAJOR_2_1_REPORT.md) and adds a searchable Import guide.","","Major-2 adds [30 languages and mixed-project verification](../release/MAJOR_2_REPORT.md). See `tests/browser/phasemajor2.py`.","","Major-1 adds [large map navigation, shared branches and settings access](../release/MAJOR_1_REPORT.md). See `tests/browser/phasemajor1.py`.","","UI 7 adds [card routing, navigation, opening sequence and release checks](../release/UI_07_REPORT.md). See `tests/browser/phaseui07.py` and `tests/release/site_audit.py`.","","UI 6 adds [review, safe recovery, animation and export scope](REVIEW.md). Run `tests/browser/phaseui06.py` for live streaming, movement, file selection, keyboard and mobile checks.","","UI 5 adds [the editor workspace](WORKSPACE.md). The suite in `tests/browser/phaseui05.py` checks pane resizing, directional tracing, tree keys, mobile navigation, loading and reduced motion.","","UI 4 adds [guided import](GUIDED_IMPORT.md), the live activity rail and responsive panels. Check `tests/browser/phaseui04.py` for source selection, offline drop, failures and last healthy project recovery. UI 3 moves the private application to Import. See [the public site](PUBLIC_SITE.md) and `tests/browser/phaseui03.py` for navigation, public privacy checks and the source gutter. UI 2 introduced the shared controls. See the [interaction guide](INTERACTIONS.md) and `tests/browser/phaseui02.py` for input, motion and modal regression coverage.","","Generated by `python -B tests/ui/coverage.py --write`. UI numbers assign the lead regression responsibility. Run the full original suite at every handoff. The targets describe the proposed interface. All Phase 10 controls remain available in the working build.","","## Commands","","| Shortcut | Destination and condition |","|---|---|"]
for alias, action in actions.items():
    lines.append(f"| `/{alias}` | {action} |")
lines += ["| Dynamic bookmark | Navigation > Open named bookmark if the file still exists |",
          "", "Ctrl or Cmd + K opens commands when enabled and outside a typing field. Keep landing and workspace availability separate. Hide unavailable commands and support keyboard alternatives for pointer actions. See [the route and recovery map](ROUTES.md).",
          "", "## Feature coverage","","| ID | Capability and original record | Lead | Destination | Regression evidence |","|---|---|---|---|---|"]
for idx,(row,route) in enumerate(zip(rows,destinations),1):
    number,label,_,_,_,tests,*_=map(str.strip,row)
    assert number==f"{idx:03}"
    label=label.replace("](feature-","](../features/feature-")
    refs=", ".join(f"`{t}`" for t in re.split(r", | and ",tests))
    lines.append(f"| {number} | {label} | {route} | {refs} |")
lines.append("| 6.1 | [PNG](../features/PNG_EXPORT.md) | Export UI 6 | Entire or selected at 4K, 8K, 12K and 16K with branded preview, dimensions, legend and download | `src/test/export/png.test.ts`, `tests/browser/phase061.py` |")
output="\n".join(lines)+"\n"
if "--write" in sys.argv:
    dest.write_text(output, encoding="utf8")
assert dest.read_text(encoding="utf8")==output, "Refresh the UI compatibility ledger"
print("PASS 70 features, PNG, 30 shortcuts and dynamic bookmarks")
