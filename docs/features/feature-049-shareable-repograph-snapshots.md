# 049 - Shareable `.repograph` snapshots

Macro-phase 6 | COMPLETE | Priority High | Verified 2026-12-13

Related features and dependencies include 003, 005, 006, 039 and 045. See [ADR 006](../architecture/ADR/006-phase-six.md).

## Problem and user story

The application opened versioned graph JSON. It did not have a dedicated .repograph container or a separate source declaration. As a teammate I want a validated local handoff with an explicit choice about sharing retained source text.

## Scope and expected result

Create a versioned local analysis-only format and optional full-source bundle. Validate schema, size, paths, and contents. Make source inclusion explicit. Treat imported snapshots as hostile input.

The scope is local static output. Source execution, remote rendering and automatic publication are excluded.

## Implementation and algorithm

Download .repograph creates a ZIP with a strict manifest and a graph. The default strips source and evidence snippets. Include source carries all retained text including empty files. Landing import, drop and comparison accept .repograph and JSON. No workspace is automatically saved.

Validate the directory, allowed names, offsets, lengths and expansion. Check each member CRC, decode strict UTF-8, reject duplicate keys and excessive nesting, validate both schemas and verify mode, source count, paths and available line counts. Reject hidden snippet fields in analysis mode. Never write archive members to disk during import.

## Interaction and accessibility

The consent control identifies the file count and sensitivity. Each request consumes its own consent. A fresh dialog defaults to analysis only. Import can be cancelled. Invalid input leaves the previous project data alone and presents a recoverable message. A source-free import disables unavailable source actions.

The dialog uses labeled controls, keyboard focus containment, status messages and Escape to return focus. File jobs can be cancelled. Immediate preview changes and native download actions have no pending worker to cancel.

## Contracts, persistence and privacy

Container version 1 uses manifest.json and graph.json. The bundled graph retains schema 1.2.0. Supported 1.0.0 and 1.1.0 graphs migrate in memory with version checks. The writer uses the existing JSZip dependency. The reader reuses bounded ZIP parsing, DecompressionStream and the comparison loader.

React controls use the existing application and browser file APIs. No new runtime dependency or network request is needed. Presentation choices and consent are transient. There is no IndexedDB schema change. Graph schema 1.2.0 remains supported. No imported code is executed. Treat downloaded metadata as private.

## Performance

Maximum 64 MiB for both the container and declared expanded content. The manifest is at most 4,096 bytes. Text entries are capped at 8 Mi UTF-16 units per retained file. Import and export jobs normally run in an inline worker. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/export/bundle/create.ts` (added)
- `src/core/export/bundle/manifest.ts` (added)
- `src/core/export/bundle/open.ts` (added)
- `src/core/export/exporters.ts` (changed)
- `src/core/export/snapshot.ts` (changed)
- `src/core/export/sourceValidation.ts` (added)
- `src/core/comparison/job.ts` (changed)
- `src/features/insights/ComparePanel.tsx` (changed)
- `src/features/project-import/ArchivePicker.tsx` (changed)
- `src/features/project-import/LandingScreen.tsx` (changed)
- `src/features/project-import/useProjectImport.ts` (changed)
- `src/features/export/Downloads.tsx` (added)
- `src/workers/file.worker.ts` (added)
- `src/workers/fileInBrowser.ts` (added)
- `src/workers/fileProtocol.ts` (added)
- `docs/contracts/bundle-1.schema.json` (added)
- `src/test/export/bundle.test.ts` (added)
- `tests/browser/phase06.py` (added)
- `tests/browser/export_consumers.py` (added)
- `tests/browser/export_benchmark.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_06.md) for supporting integration and documentation changes.

## Verification

Four bundle tests passed with comparison, migration, unknown versions, traversal, count mismatch, hidden text, checksum failure, excessive declared expansion, cancellation and invalid UTF-8. Chromium imported and compared the files. Python ZIP and JSON Schema readers verified both modes.

- `node_modules/.bin/vitest run src/test/export` passed all 19 Phase 6 tests in eight files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 180 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js MERMAID_JS=../qa6/node_modules/mermaid/dist/mermaid.min.js MARKED_JS=../qa6/node_modules/marked/lib/marked.umd.js python -B tests/browser/phase06.py` exited 0.

## Manual reproduction and acceptance

Download analysis and source bundles separately. Reject a malformed file, compare the analysis copy with the active project, then import both in turn. Source Preview should be disabled for analysis and show the original comment only for the explicit source copy.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Safe round-trip, migration, malformed snapshot, traversal, oversized archive, and source inclusion choice tests.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

Source mode means all available decoded project text. Binary, excluded and skipped files cannot be reconstructed. The archive offers no encryption, authentication or proof that the original analysis was honest. Treat all metadata as untrusted. Older builds require the separate JSON export.

Retry after reducing the selection or project size. Preserve the original ZIP. For rollback to Phase 5, export a private JSON snapshot first. The older version can read the graph JSON but cannot open the new container directly.
