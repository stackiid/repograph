# 033 - Navigation history and bookmarks

Macro-phase 4 | COMPLETE | Priority P1 | Verified 2026-12-12

Related features and dependencies include 003, 030. See [ADR 004](../architecture/ADR/004-phase-four.md).

## Problem and user story

Saved workspace records contained the graph without a navigation record. I want to save named locations, return later and remove obsolete references without opening the wrong project.

## Scope and expected result

Persist exploration history, pinned nodes, and named bookmarks. Handle nodes that no longer exist after reanalysis, changed snapshots, and active filters safely.

## Implementation and algorithm

Explore records visits and lets you pin, unpin, name, rename, open or remove a bookmark and clear history. Save writes the current state with this workspace. A fresh import starts with empty navigation.

Bound history, pins and bookmarks separately at 100. Drop consecutive duplicate visits and truncate forward history after branching. Accept nonblank unique names up to 80 characters. Reconcile IDs on restore. Skip stale visits and disable unavailable pins and bookmarks while allowing removal.

## Interaction and accessibility

Blank names cannot be submitted. Duplicate names receive a message. Stale links cannot be opened. Empty lists show counts. Changes are in memory until Save succeeds. Storage faults use existing alerts. Escape closes the dialog.

These controls operate on an already loaded graph. Import progress, cancellation and failure remain with the existing importer. Closing a panel with Escape dismisses it. Applied view changes take effect immediately. Use Reset or reopen the saved workspace to recover an earlier view.

## Contracts, persistence and privacy

SavedWorkspaceRecord gains optional validated navigation in IndexedDB. Existing records read with empty state. No schema bump to ProjectGraph 1.2.0. Snapshots never receive this record. Clear and delete use the existing workspace transactions.

The implementation uses the existing TypeScript, React and React Flow application. DOM events handle interaction. IndexedDB stores explicitly saved projects and localStorage stores validated preferences. No new dependency, permission or network request is needed. File labels, queries and bookmark names are text. Imported code is never executed.

## Performance

Small bounded arrays and one file-ID set on restore. Byte estimates include saved navigation. Source text is not copied into navigation. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/features/navigation/history.ts` (added)
- `src/features/navigation/NavigationPanel.tsx` (added)
- `src/features/navigation/useExplorer.ts` (added)
- `src/core/contracts/project.ts` (changed)
- `src/core/contracts/validateGraph.ts` (changed)
- `src/core/persistence/indexedDbStore.ts` (changed)
- `src/app/App.tsx` (changed)
- `src/test/exploration/history.test.ts` (added)
- `src/test/exploration/persistence.test.ts` (added)
- `tests/browser/phase04.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_04.md) for supporting integration and documentation changes.

## Verification

History cap and branch, duplicate names, removals, stale target reconciliation, malformed records, older records, storage reopen and workspace isolation.

- `node_modules/.bin/vitest run src/test/exploration` passed all 21 Phase 4 tests in nine files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 140 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase04.py` exited 0.

## Manual reproduction and acceptance

Pin a.ts, add Home, rename to Start, save and reload. Reopen through Start, remove the bookmark and pin, clear history, check focus, then open a separate archive.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Add/remove/rename/reopen/stale-node tests and local persistence.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

Save again after editing. Importing a new ZIP or snapshot starts a separate session. Matching paths are addresses, not proof that content has stayed the same. Browser data can be cleared or evicted.

The view relies on the analysis records. Inferred links may be incorrect, and unresolved or unsupported references can leave missing connections. Inspect the original evidence before acting. Reset the view or reimport the source ZIP to recover. For rollback, export graph data from this build before returning to Phase 3. The previous build may reject saved records containing navigation.
