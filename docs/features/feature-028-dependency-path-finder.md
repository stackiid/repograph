# 028 - Dependency path finder

Macro-phase 4 | COMPLETE | Priority P1 | Verified 2026-12-12

Related features and dependencies include 006, 026, 027. See [ADR 004](../architecture/ADR/004-phase-four.md).

## Problem and user story

Breadth-first paths ignored relationship type switches. I want the shortest route through allowed kinds of references, with direction made explicit.

## Scope and expected result

Find shortest paths between selected nodes with direction and edge-type filters. Highlight the path, explain direction, and show a useful no-path state. Support cycles and disconnected graphs.

## Implementation and algorithm

Path takes two files and directed, reverse or undirected traversal. Kind checkboxes apply to path and graph. Reveal the trace to clear file filters and open groups without changing the allowed kinds.

Build adjacency only when at least one kind is enabled. Record each predecessor, original edge ID and traversal direction. Walk predecessors on first discovery. Equal endpoints have zero hops. Arrow direction continues to indicate the original relationship.

## Interaction and accessibility

Missing endpoints wait for selection. A disconnected pair or no allowed edges explains how to change the trace. Step buttons show order and orientation. PATH and numbered cards supplement highlighting. Clear trace removes the route.

These controls operate on an already loaded graph. Import progress, cancellation and failure remain with the existing importer. Closing a panel with Escape dismisses it. Applied view changes take effect immediately. Use Reset or reopen the saved workspace to recover an earlier view.

## Contracts, persistence and privacy

findShortestDependencyPath accepts an optional kind list. ShortestPathResult contains ordered nodeIds, edgeIds and steps. Endpoints, selected kinds and trace are temporary. Group provenance preserves crossing highlights.

The implementation uses the existing TypeScript, React and React Flow application. DOM events handle interaction. IndexedDB stores explicitly saved projects and localStorage stores validated preferences. No new dependency, permission or network request is needed. File labels, queries and bookmark names are text. Imported code is never executed.

## Performance

Linear adjacency and breadth-first traversal with a cursor queue. File filters do not recompute paths unless the allowed kinds change. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/graph/pathFinder.ts` (changed)
- `src/features/path-finder/PathFinderPanel.tsx` (changed)
- `src/features/graph-explorer/LeftSidebar.tsx` (changed)
- `src/features/graph-explorer/buildEdges.ts` (added)
- `src/app/App.tsx` (changed)
- `src/test/exploration/paths.test.ts` (added)
- `tests/browser/phase04.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_04.md) for supporting integration and documentation changes.

## Verification

Directed and reverse arcs, two-way traversal, filtered longer route, empty kinds, cycle, disconnected target and zero-hop fixtures.

- `node_modules/.bin/vitest run src/test/exploration` passed all 21 Phase 4 tests in nine files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 140 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase04.py` exited 0.

## Manual reproduction and acceptance

Trace main.ts to io.ts. Check two hops and the third numbered card. Disable static imports to get no path. Enable them and reveal the trace.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Directed, undirected where offered, cyclic, disconnected, and filtered fixtures.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

Search uses all files. File filters can hide steps until revealed. Equal-length ties follow canonical edge order. Static reachability cannot demonstrate runtime behavior.

The view relies on the analysis records. Inferred links may be incorrect, and unresolved or unsupported references can leave missing connections. Inspect the original evidence before acting. Reset the view or reimport the source ZIP to recover. For rollback, export graph data from this build before returning to Phase 3. The previous build may reject saved records containing navigation.
