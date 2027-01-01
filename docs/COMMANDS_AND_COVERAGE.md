# Jump commands and workspace controls

Open **Jump** with **Ctrl+K** or **Command+K** outside a text field. On a phone, use the magnifying glass in the project bar. Enter a file name to locate it or type `/` for actions available on the current screen. Use the arrow keys and Enter to choose a match. Escape closes the list.

## Try a review from the keyboard

1. Open Pulse Commerce, invoke Jump and enter `useCart.ts`. Choose the hook.
2. Run `/source`. Check the named import from `cartEngine` and close the reader.
3. Run `/impact` to follow the callers. Use `/previous` to revisit the last file when history is available.
4. Use `/reset` to clear the current filters. Choose `/hierarchical` to return to Layered flow.

## Commands

Commands depend on the current screen, selection, project source and edition. See [workspace controls](WORKSPACE.md) for pointer and touch actions. Use Files for [language and technology filters](LANGUAGES.md).

| Shortcut | Destination and condition |
|---|---|
| `/refresh` | Active folder > Refresh or reselect |
| `/changes` | Active folder > Review changes |
| `/evidence` | Explore > Evidence |
| `/tests` | Insights > Tests |
| `/previous` | History > Previous selection, if available |
| `/settings` | Import or workspace settings, privacy and recovery |
| `/theme` | Import or workspace theme switch |
| `/zip` | Import > Local ZIP |
| `/github` | Public GitHub repository (Standard only). Submit explicitly to fetch. |
| `/snapshot` | Import > Snapshot or JSON |
| `/demo` | Import > Isolated demo |
| `/guide` | Import > Getting started > Restart guide |
| `/cancel` | Active analysis > Cancel |
| `/search` | Workspace > Code search |
| `/analysis` | Workspace > Architecture |
| `/profiles` | Insights > Profiles |
| `/decisions` | Insights > Decisions |
| `/design` | Insights > Design system |
| `/extensions` | Insights > Extensions |
| `/impact` | Insights > Impact |
| `/save` | Workspace > Choose how to save this workspace |
| `/export` | Workspace > Export |
| `/import` | Workspace > Import another project |
| `/help` | Workspace > Shortcuts |
| `/history` | Navigation > Pinned, bookmarks and history |
| `/legend` | Graph > Legend |
| `/view` | Graph > Appearance |
| `/reset` | Graph > Reset filters and focus |
| `/fit` | Graph > Fit current selection when present |
| `/source` | Inspector > Available source only |
| `/hierarchical` | Graph > Layout > Layered flow |
| `/directory` | Graph > Layout > Folder clusters |
| `/radial` | Graph > Layout > Radial hubs |
| `/circular` | Graph > Layout > Circular |
| `/tree` | Graph > Layout > Dependency tree |

Jump also lists named bookmarks. A bookmark needs a matching file in the active graph. If an action is absent, check that you have selected a file, retained its text and enabled shortcuts in Settings. Public GitHub requires Standard with Strict Local-Only Mode off.

## Find a control

The numbers match the [feature reference](FEATURES.md). The area tells you where to start. Some controls appear in a dialog or in More at narrow widths.

| ID | Area | Control or check |
|---|---|---|
| 001 | Release | Release audit and compatibility ledger |
| 002 | Foundation | Component boundaries and import checks |
| 003 | Data | Import and export version guards |
| 004 | Import | Error details, retry and diagnostics |
| 005 | Import | ZIP review and safety limits |
| 006 | Inspector | Relationship evidence and confidence |
| 007 | Inspector | Import locations and unresolved links |
| 008 | Import | Language coverage and unsupported files |
| 009 | Inspector | Python edges and source |
| 010 | Inspector | Go and Java edges and source |
| 011 | Insights | Framework and route explorer |
| 012 | Editor | File symbols and definitions |
| 013 | Inspector | Call and data-flow filters |
| 014 | Analysis | Cycle list and graph highlight |
| 015 | Analysis | Review candidates with confidence |
| 016 | Analysis | Depth and entry hierarchy |
| 017 | Analysis | Coupling and cohesion |
| 018 | Analysis | Critical file ranking |
| 019 | Analysis | Layer checks |
| 020 | Analysis | Boundary warnings |
| 021 | Analysis | Complexity panel |
| 022 | Analysis | Architecture health overview |
| 023 | Analysis | Risk overlay and list |
| 024 | Analysis | Rule editor and preview |
| 025 | Graph | Layout commands and selector |
| 026 | Graph | Focus mode, hops and reset |
| 027 | Graph | Group expansion and original members |
| 028 | Graph | From and To path finder |
| 029 | Explorer | File search and filters |
| 030 | Explorer | Jump to file and commands |
| 031 | Graph | Appearance panel |
| 032 | Graph | Overview, focused subset and table |
| 033 | Explorer | Navigation history, pins and bookmarks |
| 034 | Graph | Legend and evidence keys |
| 035 | Editor | Source tab and line navigation |
| 036 | Editor | Definition and references |
| 037 | Editor | Project search |
| 038 | Insights | Impact panel |
| 039 | Insights | Compare saved or uploaded projects |
| 040 | Insights | Routes and entry points |
| 041 | Insights | Component links |
| 042 | Insights | Test associations |
| 043 | Export | Vector diagram |
| 044 | Export | Mermaid download |
| 045 | Export | Graph JSON and data tables |
| 046 | Export | Printable report and PDF |
| 047 | Export | Scope, labels, notes and appearance |
| 048 | Export | Architecture Markdown |
| 049 | Export | Portable snapshot and source opt-in |
| 050 | Projects | Saved projects, reopen, refresh and delete |
| 051 | Projects | Named views, annotations and drafts |
| 052 | Projects | Storage, recovery and conflict resolution |
| 053 | Projects | Reanalyze and review changes |
| 054 | Platform | Offline launch, repair, update and clear |
| 055 | Privacy | Network disclosure and local-only settings |
| 056 | Privacy | Local findings and safe export |
| 057 | Release | Dependency audit and asset notices |
| 058 | Access | Keyboard focus and screen-reader alternatives |
| 059 | Platform | Performance panel and browser budgets |
| 060 | Privacy | Sanitized diagnostics |
| 061 | Commands | Context actions, shortcut help and palette |
| 062 | Import | Guide, restart and isolated demo |
| 063 | Foundation | Theme, scale, motion and density |
| 064 | Insights | Local extension review |
| 065 | Community | About, permissions and contribution documents |
| 066 | Release | Build and source gates |
| 067 | Insights | Profiles and runs |
| 068 | Insights | Decisions and Markdown notes |
| 069 | Insights | Design system and components |
| 070 | Release | End-to-end release, rollback and compatibility |

See [PNG artwork](EXPORT_FORMATS.md#png-artwork) for scope, output size and detail pages. After a registry change, run `python -B tests/ui/coverage.py --write` and check the affected actions in both editions.
