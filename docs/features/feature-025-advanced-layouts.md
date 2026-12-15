# 025 - Advanced layouts

Macro-phase 4 | COMPLETE | Priority P1 | Verified 2026-12-12

Related features and dependencies include 003, 014, 015. See [ADR 004](../architecture/ADR/004-phase-four.md).

## Problem and user story

Three layout modes shared a single module. Circular and tree arrangements were unavailable. I want to switch between dependency flow, folder ownership and central files while keeping the same selection.

## Scope and expected result

Add justified directed/layered, radial, circular, tree, and clustered layouts. Keep layout algorithms independent of React rendering. Preserve stable node identity and edge relationships. Handle cycles, disconnected nodes, and large graph inputs.

## Implementation and algorithm

Choose Layered flow for dependencies, Radial hubs for centrality, Circular for an order-neutral overview, Dependency tree for first-discovery branches or Folder clusters for directory boxes.

Sort file IDs, build sorted adjacency and advance ranks with a queue. Break a blocked cycle at the first remaining ID for placement. Tree uses iterative discovery and leaf slots. Circles use a minimum chord and radial rings use increasing capacities. Directory boxes use local grids. Scale geometry after placement.

## Interaction and accessibility

The toolbar select, Appearance and command search offer the same five modes. Empty sets return no positions. Keyboard selection and the file table remain available with dense or crossed lines.

These controls operate on an already loaded graph. Import progress, cancellation and failure remain with the existing importer. Closing a panel with Escape dismisses it. Applied view changes take effect immediately. Use Reset or reopen the saved workspace to recover an earlier view.

## Contracts, persistence and privacy

computeGraphLayout accepts nodes, edges, mode and spacing. It returns positions keyed by original IDs and optional cluster rectangles. The React-free functions own no application state. Layout and spacing are browser preferences. Drag offsets reset with geometry.

The implementation uses the existing TypeScript, React and React Flow application. DOM events handle interaction. IndexedDB stores explicitly saved projects and localStorage stores validated preferences. No new dependency, permission or network request is needed. File labels, queries and bookmark names are text. Imported code is never executed.

## Performance

Sorted lists and iterative traversal avoid recursive chain failures. Timed all five layouts on 800 nodes and exercised 5,000-node chains. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/graph/layoutEngine.ts` (changed)
- `src/core/graph/layouts/circular.ts` (added)
- `src/core/graph/layouts/directory.ts` (added)
- `src/core/graph/layouts/geometry.ts` (added)
- `src/core/graph/layouts/layered.ts` (added)
- `src/core/graph/layouts/radial.ts` (added)
- `src/core/graph/layouts/topology.ts` (added)
- `src/core/graph/layouts/tree.ts` (added)
- `src/core/contracts/classification.ts` (changed)
- `src/app/WorkspaceToolbar.tsx` (changed)
- `src/features/graph-explorer/GraphCanvas.tsx` (changed)
- `src/features/graph-explorer/ReturnEdge.tsx` (added)
- `src/test/exploration/layouts.test.ts` (added)
- `tests/browser/phase04.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_04.md) for supporting integration and documentation changes.

## Verification

Permutation, non-overlap, empty, finite, long chain, immutability and timed fan-out fixtures.

- `node_modules/.bin/vitest run src/test/exploration` passed all 21 Phase 4 tests in nine files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 140 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase04.py` exited 0.

## Manual reproduction and acceptance

Choose each layout with a cycle and a disconnected file. Confirm six separate cards, five links and unchanged IDs. Change spacing and reset.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Deterministic layout fixtures and usability checks for different graph shapes.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

A tree edge is a placement choice. Cross-links and cycles remain real. No minimization of crossings or persistence of drag coordinates.

The view relies on the analysis records. Inferred links may be incorrect, and unresolved or unsupported references can leave missing connections. Inspect the original evidence before acting. Reset the view or reimport the source ZIP to recover. For rollback, export graph data from this build before returning to Phase 3. The previous build may reject saved records containing navigation.
