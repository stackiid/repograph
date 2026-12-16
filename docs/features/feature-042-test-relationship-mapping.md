# 042 - Test relationship mapping

Macro-phase 5 | COMPLETE | Priority High (current phase) | Verified 2026-12-13

Related features and dependencies include 009, 014, 035 and 038. See [ADR 005](../architecture/ADR/005-phase-five.md).

## Problem and user story

An inspector list offered limited test matches without a two-way explanation of the evidence. As a reviewer I want a shortlist of tests to inspect after an edit and a reason for each suggestion.

## Scope and expected result

Detect test files and static relationships to source. Do not claim runtime test coverage unless the user imports verified coverage data and the format is validated. Use accurate language such as “related test candidates.”

The scope is interactive static review. Execution, editing, remote indexing and inferred runtime behavior are excluded.

## Implementation and algorithm

Insights lists related test candidates and the reverse source candidates. Metrics and impact reuse the same classification and matching logic. No tests are run and no runtime coverage is inferred.

Recognize JS and TS spec or test suffixes, eligible __tests__ paths, Python test module names, Go _test.go and Java Test, Tests or TestCase endings. Prefer direct import evidence. For names use a nearby or unique same-language-family stem. Withhold ambiguous or generic distant matches and exclude declarations and common support directories.

## Interaction and accessibility

Select a source or a test in Tests. The heading changes direction, each row explains its basis and direct imports include their location. No matches and ambiguous stems are described. A convention alone does not supply a line number.

These controls operate on an already loaded graph. Import progress and cancellation stay with the importer. Synchronous projections have no pending job to cancel. Use Escape to close a dialog and return focus. Findings include text labels and keyboard controls.

## Contracts, persistence and privacy

testRelationships returns maps in both directions with conventions, evidence, confidence and ambiguous IDs. Metrics continue using relatedTestIds. Imported older metrics may reflect earlier heuristics. Reanalyze the ZIP to refresh them.

The implementation uses the existing TypeScript, React and React Flow application. DOM events handle interaction. IndexedDB stores explicitly saved projects and localStorage stores validated preferences. No new dependency, permission or network request is needed. The view and queries are transient. There is no new persisted field or migration. Snapshot schema 1.2.0 remains in use. Treat source and identifiers as private. React renders them as text. Imported code is never executed.

## Performance

Index test paths, directory stems and language families, then join static edges. Initial lists render 40 entries. This avoids pairing every test with every source. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/testing/conventions.ts` (added)
- `src/core/testing/relationships.ts` (added)
- `src/core/archive/pathUtils.ts` (changed)
- `src/core/graph/metricsEngine.ts` (changed)
- `src/core/impact/changeImpact.ts` (added)
- `src/features/insights/TestsPanel.tsx` (added)
- `src/features/insights/InsightsDialog.tsx` (added)
- `src/features/insights/common.tsx` (added)
- `src/features/inspector/FileMetrics.tsx` (changed)
- `src/test/insights/tests.test.ts` (added)
- `tests/browser/phase05.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_05.md) for supporting integration and documentation changes.

## Verification

Two fixtures passed across JS and TS, Python, Go and Java, with support files, generic names, declarations, ambiguous names and decoys excluded. Chromium checked both directions and the impact candidate.

- `node_modules/.bin/vitest run src/test/source src/test/insights` passed all 21 Phase 5 tests in eight files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 161 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase05.py` exited 0.

## Manual reproduction and acceptance

Choose Card.tsx in Tests. Inspect the direct import in Card.spec.tsx. Choose the test to confirm the reverse source candidate.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Test naming/import convention fixtures, false-positive tests, and no unsupported coverage claims.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

A test can import setup code or skip a branch entirely. Custom test frameworks, generated cases and unconventional paths can be missed. Verified coverage ingestion and execution are outside this feature.

Reopen the view or reimport the original project to refresh the analysis. Preserve the original ZIP and a private snapshot before rollback to Phase 4. Earlier builds can show different framework and test classifications. No storage downgrade is required.
