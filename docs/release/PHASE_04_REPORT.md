# RepoGraph Phase 4 verification

2026-12-12 | Graph exploration, navigation, rendering and customization

## 1. Macro-phase summary

**COMPLETE for Features 025 through 034.** This release builds on the accepted Phase 3 archive and includes the full project. It adds five layout choices, directional focus, inspectable groups, filtered paths, combined search, keyboard navigation, presentation settings, adaptive rendering, local bookmarks and a shared legend. Phase 5 has not started.

The final build passed 140 tests in 28 files, the 176-module dependency check, all four production browser suites and 11 automated accessibility scans. The archive contains 330 files. Use Save to retain history, pins and bookmarks on the current device.

## 2. Feature-by-feature results

### [025 - Advanced layouts](../features/feature-025-advanced-layouts.md) - COMPLETE

Three layout modes shared a single module. Circular and tree arrangements were unavailable. Choose Layered flow for dependencies, Radial hubs for centrality, Circular for an order-neutral overview, Dependency tree for first-discovery branches or Folder clusters for directory boxes.

I want to switch between dependency flow, folder ownership and central files while keeping the same selection. Sort file IDs, build sorted adjacency and advance ranks with a queue. Break a blocked cycle at the first remaining ID for placement. Tree uses iterative discovery and leaf slots. Circles use a minimum chord and radial rings use increasing capacities. Directory boxes use local grids. Scale geometry after placement.

Implementation files include `src/core/graph/layoutEngine.ts`, `src/core/graph/layouts/circular.ts`, `src/core/graph/layouts/directory.ts`, `src/core/graph/layouts/geometry.ts`, `src/core/graph/layouts/layered.ts`, `src/core/graph/layouts/radial.ts`, `src/core/graph/layouts/topology.ts`, `src/core/graph/layouts/tree.ts`, `src/core/contracts/classification.ts`, `src/app/WorkspaceToolbar.tsx`, `src/features/graph-explorer/GraphCanvas.tsx`, `src/features/graph-explorer/ReturnEdge.tsx`.

Verification passed. Permutation, non-overlap, empty, finite, long chain, immutability and timed fan-out fixtures. See `src/test/exploration/layouts.test.ts`, `tests/browser/phase04.py`.

A tree edge is a placement choice. Cross-links and cycles remain real. No minimization of crossings or persistence of drag coordinates.

### [026 - Focus/neighborhood mode](../features/feature-026-focus-neighborhood-mode.md) - COMPLETE

Focus followed both directions only. Select a file and choose Focus Neighbors. Choose incoming, outgoing or both, then one to three hops. Exit Focus resets radius and direction. Reset restores the whole view.

I need to distinguish what a file uses from what depends on it. Index enabled links by direction and enqueue each file once up to the hop bound. Retain links with both endpoints in the resulting set. Intersect with file filters and drop isolates last if requested.

Implementation files include `src/core/graph/pathFinder.ts`, `src/core/graph/filterProjectGraphView.ts`, `src/core/contracts/project.ts`, `src/features/graph-explorer/defaultFilters.ts`, `src/features/inspector/FileActions.tsx`, `src/app/WorkspaceStatusBar.tsx`, `src/features/navigation/ExplorationBar.tsx`.

Verification passed. Direction-specific fixture, hop boundary, disconnected file, reset and deep equality against a saved graph copy. See `src/test/exploration/focus.test.ts`, `tests/browser/phase04.py`.

The radius counts file links. Endpoints excluded by another filter may disappear. Direction controls discovery, so displayed endpoints may also have a reverse link.

### [027 - Collapsible groups/clusters](../features/feature-027-collapsible-groups-clusters.md) - COMPLETE

Folder folding hid internal links and exposed only the first contributing relationship. Groups provides nested folder, package and feature folds. Inspect lists members, internal links and boundary records. Select an aggregate arrow to choose an original link. Expand all restores files.

I want to inspect a subsystem without losing the evidence behind its incoming arrows. Use the outermost active ancestor, the nearest package.json, go.mod, Cargo.toml, pom.xml, pyproject.toml or composer.json, or a child of features/ or modules/. Store one owner per file. Partition directed endpoint pairs. A loop inside a group belongs to its internal list. Real ungrouped loops remain visible. Sum original boundary fan counts.

Implementation files include `src/core/graph/grouping.ts`, `src/core/graph/filterProjectGraphView.ts`, `src/features/graph-explorer/GroupsPanel.tsx`, `src/features/graph-explorer/LeftSidebar.tsx`, `src/features/graph-explorer/GraphTable.tsx`, `src/features/navigation/useExplorer.ts`, `src/app/App.tsx`.

Verification passed. Nested fold restoration, nearest manifest, feature keys, outgoing and reverse crossings, self-loops, counts, original evidence and a complete round trip. See `src/test/exploration/groups.test.ts`, `tests/browser/phase04.py`.

Manifest and folder conventions can omit custom roots. These groups describe paths and do not prove ownership. Choose Folder or Expand all for other structures.

### [028 - Dependency path finder](../features/feature-028-dependency-path-finder.md) - COMPLETE

Breadth-first paths ignored relationship type switches. Path takes two files and directed, reverse or undirected traversal. Kind checkboxes apply to path and graph. Reveal the trace to clear file filters and open groups without changing the allowed kinds.

I want the shortest route through allowed kinds of references, with direction made explicit. Build adjacency only when at least one kind is enabled. Record each predecessor, original edge ID and traversal direction. Walk predecessors on first discovery. Equal endpoints have zero hops. Arrow direction continues to indicate the original relationship.

Implementation files include `src/core/graph/pathFinder.ts`, `src/features/path-finder/PathFinderPanel.tsx`, `src/features/graph-explorer/LeftSidebar.tsx`, `src/features/graph-explorer/buildEdges.ts`, `src/app/App.tsx`.

Verification passed. Directed and reverse arcs, two-way traversal, filtered longer route, empty kinds, cycle, disconnected target and zero-hop fixtures. See `src/test/exploration/paths.test.ts`, `tests/browser/phase04.py`.

Search uses all files. File filters can hide steps until revealed. Equal-length ties follow canonical edge order. Static reachability cannot demonstrate runtime behavior.

### [029 - Advanced search and filters](../features/feature-029-advanced-search-and-filters.md) - COMPLETE

The graph and repository tree each performed separate simple text matching. Files accepts quoted phrases and space-separated AND conditions. Unqualified terms search paths, declarations and routes. Fields support path, name or filename, lang or language, symbol, route, edge and state. Compare in, out, lines, bytes, depth, centrality, instability and decisions with =, <, >, <= or >=.

I want a reproducible intersection of language, filename, evidence, relationships and metrics. Compile up to 12 unique or repeated terms within 256 characters. Lowercase literals, reject invalid field syntax and non-numeric comparisons, and index evidence or incident edges into sets. A missing metric fails the condition. No user-defined regular expression runs.

Implementation files include `src/core/graph/search.ts`, `src/core/graph/groupFiles.ts`, `src/core/graph/filterProjectGraphView.ts`, `src/core/contracts/relationships.ts`, `src/features/graph-explorer/panels/ExplorerPanel.tsx`.

Verification passed. Quoted paths, case, multiple predicates, empty and invalid input, unsupported fields, unknown kinds and states, overlong input, reset and large data. See `src/test/exploration/search.test.ts`, `tests/browser/phase04.py`.

Literal substring matching may include similar names. Language IDs match exactly. Different clauses can match separate evidence on the same file. This is file search, separate from source text search.

### [030 - Smart navigation and command palette](../features/feature-030-smart-navigation-and-command-palette.md) - COMPLETE

The existing command dialog offered partial layout actions. There was no breadcrumb trail or visit history. Use Jump or Ctrl/Cmd + K to find a command, path, symbol or bookmark. Back and Next follow history. Select a folder breadcrumb to scope the graph or the filename to center it. Explore offers shortcuts and bookmarks.

I want to reach a file by keyboard, fit its card and return to the last file without changing text in an editor. Ignore handled events, text-entry targets, dialogs, composition, key repeats and extra modifiers. Focus a chosen action with arrows and execute with Enter. Branch the history after Back. Check membership before a jump. Expand hidden groups or clear conflicting filters with a notice.

Implementation files include `src/features/navigation/CommandPaletteModal.tsx`, `src/features/navigation/ExplorationBar.tsx`, `src/features/navigation/ExploreDialog.tsx`, `src/features/navigation/useExplorer.ts`, `src/features/navigation/explorer.css`, `src/features/graph-explorer/useGraphViewport.ts`, `src/shared/hooks/useDialogFocus.ts`, `src/app/App.tsx`.

Verification passed. Typing isolation, first-result focus, activation, Escape restoration, width and center geometry, hidden selection and history branch tests. See `src/test/exploration/history.test.ts`, `tests/browser/phase04.py`.

Browser or assistive technology shortcuts may take precedence. A file jump may clear filters. The palette shows the first 25 file matches. Narrow the query for later matches.

### [031 - Visual customization](../features/feature-031-visual-customization.md) - COMPLETE

Theme, motion and three layout preferences existed without saved card or link controls. View offers filled or outline cards, curved, straight or stepped links, link labels, spacing, density, automatic or manual detail, and five layouts. Light and dark themes and the motion setting remain in their existing controls.

I want to make relationships readable in my preferred theme and reuse the same settings next time. Validate each preference against known values. Scale coordinates and boxes together. Map category, neighbor role, selected, pinned, path, orphan and cycle states to text and borders. Use theme-specific foregrounds and suppress animation when reduced motion is active.

Implementation files include `src/features/settings/appearance.ts`, `src/features/settings/AppearancePanel.tsx`, `src/features/settings/preferences.ts`, `src/features/graph-explorer/FileGraphNode.tsx`, `src/features/graph-explorer/buildEdges.ts`, `src/features/graph-explorer/ReturnEdge.tsx`, `src/index.css`, `src/app/App.tsx`, `src/app/WorkspaceToolbar.tsx`, `src/features/demo/DemoPreview.tsx`, `src/features/export/ExportModal.tsx`, `src/features/project-import/ArchivePicker.tsx`, `src/features/inspector/FileActions.tsx`.

Verification passed. Preference fallback, shape, status tags, scaled coordinates, motion, theme contrast scans and browser reopen. See `src/test/exploration/render.test.ts`, `tests/browser/phase04.py`.

Adaptive settings apply to the interactive canvas. Static exports retain their own styling. An arrow may bend to keep a return or self-link visible.

### [032 - Adaptive rendering and large-graph mode](../features/feature-032-adaptive-rendering-and-large-graph-mode.md) - COMPLETE

Viewport culling and label thresholds had no comparative renderer benchmark. Automatic mode reduces default labels above 40 links, simplifies cards and enables viewport optimization at 100 files or 160 links, and considers folder aggregation at 400 files or 760 links. Full or Compact overrides auto detail.

I want a usable overview without losing files, links or access to their evidence. Use pre-fold counts for policy. Locate branches below the common root and skip a single-folder collapse. Do not start automatic folding during a query, trace, focus or explicit grouping. Disable the default minimap on large inputs. Cull large unfolded views and projections of 100 or more cards.

Implementation files include `src/features/graph-explorer/renderPolicy.ts`, `src/features/graph-explorer/GraphCanvas.tsx`, `src/features/graph-explorer/GraphTable.tsx`, `src/features/graph-explorer/FileGraphNode.tsx`, `src/features/graph-explorer/panels/ExplorerPanel.tsx`, `src/features/navigation/useExplorer.ts`.

Verification passed. Exact threshold boundaries, overrides, filtered views, unchanged canonical graph, all three levels, production layered and chain measurements. See `src/test/exploration/render.test.ts`, `tests/browser/phase04.py`, `tests/browser/renderer.py`.

A single flat folder cannot produce a useful folder overview. Full detail and all labels can be expensive. Extreme layouts need pan or search at the zoom floor. Timing depends on hardware and topology.

### [033 - Navigation history and bookmarks](../features/feature-033-navigation-history-and-bookmarks.md) - COMPLETE

Saved workspace records contained the graph without a navigation record. Explore records visits and lets you pin, unpin, name, rename, open or remove a bookmark and clear history. Save writes the current state with this workspace. A fresh import starts with empty navigation.

I want to save named locations, return later and remove obsolete references without opening the wrong project. Bound history, pins and bookmarks separately at 100. Drop consecutive duplicate visits and truncate forward history after branching. Accept nonblank unique names up to 80 characters. Reconcile IDs on restore. Skip stale visits and disable unavailable pins and bookmarks while allowing removal.

Implementation files include `src/features/navigation/history.ts`, `src/features/navigation/NavigationPanel.tsx`, `src/features/navigation/useExplorer.ts`, `src/core/contracts/project.ts`, `src/core/contracts/validateGraph.ts`, `src/core/persistence/indexedDbStore.ts`, `src/app/App.tsx`.

Verification passed. History cap and branch, duplicate names, removals, stale target reconciliation, malformed records, older records, storage reopen and workspace isolation. See `src/test/exploration/history.test.ts`, `src/test/exploration/persistence.test.ts`, `tests/browser/phase04.py`.

Save again after editing. Importing a new ZIP or snapshot starts a separate session. Matching paths are addresses, not proof that content has stayed the same. Browser data can be cleared or evicted.

### [034 - Legend and relationship semantics](../features/feature-034-legend-and-relationship-semantics.md) - COMPLETE

The floating key explained selected edges but omitted evidence states and some card encodings. Legend is available in the exploration bar and command palette. It describes categories, link samples and codes, arrow direction, confidence, evidence, card states, aggregates, counts, motion and level of detail.

I want to interpret a tag or pattern without guessing from color or relying on a mouse. Render all categories and primary relationship patterns using the same metadata as the renderer. Enumerate the shared evidence definitions. Give nodes and links accessible descriptions. Expose all filtered relationships in the table.

Implementation files include `src/features/graph-explorer/GraphLegend.tsx`, `src/features/graph-explorer/buildEdges.ts`, `src/features/graph-explorer/FileGraphNode.tsx`, `src/features/graph-explorer/GraphTable.tsx`, `src/features/navigation/ExploreDialog.tsx`, `src/features/navigation/ExplorationBar.tsx`.

Verification passed. Rendered markup vs metadata, tag and pattern assertions, keyboard and axe coverage at desktop and mobile sizes. See `src/test/exploration/legend.test.tsx`, `tests/browser/phase04.py`.

The pattern represents the primary enabled kind. Mixed evidence requires the inspector. Automated accessibility scans do not substitute for a live screen reader session.


## 3. Engineering quality review

- **Contracts and type safety.** React-independent geometry and view modules consume schema 1.2.0. The new IndexedDB field is optional and bounded. TypeScript and runtime guards passed. New presentation settings fall back individually. No package, lockfile or workflow change.
- **Performance.** At 800 files and 1,560 links, median time to first rendered graph changed from 1311.2 to 906.8 ms, search from 286.3 to 35.6 ms and reported heap from 40.0 to 18.8 MB. The overview projects 40 folders. At 200 files the layered run slowed from 484.7 to 542.0 ms and the chain from 432.5 to 519.2 ms. See the [measurements](../testing/PERFORMANCE_BENCHMARKS.md). The bundle grew from 2,047.85 to 2,069.73 kB, or 633.34 to 643.07 kB gzip.
- **Accessibility and responsive UI.** Labels, line patterns, position, count tags and accessible names supplement color. A keyboard-accessible table exposes original records. Chromium covered keyboard, reduced motion, both themes, a 1440 by 950 workspace and 375 by 740 dialogs. Desktop and mobile captures were inspected. The 11 axe screens reported no violations in the selected WCAG 2 A/AA and 2.1 A/AA tags.
- **Security, privacy and networking.** No new runtime dependencies, backend, telemetry, remote assets or execution of imported code. Search uses bounded literal terms and numeric comparisons. ZIP, snapshot, hostile input and recovery suites remained enabled. Test pages recorded no external HTTP requests during local use. Public GitHub import was not exercised against the live service.
- **Persistence and compatibility.** Save writes local navigation with the project. Delete and clear use the existing confirmed flows. Earlier records remain readable. A new snapshot starts without personal navigation. Before rolling back, export the graph and retain this build for access to saved navigation. Older validators may reject the additional workspace field.

## 4. Verification table

Run from RepoGraph unless stated. The comparison used the verified 293-file Phase 3 ZIP, SHA-256 `2dbfbb671fe57762937af6540af9e7fccbd47686f063d5c567a9d5fc9aa4d723`. Node 24.24.0, npm 11.21.3, Vite 7.3.2, Chromium 158.0.8127.0. Browser and packaging helpers were local to the verification environment. The in-repository verifier and browser suites are included.

| Command | Run | Result |
|---|---|---|
| `sha256sum ../RepoGraph_Phase_3_Verified.zip` | Yes | 0. Input digest above. |
| `python tests/verify_release.py ../RepoGraph_Phase_3_Verified.zip` | Yes, before edits | 0. Registry, CRCs, names and all bytes. |
| `npm ci --legacy-peer-deps --no-audit --fetch-retries=1` | Yes, clean extraction | 0. Installed from the lockfile. |
| `npx --no-install tsc --noEmit` | Yes | 0. Baseline and release including clean extraction. |
| `npx --no-install vitest run` | Yes | 0. Baseline 119, final 140 including clean extraction. |
| `node_modules/.bin/vitest run src/test/exploration/focus.test.ts` | Yes | 0 after correcting the asynchronous fixture. |
| `node_modules/.bin/vitest run src/test/exploration/groups.test.ts src/test/analysisFoundation.test.ts` | Yes | 0. 17 passed. |
| `node_modules/.bin/vitest run src/test/exploration/paths.test.ts` | Yes | 0. Filtered path behavior passed. |
| `node_modules/.bin/vitest run src/test/exploration/history.test.ts` | Yes | 0. Two history cases passed. |
| `node_modules/.bin/vitest run src/test/exploration` | Yes | 0. Final 21 passed. |
| `node tests/architecture.mjs` | Yes | 0. 155 baseline and 176 final production modules, no boundary failures or cycles. |
| `npm run build` | Yes | 0. Final 382 modules, single HTML output. |
| `REPOGRAPH_BENCHMARK=1 node_modules/.bin/vitest run src/test/performance.test.ts src/test/exploration/layouts.test.ts --reporter=verbose --disableConsoleIntercept --no-file-parallelism` | Yes | 0. Eight tests including timing samples. |
| `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/benchmark.py` | Yes | 0. Nine chain runs each before and after. |
| `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/renderer.py` | Yes | 0. Fifteen layered runs each before and after. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase01.py` | Yes | 0. Import through export and recovery. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase02.py` | Yes | 0. Language and evidence navigation. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase03.py` | Yes | 0. Architecture and rules. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase04.py` | Yes | 0. Graph exploration and navigation. |
| `python -B ../package4.py` | Yes | 0. Local packaging helper created the inventory, ZIP and external report. |
| `python tests/verify_release.py ../RepoGraph_Phase_4_Verified.zip` | Yes | 0. 70 registry rows and 330 files. |
| `python -m zipfile -t ../RepoGraph_Phase_4_Verified.zip` | Yes | 0. Archive test passed. |
| `python -m zipfile -e RepoGraph_Phase_4_Verified.zip phase4-final` | Yes, parent directory | 0. Fresh extraction. |
| `python tests/verify_release.py` | Yes | 0. Scope and documentation links. |
| `cmp dist/index.html ../../RepoGraph/dist/index.html` | Yes, extracted project | 0. Identical production HTML. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase01.py` | Yes, extracted project | 0. Browser regression passed. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase02.py` | Yes, extracted project | 0. Browser regression passed. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase03.py` | Yes, extracted project | 0. Browser regression passed. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase04.py` | Yes, extracted project | 0. Browser regression passed. |
| `python tests/verify_release.py ../../RepoGraph_Phase_4_Verified.zip` | Yes, extracted project | 0. Exact byte match. |
| `python -B ../smoke.py ../RepoGraph_Phase_4_Verified.zip` | Yes | 0. Local harness imported the release and downloaded analysis JSON. |
| Lint | NOT RUN | No configured script or linter. |

No baseline failure. During implementation a test initially cloned an unresolved promise, and intermediate type checks caught an unsupported Object.hasOwn call, an unused type import and incomplete canvas prop wiring. Those checks passed after fixes. The browser test switched to the accessible name of the direction combobox. Axe exposed a scroll region without a focus stop. Removing a focused history control could also leave the dialog, and Enter on a folded edge could activate the next control. Added focus recovery and guarded the triggering key. Repeated the focused and full suites. Existing assertions remained in place. npm reported an environment warning for http-proxy.

## 5. Regression report

Passed in local production Chromium on a static subpath. The four suites cover ZIP rejection, retry, worker and fallback analysis, graph selection, table and evidence, search, filtered traces, source preview, symbols, rules, save, reload, JSON round trip, SVG, Mermaid, CSV, Markdown, deletion, clear data, storage failure and mobile flows. No hosted site was published.

## 6. Documentation and registry

Updated the ten feature documents, [feature index](../features/FEATURE_INDEX.md), [registry](../features/PHASE_STATUS.md), [architecture decision](../architecture/ADR/004-phase-four.md), data flow, security, performance, [test strategy](../testing/TEST_STRATEGY.md), [manual QA](../testing/MANUAL_QA.md), release procedure, README and [changelog](../../CHANGELOG.md). The [change inventory](CHANGES_04.md) lists every release file. Only 001 through 034 are marked complete.

## 7. Artifact

`RepoGraph_Phase_4_Verified.zip` contains one RepoGraph root with source, tests, documentation, package manifests, lockfile, configuration and Pages workflow. All 330 CRCs, safe unique member names and byte comparisons passed. No Phase 3 files were removed. Exclusions cover dependency trees, build outputs, caches, Git metadata, credentials, local environment files, temporary logs and QA tooling outside the repository.

## 8. Remaining work

No known incomplete acceptance item for Features 025 through 034. Large or dense graphs may still need search, pan, zoom or Table View. Package and feature boundaries are inferred from conventions. Data must be explicitly saved. Browser testing was limited to Chromium. Physical devices, live screen readers, Firefox, WebKit and a hosted Pages deployment were not tested.

## 9. Next macro-phase

Phase 5 would cover Features 035 through 042, using the verified graph, evidence, file selection and source contracts. Work is paused pending explicit authorization.
