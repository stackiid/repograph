# 038 - Change impact analysis

Macro-phase 5 | COMPLETE | Priority High (current phase) | Verified 2026-12-13

Related features and dependencies include 010, 014, 022, 035, 036 and 042. See [ADR 005](../architecture/ADR/005-phase-five.md).

## Problem and user story

File metrics included a bounded blast-radius count without a complete path and usage explanation. As a reviewer I want to see who might depend on a changed file and inspect why each candidate appears.

## Scope and expected result

Show direct and transitive dependents, dependency paths, affected symbols, and related test candidates. Label results as static estimates and explain traversal rules.

The scope is interactive static review. Execution, editing, remote indexing and inferred runtime behavior are excluded.

## Implementation and algorithm

Insights opens an Impact view with separate direct and transitive sets, a shortest path for each dependent, potentially affected symbols, related test candidates and untraced local or dynamic references.

Traverse the full graph backwards with a breadth-first queue and visited map. Include all resolved kinds and confidence levels regardless of canvas filters. Store one predecessor toward the focus file. Count uses targeting a nearer file and collect tests associated with the visited set. Keep unresolved links outside the traversal.

## Interaction and accessibility

Focus file changes the estimate. Each dependent expands to evidence with source actions, confidence, and an empty message when needed. The dialog handles an empty graph and disabled source jumps. The core rejects a missing root.

These controls operate on an already loaded graph. Import progress and cancellation stay with the importer. Synchronous projections have no pending job to cancel. Use Escape to close a dialog and return focus. Findings include text labels and keyboard controls.

## Contracts, persistence and privacy

changeImpact consumes a validated ProjectGraph and a focus ID. Return distances, path reconstruction, uses, test IDs and unresolved records. FileMetrics keeps its separately labeled eight-hop summary.

The implementation uses the existing TypeScript, React and React Flow application. DOM events handle interaction. IndexedDB stores explicitly saved projects and localStorage stores validated preferences. No new dependency, permission or network request is needed. The view and queries are transient. There is no new persisted field or migration. Snapshot schema 1.2.0 remains in use. Treat source and identifiers as private. React renders them as text. Imported code is never executed.

## Performance

One adjacency pass and one breadth-first traversal. Symbol and test joins use indexes. Build individual paths on expansion and render initial batches of 40 records. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/impact/changeImpact.ts` (added)
- `src/features/insights/ImpactPanel.tsx` (added)
- `src/features/insights/InsightsDialog.tsx` (added)
- `src/features/insights/common.tsx` (added)
- `src/features/insights/insights.css` (added)
- `src/features/inspector/FileMetrics.tsx` (changed)
- `src/features/navigation/ExplorationBar.tsx` (changed)
- `src/app/App.tsx` (changed)
- `src/core/testing/relationships.ts` (added)
- `src/test/insights/impact.test.ts` (added)
- `tests/browser/phase05.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_05.md) for supporting integration and documentation changes.

## Verification

A cyclic import fixture passed with exact distances, reconstructed edges, unresolved paths, associated tests, an isolated file and invalid root. Chromium verified counts, use evidence and focus controls.

- `node_modules/.bin/vitest run src/test/source src/test/insights` passed all 21 Phase 5 tests in eight files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 161 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase05.py` exited 0.

## Manual reproduction and acceptance

Open Insights, select lib.ts and confirm two direct and two transitive dependents. Expand Card.tsx and follow the use of value. Look for Card.spec.tsx in the candidates.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Impact fixtures for direct/transitive dependencies, cycles, unresolved edges, and test candidate relationships.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

An import can be unused or conditional. Reflection and unresolved targets can hide consumers. Equal-length alternatives are omitted. The estimate cannot predict an actual failure.

Reopen the view or reimport the original project to refresh the analysis. Preserve the original ZIP and a private snapshot before rollback to Phase 4. Earlier builds can show different framework and test classifications. No storage downgrade is required.
