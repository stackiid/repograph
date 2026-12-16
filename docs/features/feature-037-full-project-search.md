# 037 - Full-project search

Macro-phase 5 | COMPLETE | Priority High (current phase) | Verified 2026-12-13

Related features and dependencies include 003, 009, 010, 029, 035 and 036. See [ADR 005](../architecture/ADR/005-phase-five.md).

## Problem and user story

A synchronous substring search lacked query modes, full count context and cancellation. As a maintainer I want a repository search that keeps the UI usable and explains when results are incomplete.

## Scope and expected result

Search source text, identifiers, filenames, and safe regular expressions. Apply resource limits, cancellation, binary exclusion, malformed-regex handling, and clear result counts.

The scope is interactive static review. Execution, editing, remote indexing and inferred runtime behavior are excluded.

## Implementation and algorithm

The Code sidebar searches source, indexed identifiers, file paths and a documented regular expression subset. It displays counts, skipped files, long lines and stopping reasons. A result selects its file or opens a recorded line.

Literal modes use substring matching. A finite-state matcher supports anchors, dot, classes, escaped punctuation, digit, word and whitespace classes and single-atom repetition. It never evaluates user expressions through RegExp. Empty matches, groups, alternation, backreferences and malformed syntax are rejected. A new query aborts prior work.

## Interaction and accessibility

An empty query prompts for input. Searching offers cancellation. Cancelled runs allow retry. Errors are announced. A status region distinguishes matching lines, paths and indexed occurrences. Case matching is optional. Source-free projects retain metadata searches.

These controls operate on an already loaded graph. Import progress and cancellation stay with the importer. Synchronous projections have no pending job to cancel. Use Escape to close a dialog and return focus. Findings include text labels and keyboard controls.

## Contracts, persistence and privacy

projectSearch returns ScanResult with hits, skipped counts, scanned files and limits. A React hook debounces for 180 ms and uses AbortController, timers and progress callbacks. Only the current task can publish a result.

The implementation uses the existing TypeScript, React and React Flow application. DOM events handle interaction. IndexedDB stores explicitly saved projects and localStorage stores validated preferences. No new dependency, permission or network request is needed. The view and queries are transient. There is no new persisted field or migration. Snapshot schema 1.2.0 remains in use. Treat source and identifiers as private. React renders them as text. Imported code is never executed.

## Performance

Maximum 256 query units or 128 for regex, 200 hits, 500,000 records, 4 Mi units per retained file, 32 Mi total source units and 32 Mi pattern work units. Lines above 16,384 units are skipped. The scanner yields between batches. Three runs per fixture exercised all modes on 20, 200 and 800 files. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/search/pattern.ts` (added)
- `src/core/search/projectSearch.ts` (added)
- `src/features/search/SourceSearchPanel.tsx` (changed)
- `src/features/search/searchSource.ts` (changed)
- `src/features/graph-explorer/LeftSidebar.tsx` (changed)
- `src/core/source/document.ts` (added)
- `src/test/source/search.test.ts` (added)
- `tests/browser/phase05.py` (added)
- `tests/browser/source_benchmark.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_05.md) for supporting integration and documentation changes.

## Verification

Three focused tests passed for syntax, all modes, line accuracy, binary exclusion, caps, query rejection and mid-scan cancellation. Browser checks covered retry, changing modes, failure recovery and a late-line jump. All 36 benchmark searches finished.

- `node_modules/.bin/vitest run src/test/source src/test/insights` passed all 21 Phase 5 tests in eight files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 161 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase05.py` exited 0.

## Manual reproduction and acceptance

In Code try (x+)+ in Regex and observe rejection. Search for ^export, cancel another query, retry it, then find Card.spec in Filenames and open finalLabel in Source text.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Regex safety and resource-bound tests. Search remains responsive on benchmark repositories.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

Regex is line-local with a restricted grammar and simple case conversion. Multiple hits on a line count once in text modes. Comments and strings can match literal text. Truncation, omitted source and unindexed identifiers can hide matches.

Reopen the view or reimport the original project to refresh the analysis. Preserve the original ZIP and a private snapshot before rollback to Phase 4. Earlier builds can show different framework and test classifications. No storage downgrade is required.
