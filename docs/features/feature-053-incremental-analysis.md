# 053 - Incremental analysis

Macro-phase 7 | COMPLETE | Priority High | Verified 2026-12-13

Related features and dependencies include 003, 005, 007, 008, 014 and 051. See [ADR 007](../architecture/ADR/007-phase-seven.md).

## Problem and user story

Every ZIP import started an independent analysis and created a new project identity. As a maintainer I want a changed revision to keep the same project identity and yield the same analysis as a fresh import.

## Behavior and scope

Validate and extract the entire revision. Check cached generation, analysis options, configuration and parser output checksums. Require an exact path, language, adapter, fingerprint and source match. Clone reusable results. Reparse changed, renamed and previously fatal inputs. Drop removed entries. Rebuild all resolution, references, flows, cycles, metrics and findings. Commit after graph validation and carry forward the project ID, name and rules.

## Interface and accessibility

Update ZIP is available outside demos. A labeled file picker, live progress, cancellation and a final reuse summary explain the outcome. A missing cache, unsupported worker or invalid generation falls back to full analysis. Invalid or cancelled revisions leave the old graph open. Save the update separately.

## Contracts, persistence and privacy

An inline worker retains one in-memory generation with a 16,777,216-code-unit budget. No parser cache is serialized, imported or sent remotely. Protocol version 1 has optional incremental and reuse fields. Cold loads and cache invalidation require no storage migration. Failed or cancelled browser jobs release their worker. This operation sends no project data over the network. No new package dependencies.

## Performance

On the synthetic 800-file chain, changing one file reused 799 results. Median internal analysis took 404.3 ms for the update and 571.6 ms for a fresh import. Full resolution costs remain. See [measurements and environment](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation

- `src/core/analysis/incremental/parserSession.ts` (added)
- `src/core/analysis/incremental/update.ts` (added)
- `src/core/analysis/analysisInput.ts` (changed)
- `src/core/analysis/analyzeProject.ts` (changed)
- `src/core/analysis/parseInventory.ts` (changed)
- `src/workers/analysis.worker.ts` (changed)
- `src/workers/analysisProtocol.ts` (changed)
- `src/workers/analyzeInBrowser.ts` (changed)
- `src/features/project-import/UpdateZip.tsx` (added)
- `src/app/App.tsx` (changed)

No files removed. See the [full change inventory](../release/CHANGES_07.md).

## Verification

Tests added in `src/test/workspaces/incremental.test.ts` and `tests/browser/incremental_checks.py` and `tests/browser/incremental_benchmark.py`. The integrated browser entry point is `tests/browser/phase07.py`.

| Command | Result |
|---|---|
| `npx --no-install tsc --noEmit` | Passed |
| `npx --no-install vitest run` | 202 tests passed |
| `npm run build` | Passed |
| `python -B tests/browser/phase07.py` | Passed under Chromium with six axe checks |
| `python -B tests/browser/incremental_benchmark.py` | Nine matched pairs |

## QA walkthrough and observed outcomes

Use Update ZIP to introduce a new link and cycle while keeping one file unchanged. Inspect counts and the exported graph. Test an invalid ZIP, cancel another update, reload the saved project and verify full analysis on the next update.

Added, removed, renamed and changed files, configuration changes, multiple languages, syntax failure, changed dependencies, corrupted cache and cancellation passed. All nine benchmark graph comparisons matched after removing only identity and timing data. The browser steps ran under automation. See the [manual checklist](../testing/MANUAL_QA.md).

## Acceptance

- [x] Changed parser inputs invalidate reuse and all dependent relationships are rebuilt.
- [x] Cold, damaged, cancelled and warm paths passed parity and recovery tests.

## Limitations and recovery

Requires a complete local ZIP. Reopening the project starts cold. Existing static-analysis limitations apply. A matching parser result cannot reveal dynamic imports missing from a full analysis. Hash equality alone never authorizes reuse. See [compatibility and rollback](../architecture/ADR/007-phase-seven.md) and the [verification report](../release/PHASE_07_REPORT.md).
