# 026 - Focus/neighborhood mode

Macro-phase 4 | COMPLETE | Priority P1 | Verified 2026-12-12

Related features and dependencies include 003, 025. See [ADR 004](../architecture/ADR/004-phase-four.md).

## Problem and user story

Focus followed both directions only. I need to distinguish what a file uses from what depends on it.

## Scope and expected result

Show incoming/outgoing neighbors and configurable depth. Include clear reset and explain active filters. View filters must not mutate canonical analysis data.

## Implementation and algorithm

Select a file and choose Focus Neighbors. Choose incoming, outgoing or both, then one to three hops. Exit Focus resets radius and direction. Reset restores the whole view.

Index enabled links by direction and enqueue each file once up to the hop bound. Retain links with both endpoints in the resulting set. Intersect with file filters and drop isolates last if requested.

## Interaction and accessibility

Direction and pressed hop buttons appear at the focus root. The status and breadcrumbs name the focus and active restrictions. An empty intersection offers Reset Active Filters.

These controls operate on an already loaded graph. Import progress, cancellation and failure remain with the existing importer. Closing a panel with Escape dismisses it. Applied view changes take effect immediately. Use Reset or reopen the saved workspace to recover an earlier view.

## Contracts, persistence and privacy

computeNeighborhood returns distances, node IDs and edge IDs. GraphFilterState carries focusNodeId, focusDepth and focusDirection only in memory. Derived files and links leave the canonical graph untouched.

The implementation uses the existing TypeScript, React and React Flow application. DOM events handle interaction. IndexedDB stores explicitly saved projects and localStorage stores validated preferences. No new dependency, permission or network request is needed. File labels, queries and bookmark names are text. Imported code is never executed.

## Performance

One adjacency construction, one bounded traversal and one induced-edge pass. Work is linear in visited files plus scanned links. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/graph/pathFinder.ts` (changed)
- `src/core/graph/filterProjectGraphView.ts` (changed)
- `src/core/contracts/project.ts` (changed)
- `src/features/graph-explorer/defaultFilters.ts` (changed)
- `src/features/inspector/FileActions.tsx` (changed)
- `src/app/WorkspaceStatusBar.tsx` (changed)
- `src/features/navigation/ExplorationBar.tsx` (added)
- `src/test/exploration/focus.test.ts` (added)
- `tests/browser/phase04.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_04.md) for supporting integration and documentation changes.

## Verification

Direction-specific fixture, hop boundary, disconnected file, reset and deep equality against a saved graph copy.

- `node_modules/.bin/vitest run src/test/exploration` passed all 21 Phase 4 tests in nine files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 140 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase04.py` exited 0.

## Manual reproduction and acceptance

Select a.ts. Choose outgoing for three files, incoming at two hops for four. Exit to restore six. Check the current scope in the footer.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Direction/depth/reset tests and canonical-data immutability tests.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

The radius counts file links. Endpoints excluded by another filter may disappear. Direction controls discovery, so displayed endpoints may also have a reverse link.

The view relies on the analysis records. Inferred links may be incorrect, and unresolved or unsupported references can leave missing connections. Inspect the original evidence before acting. Reset the view or reimport the source ZIP to recover. For rollback, export graph data from this build before returning to Phase 3. The previous build may reject saved records containing navigation.
