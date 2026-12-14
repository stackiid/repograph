# Feature 010 - Additional language adapters

Macro-phase 2 · COMPLETE · Required for this phase · Completed 2026-12-12

Related features and dependencies are 003, 004, 008, 009. See [ADR 002](../architecture/ADR/002-phase-two.md) and the [tested capability matrix](../architecture/LANGUAGE_CAPABILITIES.md).

## Problem and user story

Java and Go source had no dedicated grammar or package resolver. Users could mistake a file listing for language analysis.

As a reviewer I want package dependencies and definitions from Java and Go without silently picking a file when several could match.

## Scope, algorithm and result

Added Java first to cover explicit and static imports against package and type declarations, classes, records, interfaces, enums, constructors and methods. Added Go next to cover grouped imports, declared package names and aliases under go.mod, receiver methods, functions and types. A Go target needs a unique non-test file. Both adapters share syntax positions and diagnostics.

adapterRegistry exposes independent ParserAdapter capabilities. The resolvers use parsed package metadata and file indexes to return evidence or a reason. The format guide reads these declarations.

## Interaction and recovery

Review the supported formats, select a Java or Go file, inspect symbols and check Health for unsupported and missing imports. Ambiguous packages retain an explanation without a chosen edge.

Import progress covers parsing and resolution. Cancel discards the active job. A malformed project or snapshot shows a recoverable failure. Fix the affected source or import a known good copy. Unsupported files can appear as metadata. Locations are text-labeled, keyboard-accessible controls. Source actions are unavailable when the snapshot omits source. Use Table View as a graph alternative.

## Storage, safety and cost

Pinned Lezer grammars use the shared local tree visitor. The analysis worker and its local fallback never run project code. Local files generate no network traffic. Only an explicit public GitHub import requests remote repository data. Explicit Save uses IndexedDB. Schema 1.1.0 reads validated 1.0.0 data without reconstructing missing evidence. Reanalyze original files for new fields. Keep the original ZIP and a 1.0.0 backup for rollback. Default JSON strips source and evidence snippets but retains names, paths and derived labels. Review exports before sharing.

The shared tree layer scans syntax before extraction, uses binary search for line offsets and bounds parser diagnostics. The integrated 800-file TypeScript chain had a 455.6 ms median worker total in Chromium. This is a regression workload, not an individual feature timing. See [benchmarks](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and tests

- `src/core/parsers/javaAdapter.ts`
- `src/core/parsers/goAdapter.ts`
- `src/core/resolution/java.ts`
- `src/core/resolution/go.ts`
- `src/core/parsers/adapterRegistry.ts`
- `src/core/archive/pathUtils.ts`
- `src/core/contracts/classification.ts`
- `src/core/analysis/linkRelationships.ts`
- `src/test/languages/java.test.ts`
- `src/test/languages/go.test.ts`
- `tests/browser/phase02.py`

The [change inventory](../release/CHANGES_02.md) lists all added and changed files, including shared contracts and configuration. None removed.

- `node_modules/.bin/vitest run src/test/languages` passed all 26 tests, including 6 for this feature.
- `npx --no-install tsc --noEmit` and `npm run build` passed. `npx --no-install vitest run` passed 95 tests.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase02.py` passed. See [full verification](../release/PHASE_02_REPORT.md).

## QA reproduction and observed results

Load the mixed project and inspect Job.java and main.go. The production browser loaded it with only the intentionally broken Python file flagged. Resolver tests separately checked exact local endpoints and refusal of ambiguous candidates. See [QA methods](../testing/MANUAL_QA.md) for the distinction between browser automation and visual inspection.

## Acceptance

- [x] Java and Go have separate declarations, fixtures, resolvers and error behavior.
- [x] Positive fixtures include an atypical Java directory and Go package name. Missing, wildcard, dot, duplicate and malformed cases are distinguished.
- [x] Both increments have a documented parser, license, bundle cost and supported subset.

## Non-goals, false positives and missed cases

The repository can contain inactive source sets or ignored build tags, causing false package matches. Classpaths, annotation processors, Go replacements, multi-file targets, vendor rules, dot or wildcard expansion and runtime dispatch can hide bindings. Other candidate languages remain outside this increment.
