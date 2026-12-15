# Feature 024 - Architecture rule editor

Macro-phase 3 · COMPLETE · Required · Completed 2026-12-12

Dependencies and related work include 003, 019, 020, 022, 023. See [ADR 003](../architecture/ADR/003-phase-three.md), [formulas and provenance](../architecture/METRICS.md) and [policy semantics](../architecture/RULES.md).

## Problem and user story

The previous application could neither edit nor preview or transfer project rules.

As a project owner I want to validate changes against the current graph before replacing its policy.

## Implementation and contract

Version 1 JSON supports layer, package and empty presets, an entry picker, multipart diagnostics and preview. Reject malformed or oversized files, duplicate JSON keys, unrecognized properties, unsafe paths, missing entries and conflicting names. Editing invalidates preview. Explicit Apply creates a new graph and updates root-dependent metrics. Save persists it.

The canonical ProjectGraph is separate from filtered views. Core modules use file, symbol and relationship IDs. Views receive typed callbacks for selection and inspection. The full graph and applied settings drive JSON and Markdown.

## Interaction and recovery

Preview a preset, modify the entries, import an invalid file, then import a valid download. Chromium disabled stale application, rejected invalid input, restored the exact policy and saved it across a reload and snapshot transfer.

Import exposes progress and cancellation. Architecture health displays a loading message, an empty state, calculated results or a recoverable error with retry. No active rule is reported as no checks. Invalid policy drafts disable application. Source-free snapshots limit location navigation. Use the labeled buttons, keyboard focus, Escape and visible text in addition to colors. Retry a valid input after rejection.

## Compatibility, safety and performance

The browser worker analyzes local project text. The architecture views and policy checks use local memory. No new package or network service is required. A local ZIP or rule file generates no external requests. Explicit Save uses IndexedDB. Browser downloads use Blob URLs. Default JSON omits source and relationship snippets but retains names, rules, paths and derived measurements. Review exports before sharing.

Graph schema 1.2.0 validates applied rules and metrics. Opening a 1.0.0 or 1.1.0 record rebuilds topology with automatic roots without overwriting storage. Reimport original files to fill missing parser data. Keep an earlier export for rollback. To undo policy changes, import the backup, preview and apply before saving.

Median graph metric time was 4.1 ms on the 800-file chain. The dashboard took 90.0 ms to open, including automation. These are integrated measurements. See [benchmarks](../testing/PERFORMANCE_BENCHMARKS.md).

## Files and tests

- `src/features/architecture/RuleEditor.tsx`
- `src/features/architecture/EntryPicker.tsx`
- `src/core/rules/presets.ts`
- `src/core/rules/apply.ts`
- `src/core/rules/schema.ts`
- `src/core/contracts/jsonKeys.ts`
- `src/core/contracts/validateGraph.ts`
- `src/test/architecture/rules.test.ts`
- `src/test/architecture/report.test.ts`
- `tests/browser/phase03.py`

The [file inventory](../release/CHANGES_03.md) identifies every addition and edit. No files were removed.

## Verification and acceptance

- [x] Tests covered the three presets, strict schema, malformed and oversized input, draft isolation, valid and invalid persisted policies, legacy migration, duplicate keys and project-specific exceptions.
- [x] Project-level results are traceable through the architecture views and the original analysis records.
- [x] Browser workflow, compatibility and full regression checks passed.

`node_modules/.bin/vitest run src/test/architecture` passed 24 tests. `npx --no-install vitest run` passed 119 tests. `npx --no-install tsc --noEmit`, `node tests/architecture.mjs` and `npm run build` exited 0. `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js QA_DIR=/tmp python -B tests/browser/phase03.py` passed. See the [QA record](../testing/MANUAL_QA.md) and [verification table](../release/PHASE_03_REPORT.md).

## Limits and interpretation

A syntactically valid policy can model the wrong project. Inspect coverage, exclusions and matches. Presets replace the draft. Closing discards unapplied changes. Use an exported backup before changing a saved policy.
