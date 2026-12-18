# 059 - Performance diagnostics and benchmarks

Macro-phase 8. Status COMPLETE. Required for this release. Completed 2026-12-13. Related features and dependencies include 007, 025, 035, 043 to 049, 052.

## Problem and user story

Existing analysis totals could not explain slow interactions or isolate graph assembly.

I can inspect import, rendering and interaction costs locally and reproduce regressions on known projects.

## Before this change

The graph carried extraction, parsing, resolution, metrics and total analysis time. Session operations were absent.

## Scope and implemented behavior

Diagnostics now shows twelve timing fields including graph assembly, layout, rendering, filters, source search, save and generated file export. A browser benchmark enforces median budgets.

Use a monotonic clock and optional worker sample. Key recent measurements by the graph timing object. Report finite, bounded, nonnegative values rounded to tenths. Rendering waits for two frame callbacks.

## Interaction and recovery states

Missing samples read Not measured. Run an operation and reopen the panel to refresh. No project means no workspace timing panel. Failed or cancelled work does not supply a success indication.

## Contracts and persistence

The worker may return constructionMs alongside its result. Stage names and report fields are allowlisted. See [stage definitions](../architecture/PERFORMANCE.md).

Only the original five graph fields persist. Weakly keyed session values can disappear on reload. No migration.

## Runtime boundaries

performance.now, requestAnimationFrame, WeakMap and the existing storage and download APIs.

No telemetry. The benchmark asserts each fresh page requests only its local document.

Timing samples contain numbers only. Benchmarks use generated TypeScript projects.

## Accessibility and cost

The dialog has a labelled definition list with text values, unavailable states and a disclosure explaining overlap.

Median open times for 20, 200 and 800 files were 349.5, 501.6 and 1058.5 ms. All budgets passed. See [measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation files

- `src/core/performance/session.ts` (Added)
- `src/features/performance/TimingPanel.tsx` (Added)
- `src/features/performance/PerformanceDialog.tsx` (Added)
- `src/features/performance/useLayoutSample.ts` (Added)
- `src/features/performance/performance.css` (Added)
- `src/core/analysis/analyzeProject.ts` (Changed)
- `src/core/analysis/linkRelationships.ts` (Changed)
- `src/workers/analysis.worker.ts` (Changed)
- `src/workers/analysisProtocol.ts` (Changed)
- `src/workers/analyzeInBrowser.ts` (Changed)
- `src/core/persistence/indexedDbStore.ts` (Changed)
- `src/features/graph-explorer/GraphCanvas.tsx` (Changed)
- `src/features/navigation/useExplorer.ts` (Changed)
- `src/features/search/searchSource.ts` (Changed)
- `src/features/export/useExport.ts` (Changed)
- `src/features/export/ExportModal.tsx` (Changed)
- `src/features/export/png/PngPreview.tsx` (Changed)

No source files were removed. See [the full inventory](../release/CHANGES_08.md) for shared changes.

## Tests and outcomes

- `src/test/trust/performance.test.ts` (Added)
- `tests/browser/phase08_benchmark.py` (Added)
- `tests/browser/phase08.py` (Added)

`CHROMIUM_BIN=/tmp/chromium python -B tests/browser/phase08_benchmark.py` exited 0. Nine runs across three sizes. All median budgets and graph counts passed. `npx --no-install vitest run` exited 0 with 214 tests across 55 files. The [release report](../release/PHASE_08_REPORT.md) records setup, other commands and outcomes.

## QA steps and observations

Open the graph, inspect the initial panel, filter for f0.ts, search Code, Save and download JSON. All twelve samples were present after reopening. Exported file and edge counts matched each fixture.

## Acceptance criteria

- [x] Extraction through metrics, construction, layout, rendering and interaction measurements
- [x] Three independent samples for each of three fixture sizes with defined budgets
- [x] Environment, raw measurements, timing boundaries and limitations recorded

## Limits, interpretation and recovery

Construction overlaps resolution. Render is a frame proxy. Export stops at download request. Direct SVG, clipboard and print actions are outside the sample. Scheduling noise, stored analysis times, small fixtures and grouping can mislead comparisons. A slow sample alone does not establish a regression.

Repeat the benchmark in the same environment. Start a fresh analysis for current timings. No history needs clearing.

See [ADR 008](../architecture/ADR/008-phase-eight.md), [test instructions](../testing/TEST_STRATEGY.md) and the [feature index](FEATURE_INDEX.md).
