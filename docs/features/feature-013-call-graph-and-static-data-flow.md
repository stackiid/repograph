# Feature 013 - Call graph and static data flow

Macro-phase 2 · COMPLETE · Required for this phase · Completed 2026-12-12

Related features and dependencies are 008, 009, 010, 012. See [ADR 002](../architecture/ADR/002-phase-two.md) and the [tested capability matrix](../architecture/LANGUAGE_CAPABILITIES.md).

## Problem and user story

File-level imported-name links could not identify a caller, show uncertain call sites separately or explain how a named argument or result moved.

As a reviewer I want a trace between functions with call-site evidence, explicit uncertainty and simple parameter or result relationships.

## Scope, algorithm and result

Attached call observations to owners and matched unique callable definitions. Used cycle-safe breadth-first search for shortest paths with an opt-in for inferred edges. Derived named positional argument, assignment and direct return links only when syntax and a target support them. Unmatched sites keep reasons and produce no guessed flows.

ProjectGraph.references with kind call supplies the graph. DataFlow links to a call ID with endpoints, optional position, confidence and explanation. Validation rejects dangling or inconsistent flow records. JSON carries both collections and Markdown explains call sites and flows.

## Interaction and recovery

Under Code > Calls, filter by name or confidence, open Data flow or select a Caller and Destination. The trace indicates missing endpoints or no route. Repeat an endpoint for recursion. Results page by 40, endpoint selectors show 100 matches and paths preview 60 steps. Legacy, disabled and unavailable source states explain how to recover.

Import progress covers parsing and resolution. Cancel discards the active job. A malformed project or snapshot shows a recoverable failure. Fix the affected source or import a known good copy. Unsupported files can appear as metadata. Locations are text-labeled, keyboard-accessible controls. Source actions are unavailable when the snapshot omits source. Use Table View as a graph alternative.

## Storage, safety and cost

Babel syntax and the normalized adapter records feed local analysis. The analysis worker and its local fallback never run project code. Local files generate no network traffic. Only an explicit public GitHub import requests remote repository data. Explicit Save uses IndexedDB. Schema 1.1.0 reads validated 1.0.0 data without reconstructing missing evidence. Reanalyze original files for new fields. Keep the original ZIP and a 1.0.0 backup for rollback. Default JSON strips source and evidence snippets but retains names, paths and derived labels. Review exports before sharing.

The parser and index stay outside the view layer. Reference and flow collections each stop at 200,000 records. The integrated 800-file TypeScript chain had a 455.6 ms median worker total in Chromium. This is a regression workload, not an individual feature timing. See [benchmarks](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and tests

- `src/core/calls/paths.ts`
- `src/core/calls/dataFlow.ts`
- `src/core/parsers/javascript/observations.ts`
- `src/core/contracts/intelligence.ts`
- `src/core/contracts/validateIntelligence.ts`
- `src/core/analysis/analyzeProject.ts`
- `src/core/export/intelligenceReport.ts`
- `src/features/calls/CallsPanel.tsx`
- `src/features/calls/CallRow.tsx`
- `src/features/calls/CallTrace.tsx`
- `src/test/languages/calls.test.ts`
- `tests/browser/phase02.py`

The [change inventory](../release/CHANGES_02.md) lists all added and changed files, including shared contracts and configuration. None removed.

- `node_modules/.bin/vitest run src/test/languages` passed all 26 tests, including 6 for this feature.
- `npx --no-install tsc --noEmit` and `npm run build` passed. `npx --no-install vitest run` passed 95 tests.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase02.py` passed. See [full verification](../release/PHASE_02_REPORT.md).

## QA reproduction and observed results

Trace Page to twice through run, open the double call and check input to value and twice to output. Filter unresolved calls for the callback. Chromium verified the two-step trace, saved state, Markdown, source-free JSON and rejection of a corrupted call ID. See [QA methods](../testing/MANUAL_QA.md) for the distinction between browser automation and visual inspection.

## Acceptance

- [x] Confirmed, inferred, unresolved and unsupported sites are distinguished. Ambiguity has no invented target.
- [x] Direct positional, assignment and return cases pass. Spread, type-only and namespace calls do not create incorrect direct mappings in fixtures.
- [x] Recursion, inferred opt-in, disabled indexing, cancellation and source navigation pass.

## Non-goals, false positives and missed cases

A static match may never execute. Receivers, overridden methods and decorators can change the target. Callbacks, higher-order calls, ambiguous overloads, computed dispatch, reflection and complex argument expressions may have no known target or mapping. No value, execution order, propagation or taint guarantee.
