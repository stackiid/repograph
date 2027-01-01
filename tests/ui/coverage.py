"""Render and check the UI responsibility map against the product and release records."""
from pathlib import Path
import re
import json
import sys

root = Path(__file__).resolve().parents[2]
dest = root / "docs/COMMANDS_AND_COVERAGE.md"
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
"refresh":"Active folder > Refresh or reselect", "changes":"Active folder > Review changes",
"evidence":"Explore > Evidence", "tests":"Insights > Tests", "previous":"History > Previous selection, if available",
    "settings":"Import or workspace settings, privacy and recovery",
    "theme":"Import or workspace theme switch",
    "zip":"Import > Local ZIP", "github":"Public GitHub repository (Standard only). Submit explicitly to fetch.",
    "snapshot":"Import > Snapshot or JSON", "demo":"Import > Isolated demo",
    "guide":"Import > Getting started > Restart guide", "cancel":"Active analysis > Cancel",
    "search":"Workspace > Code search", "analysis":"Workspace > Architecture",
    "profiles":"Insights > Profiles", "decisions":"Insights > Decisions",
    "design":"Insights > Design system", "extensions":"Insights > Extensions",
    "impact":"Insights > Impact", "save":"Workspace > Choose how to save this workspace",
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
assert len(actions)==35
rows=json.loads(read("tests/release/capabilities.json"))["records"]
assert len(rows)==len(destinations)==70
lines=["# Jump commands and workspace controls", "",
       "Open **Jump** with **Ctrl+K** or **Command+K** outside a text field. On a phone, use the magnifying glass in the project bar. Enter a file name to locate it or type `/` for actions available on the current screen. Use the arrow keys and Enter to choose a match. Escape closes the list.", "",
       "## Try a review from the keyboard", "",
       "1. Open Pulse Commerce, invoke Jump and enter `useCart.ts`. Choose the hook.",
       "2. Run `/source`. Check the named import from `cartEngine` and close the reader.",
       "3. Run `/impact` to follow the callers. Use `/previous` to revisit the last file when history is available.",
       "4. Use `/reset` to clear the current filters. Choose `/hierarchical` to return to Layered flow.", "",
       "## Commands", "", "Commands depend on the current screen, selection, project source and edition. See [workspace controls](WORKSPACE.md) for pointer and touch actions. Use Files for [language and technology filters](LANGUAGES.md).", "",
       "| Shortcut | Destination and condition |", "|---|---|"]
for alias, action in actions.items():
    lines.append(f"| `/{alias}` | {action} |")
lines += ["", "Jump also lists named bookmarks. A bookmark needs a matching file in the active graph. If an action is absent, check that you have selected a file, retained its text and enabled shortcuts in Settings. Public GitHub requires Standard with Strict Local-Only Mode off.",
          "", "## Find a control", "", "The numbers match the [feature reference](FEATURES.md). The area tells you where to start. Some controls appear in a dialog or in More at narrow widths.", "",
          "| ID | Area | Control or check |","|---|---|---|"]
for idx,(row,route) in enumerate(zip(rows,destinations),1):
    assert row["id"]==f"{idx:03}"
    area,label=route.split(" | ")
    area=area.split(" UI ")[0]
    lines.append(f"| {idx:03} | {area} | {label} |")
lines += ["", "See [PNG artwork](EXPORT_FORMATS.md#png-artwork) for scope, output size and detail pages. After a registry change, run `python -B tests/ui/coverage.py --write` and check the affected actions in both editions."]
output="\n".join(lines)+"\n"
if "--write" in sys.argv:
    dest.write_text(output, encoding="utf8")
assert dest.read_text(encoding="utf8")==output, "Refresh the control reference"
print("PASS 70 features, PNG, 35 shortcuts and dynamic bookmarks")
