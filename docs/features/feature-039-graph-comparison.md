# 039 - Graph comparison

Macro-phase 5 | COMPLETE | Priority High (current phase) | Verified 2026-12-13

Related features and dependencies include 002, 005, 006, 010 and 035. See [ADR 005](../architecture/ADR/005-phase-five.md).

## Problem and user story

Projects could be exported and restored individually. There was no two-project comparison. As a maintainer I want to compare two saved or exported analyses without overwriting my active work.

## Scope and expected result

Compare two project snapshots for added, removed, and changed files, symbols, and relationships. Handle renames and schema versions with explicit ambiguity. Do not silently compare incompatible data.

The scope is interactive static review. Execution, editing, remote indexing and inferred runtime behavior are excluded.

## Implementation and algorithm

Insights accepts current, saved or local JSON inputs on either side. It reports added, removed and changed files, symbol groups and directed links, unknown text, possible moves and ambiguous matches.

Validate both graphs. Compare canonical paths, retained text, size, classification and symbol metadata. Group overloads by file, scope and name. Count differing text segments at declaration boundaries to detect body edits with identical spans. Compare ordered endpoint pairs, kinds, confidence and sorted evidence. Only globally unique, nonblank identical retained text suggests a move. Preserve additions and removals in every case.

## Interaction and accessibility

Compare is disabled until both inputs are available and while running. A live region announces validation, local fallback, completion and cancellation. Input changes discard stale results. Failure presents a recoverable alert. Each change group has a total and expandable rows.

These controls operate on an already loaded graph. Import progress and cancellation stay with the importer. Synchronous projections have no pending job to cancel. Use Escape to close a dialog and return focus. Findings include text labels and keyboard controls.

## Contracts, persistence and privacy

ComparisonRequest and Reply use protocol version 1. A dedicated inline Worker accepts File or ProjectGraph. readSnapshot preserves the original version and migrates supported 1.0.0 and 1.1.0 inputs to 1.2.0 in memory. Unknown or malformed versions fail. Comparison never saves either side.

The implementation uses the existing TypeScript, React and React Flow application. DOM events handle interaction. IndexedDB stores explicitly saved projects and localStorage stores validated preferences. No new dependency, permission or network request is needed. The view and queries are transient. There is no new persisted field or migration. Snapshot schema 1.2.0 remains in use. Treat source and identifiers as private. React renders them as text. Imported code is never executed.

## Performance

JSON files are limited to 64 MiB each. Use maps, sorted comparisons and shared scans across overlapping declarations. Cancellation terminates the worker. In the fallback a running synchronous comparison may briefly occupy the main thread. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/comparison/compare.ts` (added)
- `src/core/comparison/job.ts` (added)
- `src/core/comparison/renames.ts` (added)
- `src/core/comparison/spanChanges.ts` (added)
- `src/core/export/snapshot.ts` (changed)
- `src/workers/compareInBrowser.ts` (added)
- `src/workers/comparison.worker.ts` (added)
- `src/features/insights/ComparePanel.tsx` (added)
- `src/features/insights/InsightsDialog.tsx` (added)
- `src/features/insights/common.tsx` (added)
- `src/test/insights/compare.test.ts` (added)
- `tests/browser/phase05.py` (added)
- `tests/browser/source_benchmark.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_05.md) for supporting integration and documentation changes.

## Verification

Four comparison tests passed for file and relationship evidence, same-size body changes, decoys, duplicates, source-free inputs and schema handling. Chromium exercised both input paths, an unsupported version, cancellation and worker fallback.

- `node_modules/.bin/vitest run src/test/source src/test/insights` passed all 21 Phase 5 tests in eight files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 161 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase05.py` exited 0.

## Manual reproduction and acceptance

Save the original fixture and import the update. In Insights choose Compare. Reject a version 99 JSON, then compare the original saved workspace or exported JSON against Current. Check the possible move from former.md to current.md.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Snapshot comparison fixtures, rename ambiguity tests, and clear incompatible-snapshot states.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

Moves with edits may appear only as removal and addition. Without retained source, equal-size edits can go undetected. Body comparisons require complete, readable spans. Positions, formatting, parser versions and settings can produce changes without a behavioral difference.

Reopen the view or reimport the original project to refresh the analysis. Preserve the original ZIP and a private snapshot before rollback to Phase 4. Earlier builds can show different framework and test classifications. No storage downgrade is required.
