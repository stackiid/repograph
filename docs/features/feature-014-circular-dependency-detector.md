# Feature 014 - Circular dependency detector

Macro-phase 3 · COMPLETE · Required · Completed 2026-12-12

Dependencies and related work include 003, 006, 007. See [ADR 003](../architecture/ADR/003-phase-three.md), [formulas and provenance](../architecture/METRICS.md) and [policy semantics](../architecture/RULES.md).

## Problem and user story

Recursive SCC discovery could exhaust the JS stack and the first path did not expose every participating edge.

As a reviewer I want to prove a cycle through a chosen dependency.

## Implementation and contract

Ordered iterative Kosaraju passes collect every cyclic component, including a singleton with a self-loop. A breadth-first search gives a closed path from the first member or through a chosen first edge. CycleGroup keeps ordered node, path and edge IDs.

The canonical ProjectGraph is separate from filtered views. Core modules use file, symbol and relationship IDs. Views receive typed callbacks for selection and inspection. The full graph and applied settings drive JSON and Markdown.

## Interaction and recovery

Open Cycles, select the group, then Trace loop on an internal edge. The browser confirmed the reversed starting point and file navigation. Markdown includes every member and a closed path.

Import exposes progress and cancellation. Architecture health displays a loading message, an empty state, calculated results or a recoverable error with retry. No active rule is reported as no checks. Invalid policy drafts disable application. Source-free snapshots limit location navigation. Use the labeled buttons, keyboard focus, Escape and visible text in addition to colors. Retry a valid input after rejection.

## Compatibility, safety and performance

The browser worker analyzes local project text. The architecture views and policy checks use local memory. No new package or network service is required. A local ZIP or rule file generates no external requests. Explicit Save uses IndexedDB. Browser downloads use Blob URLs. Default JSON omits source and relationship snippets but retains names, rules, paths and derived measurements. Review exports before sharing.

Graph schema 1.2.0 validates applied rules and metrics. Opening a 1.0.0 or 1.1.0 record rebuilds topology with automatic roots without overwriting storage. Reimport original files to fill missing parser data. Keep an earlier export for rollback. To undo policy changes, import the backup, preview and apply before saving.

Median graph metric time was 4.1 ms on the 800-file chain. The dashboard took 90.0 ms to open, including automation. These are integrated measurements. See [benchmarks](../testing/PERFORMANCE_BENCHMARKS.md).

## Files and tests

- `src/core/graph/cycleDetector.ts`
- `src/core/graph/cycleWitness.ts`
- `src/features/architecture/Cycles.tsx`
- `src/core/export/markdown.ts`
- `src/test/architecture/cycles.test.ts`
- `src/test/architecture/report.test.ts`
- `tests/browser/phase03.py`

The [file inventory](../release/CHANGES_03.md) identifies every addition and edit. No files were removed.

## Verification and acceptance

- [x] The 20,000-node chain had no group and the ring closed exactly. Reversed input, self-import and overlapping loops retained their evidence.
- [x] Project-level results are traceable through the architecture views and the original analysis records.
- [x] Browser workflow, compatibility and full regression checks passed.

`node_modules/.bin/vitest run src/test/architecture` passed 24 tests. `npx --no-install vitest run` passed 119 tests. `npx --no-install tsc --noEmit`, `node tests/architecture.mjs` and `npm run build` exited 0. `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js QA_DIR=/tmp python -B tests/browser/phase03.py` passed. See the [QA record](../testing/MANUAL_QA.md) and [verification table](../release/PHASE_03_REPORT.md).

## Limits and interpretation

An inferred file edge can introduce a spurious cycle. A computed dependency can hide one. A group may contain many loops and paths are reconstructed on demand.
