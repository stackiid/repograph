# Feature 015 - Dead-code and orphan candidates

Macro-phase 3 · COMPLETE · Required · Completed 2026-12-12

Dependencies and related work include 008, 011, 012. See [ADR 003](../architecture/ADR/003-phase-three.md), [formulas and provenance](../architecture/METRICS.md) and [policy semantics](../architecture/RULES.md).

## Problem and user story

The earlier orphan flag required zero incoming and outgoing edges. It had no configurable roots or export-level evidence.

As a maintainer I want a list of files and exports to investigate before removal.

## Implementation and contract

Share automatic or explicit roots with depth. Flag unreachable eligible files with no incoming non-self edges and eligible top-level non-method exports with no indexed target. Exclude active entries, route-bearing files, test and config categories, declarations and failed parses. Missing or disabled references suppress export checks.

The canonical ProjectGraph is separate from filtered views. Core modules use file, symbol and relationship IDs. Views receive typed callbacks for selection and inspection. The full graph and applied settings drive JSON and Markdown.

## Interaction and recovery

Open Findings and filter for total. The browser surfaced its unused declaration. Change roots through the Rules entry picker and preview before applying.

Import exposes progress and cancellation. Architecture health displays a loading message, an empty state, calculated results or a recoverable error with retry. No active rule is reported as no checks. Invalid policy drafts disable application. Source-free snapshots limit location navigation. Use the labeled buttons, keyboard focus, Escape and visible text in addition to colors. Retry a valid input after rejection.

## Compatibility, safety and performance

The browser worker analyzes local project text. The architecture views and policy checks use local memory. No new package or network service is required. A local ZIP or rule file generates no external requests. Explicit Save uses IndexedDB. Browser downloads use Blob URLs. Default JSON omits source and relationship snippets but retains names, rules, paths and derived measurements. Review exports before sharing.

Graph schema 1.2.0 validates applied rules and metrics. Opening a 1.0.0 or 1.1.0 record rebuilds topology with automatic roots without overwriting storage. Reimport original files to fill missing parser data. Keep an earlier export for rollback. To undo policy changes, import the backup, preview and apply before saving.

Median graph metric time was 4.1 ms on the 800-file chain. The dashboard took 90.0 ms to open, including automation. These are integrated measurements. See [benchmarks](../testing/PERFORMANCE_BENCHMARKS.md).

## Files and tests

- `src/core/architecture/candidates.ts`
- `src/core/architecture/entries.ts`
- `src/core/graph/metricsEngine.ts`
- `src/features/architecture/Findings.tsx`
- `src/features/architecture/EntryPicker.tsx`
- `src/test/architecture/metrics.test.ts`
- `src/test/architecture/rules.test.ts`
- `tests/browser/phase03.py`

The [file inventory](../release/CHANGES_03.md) identifies every addition and edit. No files were removed.

## Verification and acceptance

- [x] Tests distinguished used and unseen exports, disabled indexing, protected entries, routes and tests. The automatic-main example demonstrates a missed candidate.
- [x] Project-level results are traceable through the architecture views and the original analysis records.
- [x] Browser workflow, compatibility and full regression checks passed.

`node_modules/.bin/vitest run src/test/architecture` passed 24 tests. `npx --no-install vitest run` passed 119 tests. `npx --no-install tsc --noEmit`, `node tests/architecture.mjs` and `npm run build` exited 0. `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js QA_DIR=/tmp python -B tests/browser/phase03.py` passed. See the [QA record](../testing/MANUAL_QA.md) and [verification table](../release/PHASE_03_REPORT.md).

## Limits and interpretation

Dynamic loading, registration, external consumers or reflection may hide valid uses. A misleading root name, recursive reference or incoming link from unused code can mask disuse. No deletion is suggested.
