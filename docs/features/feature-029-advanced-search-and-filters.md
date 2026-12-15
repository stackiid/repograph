# 029 - Advanced search and filters

Macro-phase 4 | COMPLETE | Priority P1 | Verified 2026-12-12

Related features and dependencies include 006, 026, 028. See [ADR 004](../architecture/ADR/004-phase-four.md).

## Problem and user story

The graph and repository tree each performed separate simple text matching. I want a reproducible intersection of language, filename, evidence, relationships and metrics.

## Scope and expected result

Search path, filename, language, symbol, edge type, metrics, evidence state, and combined conditions. Provide predictable filtering, reset, and empty states. Search must be bounded for large projects.

## Implementation and algorithm

Files accepts quoted phrases and space-separated AND conditions. Unqualified terms search paths, declarations and routes. Fields support path, name or filename, lang or language, symbol, route, edge and state. Compare in, out, lines, bytes, depth, centrality, instability and decisions with =, <, >, <= or >=.

Compile up to 12 unique or repeated terms within 256 characters. Lowercase literals, reject invalid field syntax and non-numeric comparisons, and index evidence or incident edges into sets. A missing metric fails the condition. No user-defined regular expression runs.

## Interaction and accessibility

Search help shows an example. Invalid syntax raises an alert with no matches. Clear removes the query, Reset all restores link types and file filters. The tree initially displays up to 150 matches.

These controls operate on an already loaded graph. Import progress, cancellation and failure remain with the existing importer. Closing a panel with Escape dismisses it. Applied view changes take effect immediately. Use Reset or reopen the saved workspace to recover an earlier view.

## Contracts, persistence and privacy

compileSearch returns matches and error. groupFiles and filterProjectGraphView use the same predicate. Search is temporary. Metrics refer to canonical files. Tree results use text conditions, while canvas toggles further narrow the view.

The implementation uses the existing TypeScript, React and React Flow application. DOM events handle interaction. IndexedDB stores explicitly saved projects and localStorage stores validated preferences. No new dependency, permission or network request is needed. File labels, queries and bookmark names are text. Imported code is never executed.

## Performance

Bounded conditions limit repeated scans. The deterministic 10,000-file fixture selects the final two files. Additional tree rows are requested in batches. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/graph/search.ts` (added)
- `src/core/graph/groupFiles.ts` (changed)
- `src/core/graph/filterProjectGraphView.ts` (changed)
- `src/core/contracts/relationships.ts` (changed)
- `src/features/graph-explorer/panels/ExplorerPanel.tsx` (changed)
- `src/test/exploration/search.test.ts` (added)
- `tests/browser/phase04.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_04.md) for supporting integration and documentation changes.

## Verification

Quoted paths, case, multiple predicates, empty and invalid input, unsupported fields, unknown kinds and states, overlong input, reset and large data.

- `node_modules/.bin/vitest run src/test/exploration` passed all 21 Phase 4 tests in nine files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 140 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase04.py` exited 0.

## Manual reproduction and acceptance

Enter in:bad, then lang:typescript symbol:greet edge:import out:>=2. Check the error followed by one match. Reset to six files.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Deterministic results, combinations, reset behavior, malformed input, and large-input tests.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

Literal substring matching may include similar names. Language IDs match exactly. Different clauses can match separate evidence on the same file. This is file search, separate from source text search.

The view relies on the analysis records. Inferred links may be incorrect, and unresolved or unsupported references can leave missing connections. Inspect the original evidence before acting. Reset the view or reimport the source ZIP to recover. For rollback, export graph data from this build before returning to Phase 3. The previous build may reject saved records containing navigation.
