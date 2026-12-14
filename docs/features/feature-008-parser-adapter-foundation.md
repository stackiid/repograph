# 008 - Parser adapter foundation

| Macro-phase | Status | Priority | Dependencies | Completed |
|---|---|---|---|---|
| 1 | COMPLETE | Required for Phase 1 | 003, 004, 006, 007 | 2026-12-12 |

## Problem and user story

The original adapter interface lacked a central runtime registry and the analysis stage selected parsers directly. As a reader, I need to tell which files were parsed, which were scanned heuristically and which only contributed metadata.

## Required behavior and implementation

Registered the Babel and existing Python adapters under a shared contract. Language classification selects one adapter. Normalized imports, usages, declarations, positions and diagnostics enter the same pipeline. Parser exceptions are isolated from unrelated files.

## User experience and failure states

The file inspector exposes Analysis scope and limitations. A fatal parse has a dedicated status and Health entry. Other formats show metadata-only and skipped-limit separately. Computed imports can remain unsupported. Cancellation is propagated.

## Data, boundaries and compatibility

ParserAdapter declares language IDs, capabilities, limitations and parseFile. parseWithRecovery returns ParsedFileResult with diagnostics. The registry has no React dependency. Optional v1 columns keep original declarations readable.

## Dependencies, privacy, accessibility and performance

Babel and the existing line scanner operate on local strings. No code is executed. Expandable scope details provide text descriptions. Worker execution isolates synchronous parsing where available. See the [resource and network inventory](../architecture/SECURITY_AND_PRIVACY.md) and [measured workloads](../testing/PERFORMANCE_BENCHMARKS.md). Core processing remains in the browser. The release adds no product dependencies.

## Added or changed files

- `src/core/parsers/adapterContract.ts`
- `src/core/parsers/adapterRegistry.ts`
- `src/core/parsers/babelJsTsAdapter.ts`
- `src/core/parsers/pythonAdapter.ts`
- `src/core/analysis/parseInventory.ts`
- `src/features/inspector/ParserCoverage.tsx`

No supplied file was removed. The [change inventory](../release/CHANGES.md) distinguishes additions from edits.

## Tests and observed results

src/test/analysisFoundation.test.ts, src/test/coreEngine.test.ts and src/test/recovery.test.ts. Confirmed unique advertised language ownership, known capabilities, unregistered metadata behavior, mixed good and bad syntax, legacy JS and Python cases, unsupported expressions and both isolated demos.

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

Retry with the mixed fixture and open Health. A syntax error was reported alongside the three other retained files. The original repository imported without a fatal parser diagnostic. The [QA record](../testing/MANUAL_QA.md) distinguishes visual inspection from automated interactions.

## Acceptance

- [x] Typed adapter contract and registry
- [x] Normalized evidence, diagnostics and capability display
- [x] UI-independent regression fixtures for JS, TS and Python

## Limits, non-goals and recovery

The Python adapter is line-based and cannot validate arbitrary syntax. Strings and name shadowing can cause false positives and runtime loading can hide imports. The next phase owns broader language work. The scope ends at the Phase 1 acceptance conditions. For rollback, export needed workspaces first and retain original repository archives. Restore the prior source and lockfile as a unit. No destructive database migration is required. See [decision 001](../architecture/ADR/001-phase-one.md) and the [feature registry](PHASE_STATUS.md).
