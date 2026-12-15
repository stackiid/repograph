# Feature 022 - Architecture health dashboard

Macro-phase 3 · COMPLETE · Required · Completed 2026-12-12

Dependencies and related work include 014 through 021. See [ADR 003](../architecture/ADR/003-phase-three.md), [formulas and provenance](../architecture/METRICS.md) and [policy semantics](../architecture/RULES.md).

## Problem and user story

The sidebar showed partial counts without a full-project analysis view, complexity coverage or policy state.

As a reviewer I want to see coverage, dependencies and findings without losing results to graph filters.

## Implementation and contract

Derive language frequencies, graph counts, external and non-package statements, cycle groups, entry reachability, syntax totals, policy coverage, candidate records and ranked file IDs from the validated full graph. Do not compute a composite health grade.

The canonical ProjectGraph is separate from filtered views. Core modules use file, symbol and relationship IDs. Views receive typed callbacks for selection and inspection. The full graph and applied settings drive JSON and Markdown.

## Interaction and recovery

Open Architecture with Enter. The browser showed real language totals, maximum nesting four, empty-project recovery and an error for an invalid policy. Benchmark runs checked the full count after filtering the graph to one node.

Import exposes progress and cancellation. Architecture health displays a loading message, an empty state, calculated results or a recoverable error with retry. No active rule is reported as no checks. Invalid policy drafts disable application. Source-free snapshots limit location navigation. Use the labeled buttons, keyboard focus, Escape and visible text in addition to colors. Retry a valid input after rejection.

## Compatibility, safety and performance

The browser worker analyzes local project text. The architecture views and policy checks use local memory. No new package or network service is required. A local ZIP or rule file generates no external requests. Explicit Save uses IndexedDB. Browser downloads use Blob URLs. Default JSON omits source and relationship snippets but retains names, rules, paths and derived measurements. Review exports before sharing.

Graph schema 1.2.0 validates applied rules and metrics. Opening a 1.0.0 or 1.1.0 record rebuilds topology with automatic roots without overwriting storage. Reimport original files to fill missing parser data. Keep an earlier export for rollback. To undo policy changes, import the backup, preview and apply before saving.

Median graph metric time was 4.1 ms on the 800-file chain. The dashboard took 90.0 ms to open, including automation. These are integrated measurements. See [benchmarks](../testing/PERFORMANCE_BENCHMARKS.md).

## Files and tests

- `src/core/architecture/dashboard.ts`
- `src/features/architecture/ArchitectureDialog.tsx`
- `src/features/architecture/Overview.tsx`
- `src/features/architecture/Metrics.tsx`
- `src/features/architecture/architecture.css`
- `src/app/WorkspaceToolbar.tsx`
- `src/app/App.tsx`
- `src/test/architecture/dashboard.test.ts`
- `src/test/architecture/rules.test.ts`
- `tests/browser/phase03.py`

The [file inventory](../release/CHANGES_03.md) identifies every addition and edit. No files were removed.

## Verification and acceptance

- [x] Dashboard fixtures verified statement categorization, missing measurements, aggregate provenance, empty input and immutable ordering. Browser keyboard and axe checks passed.
- [x] Project-level results are traceable through the architecture views and the original analysis records.
- [x] Browser workflow, compatibility and full regression checks passed.

`node_modules/.bin/vitest run src/test/architecture` passed 24 tests. `npx --no-install vitest run` passed 119 tests. `npx --no-install tsc --noEmit`, `node tests/architecture.mjs` and `npm run build` exited 0. `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js QA_DIR=/tmp python -B tests/browser/phase03.py` passed. See the [QA record](../testing/MANUAL_QA.md) and [verification table](../release/PHASE_03_REPORT.md).

## Limits and interpretation

Partial parsing, metadata and selected roots affect totals. A count of zero can reflect limited policy coverage. The dashboard states whether any rule was evaluated.
