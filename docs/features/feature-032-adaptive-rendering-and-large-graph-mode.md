# 032 - Adaptive rendering and large-graph mode

Macro-phase 4 | COMPLETE | Priority P1 | Verified 2026-12-12

Related features and dependencies include 025, 027, 029, 031. See [ADR 004](../architecture/ADR/004-phase-four.md).

## Problem and user story

Viewport culling and label thresholds had no comparative renderer benchmark. I want a usable overview without losing files, links or access to their evidence.

## Scope and expected result

Use measured thresholds for label reduction, clustering, level of detail, viewport culling, and rendering optimization. Thresholds must be based on benchmark evidence and configurable where useful.

## Implementation and algorithm

Automatic mode reduces default labels above 40 links, simplifies cards and enables viewport optimization at 100 files or 160 links, and considers folder aggregation at 400 files or 760 links. Full or Compact overrides auto detail.

Use pre-fold counts for policy. Locate branches below the common root and skip a single-folder collapse. Do not start automatic folding during a query, trace, focus or explicit grouping. Disable the default minimap on large inputs. Cull large unfolded views and projections of 100 or more cards.

## Interaction and accessibility

View explains the thresholds. Groups reveals aggregate contents. Jump and search reveal files. At high density use the table and keyboard rather than relying on offscreen SVG elements.

These controls operate on an already loaded graph. Import progress, cancellation and failure remain with the existing importer. Closing a panel with Escape dismisses it. Applied view changes take effect immediately. Use Reset or reopen the saved workspace to recover an earlier view.

## Contracts, persistence and privacy

renderPolicy returns display decisions. automaticFolders derives a new filter. GraphView still holds original filtered records for the table and exports. Only detail and style defaults persist. Expand all suspends automatic folding until reset.

The implementation uses the existing TypeScript, React and React Flow application. DOM events handle interaction. IndexedDB stores explicitly saved projects and localStorage stores validated preferences. No new dependency, permission or network request is needed. File labels, queries and bookmark names are text. Imported code is never executed.

## Performance

Three fresh production contexts per size. At 800 layered files the median first display changed from 1311.2 to 906.8 ms. At 200 it changed from 484.7 to 542.0 ms. See the measurement tables for all runs and limitations. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/features/graph-explorer/renderPolicy.ts` (added)
- `src/features/graph-explorer/GraphCanvas.tsx` (changed)
- `src/features/graph-explorer/GraphTable.tsx` (changed)
- `src/features/graph-explorer/FileGraphNode.tsx` (changed)
- `src/features/graph-explorer/panels/ExplorerPanel.tsx` (changed)
- `src/features/navigation/useExplorer.ts` (added)
- `src/test/exploration/render.test.ts` (added)
- `tests/browser/phase04.py` (added)
- `tests/browser/renderer.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_04.md) for supporting integration and documentation changes.

## Verification

Exact threshold boundaries, overrides, filtered views, unchanged canonical graph, all three levels, production layered and chain measurements.

- `node_modules/.bin/vitest run src/test/exploration` passed all 21 Phase 4 tests in nine files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 140 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase04.py` exited 0.

## Manual reproduction and acceptance

Import 400 layered files. Observe 20 automatic groups with 400 files and 760 original links. Open the table, count 400 rows, search n0.ts, then clear to restore the overview.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Documented benchmarks, threshold tests, and correct graph semantics at every detail level.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

A single flat folder cannot produce a useful folder overview. Full detail and all labels can be expensive. Extreme layouts need pan or search at the zoom floor. Timing depends on hardware and topology.

The view relies on the analysis records. Inferred links may be incorrect, and unresolved or unsupported references can leave missing connections. Inspect the original evidence before acting. Reset the view or reimport the source ZIP to recover. For rollback, export graph data from this build before returning to Phase 3. The previous build may reject saved records containing navigation.
