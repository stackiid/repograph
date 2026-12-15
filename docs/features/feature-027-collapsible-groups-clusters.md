# 027 - Collapsible groups/clusters

Macro-phase 4 | COMPLETE | Priority P1 | Verified 2026-12-12

Related features and dependencies include 003, 025, 026. See [ADR 004](../architecture/ADR/004-phase-four.md).

## Problem and user story

Folder folding hid internal links and exposed only the first contributing relationship. I want to inspect a subsystem without losing the evidence behind its incoming arrows.

## Scope and expected result

Group folders, packages, and features. Aggregate edges accurately, expose hidden members, and preserve relationship counts and identity. Avoid duplicated or lost relationships during collapse/expand.

## Implementation and algorithm

Groups provides nested folder, package and feature folds. Inspect lists members, internal links and boundary records. Select an aggregate arrow to choose an original link. Expand all restores files.

Use the outermost active ancestor, the nearest package.json, go.mod, Cargo.toml, pom.xml, pyproject.toml or composer.json, or a child of features/ or modules/. Store one owner per file. Partition directed endpoint pairs. A loop inside a group belongs to its internal list. Real ungrouped loops remain visible. Sum original boundary fan counts.

## Interaction and accessibility

Use Fold all, Inspect and Expand with the keyboard. The selector explains missing package or feature roots. The UI distinguishes repository counts from matching members. Expansion retains nested choices.

These controls operate on an already loaded graph. Import progress, cancellation and failure remain with the existing importer. Closing a panel with Escape dismisses it. Applied view changes take effect immediately. Use Reset or reopen the saved workspace to recover an earlier view.

## Contracts, persistence and privacy

GraphView keeps files and links beside projected nodes, edges, groups, owners and contributors. Group IDs avoid real file IDs. A projected arrow uses its first member ID for rendering and opens the complete list. Table and filtered exports use original records. Folds are session state.

The implementation uses the existing TypeScript, React and React Flow application. DOM events handle interaction. IndexedDB stores explicitly saved projects and localStorage stores validated preferences. No new dependency, permission or network request is needed. File labels, queries and bookmark names are text. Imported code is never executed.

## Performance

Build one membership index and bucket links by a serialized ordered pair. Append evidence once per record. Member and boundary lists expand in pages. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/graph/grouping.ts` (added)
- `src/core/graph/filterProjectGraphView.ts` (changed)
- `src/features/graph-explorer/GroupsPanel.tsx` (added)
- `src/features/graph-explorer/LeftSidebar.tsx` (changed)
- `src/features/graph-explorer/GraphTable.tsx` (changed)
- `src/features/navigation/useExplorer.ts` (added)
- `src/app/App.tsx` (changed)
- `src/test/exploration/groups.test.ts` (added)
- `tests/browser/phase04.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_04.md) for supporting integration and documentation changes.

## Verification

Nested fold restoration, nearest manifest, feature keys, outgoing and reverse crossings, self-loops, counts, original evidence and a complete round trip.

- `node_modules/.bin/vitest run src/test/exploration` passed all 21 Phase 4 tests in nine files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 140 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase04.py` exited 0.

## Manual reproduction and acceptance

Switch from package to feature. Fold two feature files, inspect one internal and four boundary links, open the x2 arrow and inspect the second original source.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Aggregation and round-trip view-state tests for nested groups, self-loops, and cross-group edges.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

Manifest and folder conventions can omit custom roots. These groups describe paths and do not prove ownership. Choose Folder or Expand all for other structures.

The view relies on the analysis records. Inferred links may be incorrect, and unresolved or unsupported references can leave missing connections. Inspect the original evidence before acting. Reset the view or reimport the source ZIP to recover. For rollback, export graph data from this build before returning to Phase 3. The previous build may reject saved records containing navigation.
