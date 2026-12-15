# Feature 023 - Dependency risk map

Macro-phase 3 · COMPLETE · Required · Completed 2026-12-12

Dependencies and related work include 014, 018, 019, 020, 021, 022. See [ADR 003](../architecture/ADR/003-phase-three.md), [formulas and provenance](../architecture/METRICS.md) and [policy semantics](../architecture/RULES.md).

## Problem and user story

Cycle coloring alone could not explain the combination of review signals on a file.

As a maintainer I want to prioritize files and inspect why each is highlighted.

## Implementation and contract

Build five independent signals from cycle membership, non-package unresolved statements, high directed degree, measured syntax and outgoing violations. Use a hub cutoff of at least 3 and at least 75 percent of peak degree rounded up. Syntax starts at 10 decisions or 4 nesting levels. Sort by signal count then path.

The canonical ProjectGraph is separate from filtered views. Core modules use file, symbol and relationship IDs. Views receive typed callbacks for selection and inspection. The full graph and applied settings drive JSON and Markdown.

## Interaction and recovery

Open Risk map after applying the combined policy. Chromium showed all five signals on the UI file, navigated to Metrics and retained the same result in a source-free mobile snapshot.

Import exposes progress and cancellation. Architecture health displays a loading message, an empty state, calculated results or a recoverable error with retry. No active rule is reported as no checks. Invalid policy drafts disable application. Source-free snapshots limit location navigation. Use the labeled buttons, keyboard focus, Escape and visible text in addition to colors. Retry a valid input after rejection.

## Compatibility, safety and performance

The browser worker analyzes local project text. The architecture views and policy checks use local memory. No new package or network service is required. A local ZIP or rule file generates no external requests. Explicit Save uses IndexedDB. Browser downloads use Blob URLs. Default JSON omits source and relationship snippets but retains names, rules, paths and derived measurements. Review exports before sharing.

Graph schema 1.2.0 validates applied rules and metrics. Opening a 1.0.0 or 1.1.0 record rebuilds topology with automatic roots without overwriting storage. Reimport original files to fill missing parser data. Keep an earlier export for rollback. To undo policy changes, import the backup, preview and apply before saving.

Median graph metric time was 4.1 ms on the 800-file chain. The dashboard took 90.0 ms to open, including automation. These are integrated measurements. See [benchmarks](../testing/PERFORMANCE_BENCHMARKS.md).

## Files and tests

- `src/core/architecture/risk.ts`
- `src/features/architecture/RiskMap.tsx`
- `src/features/architecture/MetricDetail.tsx`
- `src/core/export/architectureReport.ts`
- `src/test/architecture/dashboard.test.ts`
- `src/test/architecture/report.test.ts`
- `tests/browser/phase03.py`

The [file inventory](../release/CHANGES_03.md) identifies every addition and edit. No files were removed.

## Verification and acceptance

- [x] Fixtures exercised exact complexity cutoffs, low degree, a five-signal intersection, absent signals, order reversal and immutability. Each mark has a text explanation and links to supporting detail.
- [x] Project-level results are traceable through the architecture views and the original analysis records.
- [x] Browser workflow, compatibility and full regression checks passed.

`node_modules/.bin/vitest run src/test/architecture` passed 24 tests. `npx --no-install vitest run` passed 119 tests. `npx --no-install tsc --noEmit`, `node tests/architecture.mjs` and `npm run build` exited 0. `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js QA_DIR=/tmp python -B tests/browser/phase03.py` passed. See the [QA record](../testing/MANUAL_QA.md) and [verification table](../release/PHASE_03_REPORT.md).

## Limits and interpretation

Fixed thresholds can overemphasize infrastructure or miss a sensitive low-degree file. Missing coverage can suppress signals. Counts are for review priority only and make no security judgment.
