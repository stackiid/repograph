# Feature 009 - Python support

Macro-phase 2 · COMPLETE · Required for this phase · Completed 2026-12-12

Related features and dependencies are 003, 004, 006, 008. See [ADR 002](../architecture/ADR/002-phase-two.md) and the [tested capability matrix](../architecture/LANGUAGE_CAPABILITIES.md).

## Problem and user story

The Python line scanner could miss grouped imports and interpret source-like strings as code. It lacked grammar error locations.

As a Python maintainer I want to follow a package alias to its source and see which modules need correction.

## Scope, algorithm and result

Replaced line matching with the Lezer Python grammar. The tree visitor captures classes, nested functions, methods, decorated and async definitions, assignments and selected reads and calls. Split grouped imports by binding. Resolve dot depth inside the project and test absolute and src roots, submodules and package initializers. Keep ambiguous, missing, computed and external targets explicit.

pythonAdapter returns ParsedFileResult. The Python resolver maps each request to a ResolutionOutcome. File nodes keep symbols and diagnostics. Resolved imports carry locations and inferred confidence.

## Interaction and recovery

Use Health for a parser diagnostic, Table View for file status and Symbols for a method or alias. Syntax errors exclude that file's outgoing relationships. A wildcard can still identify a module without identifying its names.

Import progress covers parsing and resolution. Cancel discards the active job. A malformed project or snapshot shows a recoverable failure. Fix the affected source or import a known good copy. Unsupported files can appear as metadata. Locations are text-labeled, keyboard-accessible controls. Source actions are unavailable when the snapshot omits source. Use Table View as a graph alternative.

## Storage, safety and cost

Pinned Lezer grammars use the shared local tree visitor. The analysis worker and its local fallback never run project code. Local files generate no network traffic. Only an explicit public GitHub import requests remote repository data. Explicit Save uses IndexedDB. Schema 1.1.0 reads validated 1.0.0 data without reconstructing missing evidence. Reanalyze original files for new fields. Keep the original ZIP and a 1.0.0 backup for rollback. Default JSON strips source and evidence snippets but retains names, paths and derived labels. Review exports before sharing.

The shared tree layer scans syntax before extraction, uses binary search for line offsets and bounds parser diagnostics. The integrated 800-file TypeScript chain had a 455.6 ms median worker total in Chromium. This is a regression workload, not an individual feature timing. See [benchmarks](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and tests

- `src/core/parsers/pythonAdapter.ts`
- `src/core/parsers/python/imports.ts`
- `src/core/parsers/tree/source.ts`
- `src/core/resolution/python.ts`
- `src/core/resolution/dependencyResolver.ts`
- `src/core/analysis/linkRelationships.ts`
- `src/core/graph/metricsEngine.ts`
- `src/features/graph-explorer/GraphTable.tsx`
- `src/test/languages/python.test.ts`
- `tests/browser/phase02.py`

The [change inventory](../release/CHANGES_02.md) lists all added and changed files, including shared contracts and configuration. None removed.

- `node_modules/.bin/vitest run src/test/languages` passed all 26 tests, including 5 for this feature.
- `npx --no-install tsc --noEmit` and `npm run build` passed. `npx --no-install vitest run` passed 95 tests.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase02.py` passed. See [full verification](../release/PHASE_02_REPORT.md).

## QA reproduction and observed results

Import the mixed fixture. Check the valid package beside broken.py and confirm the exported summary records one parse error. The browser reproduced this. Unit fixtures verified the relative edge and decorated re-export. See [QA methods](../testing/MANUAL_QA.md) for the distinction between browser automation and visual inspection.

## Acceptance

- [x] Absolute and relative packages, multiline aliases, re-exports and cycles resolve in fixtures.
- [x] Comments and docstrings supply no fake bindings. Computed imports and missing modules stay explicit.
- [x] Grammar errors remain local and shadowing does not create a direct callback target.

## Non-goals, false positives and missed cases

Runtime search paths or shadowed import_module calls can yield a false match. Namespace package merging, aliased import helpers, reflection, computed names and decorators can hide targets. The adapter does not run Python.
