# 004 - Diagnostics and error recovery

| Macro-phase | Status | Priority | Dependencies | Completed |
|---|---|---|---|---|
| 1 | COMPLETE | Required for Phase 1 | 002, 003 | 2026-12-12 |

## Problem and user story

Failed storage operations could appear empty or successful. Long imports shared UI execution and had weak failure isolation. As a user, I need to see which files were analyzed, stop a long import and retry without losing other work.

## Required behavior and implementation

Introduced typed operation stages, recovery text and structured diagnostics. A failed file retains its own status. Import jobs reject stale updates, signal cancellation and terminate workers. Reads isolate damaged records. Save, delete and clear await transaction completion.

## User experience and failure states

A live region reports actual progress. Cancellation clears the active job. Fatal input errors offer retry. Partial graphs retain Health diagnostics. Storage alerts and failed exports remain visible. Disabled public import explains local-only mode.

## Data, boundaries and compatibility

Worker protocol version 1 validates progress, error stage and completion. AbortSignal propagates cancellation. The worker wrapper can rerun locally on transport failure. IndexedDB schema and IDs are unchanged. No damaged row is deleted during reads.

## Dependencies, privacy, accessibility and performance

Worker, AbortController, streams, IndexedDB, localStorage and browser downloads. Local-only blocks public import. Fallback reports reduced responsiveness. Text alerts, keyboard cancellation and focus restoration support recovery. See the [resource and network inventory](../architecture/SECURITY_AND_PRIVACY.md) and [measured workloads](../testing/PERFORMANCE_BENCHMARKS.md). Core processing remains in the browser. The release adds no product dependencies.

## Added or changed files

- `src/core/diagnostics/operationError.ts`
- `src/workers/analysisProtocol.ts`
- `src/workers/analysis.worker.ts`
- `src/workers/analyzeInBrowser.ts`
- `src/core/persistence/indexedDbStore.ts`
- `src/features/project-import/useProjectImport.ts`
- `src/features/health/AnalysisDiagnostics.tsx`
- `src/features/export/ExportModal.tsx`

No supplied file was removed. The [change inventory](../release/CHANGES.md) distinguishes additions from edits.

## Tests and observed results

src/test/recovery.test.ts, src/test/analysisFoundation.test.ts and tests/browser/phase01.py. Cancelled before and during analysis. Tested bad worker messages, mixed syntax, malformed preferences, public HTTP failure and retry. Browser tests simulated missing workers, blocked storage, a corrupt row and an aborted write. The aborted transaction produced no success toast.

The following checks exited 0 in the working tree.

```sh
npx --no-install tsc --noEmit
npx --no-install vitest run
node tests/architecture.mjs
python tests/verify_release.py
npm run build
CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python tests/browser/phase01.py
```

The full suite passed 69 tests in seven files. The architecture check covered 91 production modules. The registry check covered 70 feature IDs. The build produced one HTML file. Chromium passed the interaction scenarios and both targeted accessibility scans. See [phase verification](../release/PHASE_01_REPORT.md) for command scope and earlier failures.

## Reproduction and QA

Cancel the 1,200-file job, retry with a bad JS module, inspect Health and save a valid project. Four nodes survived. A damaged row did not hide the valid workspace. Clearing needed confirmation. The [QA record](../testing/MANUAL_QA.md) distinguishes visual inspection from automated interactions.

## Acceptance

- [x] Versioned worker replies and recoverable stage errors
- [x] Cancellation, partial analysis and retry
- [x] Storage failure never reported as a successful save in tested paths

## Limits, non-goals and recovery

Fallback cannot interrupt synchronous operations instantly. Browser quota, download permission and network behavior vary. A completed download request cannot prove a user retained the file. The scope ends at the Phase 1 acceptance conditions. For rollback, export needed workspaces first and retain original repository archives. Restore the prior source and lockfile as a unit. No destructive database migration is required. See [decision 001](../architecture/ADR/001-phase-one.md) and the [feature registry](PHASE_STATUS.md).
