# 045 - JSON/CSV graph export

Macro-phase 6 | COMPLETE | Priority High | Verified 2026-12-13

Related features and dependencies include 003, 005, 006, 010 and 039. See [ADR 006](../architecture/ADR/006-phase-six.md).

## Problem and user story

The graph reader validated versioned data but lacked a portable schema file. CSV protected common formula prefixes and the dialog retained an earlier source choice. As a maintainer I need machine-readable graph exports with explicit source handling and a spreadsheet-friendly filtered edge list.

## Scope and expected result

Define versioned JSON schemas and safe CSV escaping. Make source inclusion explicit and off by default where appropriate. Support validation and round-trip behavior.

The scope is local static output. Source execution, remote rendering and automatic publication are excluded.

## Implementation and algorithm

Download JSON preserves the full validated graph schema. Source and evidence snippets default to excluded. A one-use opt-in clears after a snapshot request or closing Export. CSV retains its original ten columns. The schema generator checks the TypeScript structure for drift.

Read strict UTF-8. Bound JSON bytes and nesting, reject escaped duplicate keys and validate all graph records and relationships. Validate retained source keys, content and line counts. In CSV prepend an apostrophe before formula-like or control-prefixed fields, double quotes inside quoted cells, and separate records with CRLF.

## Interaction and accessibility

The controls state scope and privacy. With no retained text, the source checkbox is disabled and explained. Progress, cancel and errors are visible. Retry by reducing input, clearing the source choice or filtering CSV. Empty CSV keeps its header.

The dialog uses labeled controls, keyboard focus containment, status messages and Escape to return focus. File jobs can be cancelled. Immediate preview changes and native download actions have no pending worker to cancel.

## Contracts, persistence and privacy

The structural graph contract is docs/contracts/graph-1.2.0.schema.json. Runtime validation adds numeric, reference, topology and path checks. Legacy 1.0.0 and 1.1.0 graphs migrate in memory. CSV is a one-way edge inventory. Version 1 of the worker protocol validates tasks and typed responses.

React controls use the existing application and browser file APIs. No new runtime dependency or network request is needed. Presentation choices and consent are transient. There is no IndexedDB schema change. Graph schema 1.2.0 remains supported. No imported code is executed. Treat downloaded metadata as private.

## Performance

32 MiB CSV and 64 MiB graph JSON ceilings. JSON nesting is limited to 64 levels. A local inline worker handles file creation, with an announced main-thread fallback. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/export/csv.ts` (changed)
- `src/core/export/snapshot.ts` (changed)
- `src/core/export/json.ts` (added)
- `src/core/export/limits.ts` (added)
- `src/core/export/sourceValidation.ts` (added)
- `src/core/contracts/validateGraph.ts` (changed)
- `src/workers/file.worker.ts` (added)
- `src/workers/fileInBrowser.ts` (added)
- `src/workers/fileProtocol.ts` (added)
- `src/features/export/Downloads.tsx` (added)
- `src/features/export/useExport.ts` (added)
- `src/features/export/ExportModal.tsx` (changed)
- `docs/contracts/graph-1.2.0.schema.json` (added)
- `src/test/export/interchange.test.ts` (added)
- `src/test/export/protocol.test.ts` (added)
- `tests/browser/phase06.py` (added)
- `tests/browser/export_consumers.py` (added)
- `tests/browser/export_benchmark.py` (added)
- `tests/graph_schema.mjs` (added)

No files removed. See the [complete inventory](../release/CHANGES_06.md) for supporting integration and documentation changes.

## Verification

Three interchange cases, a protocol case and existing snapshot fixtures passed. Chromium downloads passed Draft 2020-12 validation and Python CSV parsing. The tests include commas, quotes, newlines, hidden control prefixes, malformed messages and incompatible records.

- `node_modules/.bin/vitest run src/test/export` passed all 19 Phase 6 tests in eight files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 180 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js MERMAID_JS=../qa6/node_modules/mermaid/dist/mermaid.min.js MARKED_JS=../qa6/node_modules/marked/lib/marked.umd.js python -B tests/browser/phase06.py` exited 0.

## Manual reproduction and acceptance

Download JSON and check that sourceContents is empty, then request a source-bearing snapshot and confirm the next download defaults to analysis only. Read the CSV with a standard parser and check the leading apostrophe on the formula-like path.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Round-trip, malformed-input, compatibility, CSV injection, and escaping tests.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

Analysis still contains names, import metadata, diagnostics and rules. Source-free exports are not anonymous. CSV consumers differ in how they display the protective apostrophe. Treat repository metadata as untrusted.

Retry after reducing the selection or project size. Preserve the original ZIP. For rollback to Phase 5, export a private JSON snapshot first. The older version can read the graph JSON but cannot open the new container directly.

## Phase 10 verification

JSON import now rejects aggregate values that contradict statement evidence. See [Feature 070](feature-070-integrated-acceptance-and-release-hardening.md).
