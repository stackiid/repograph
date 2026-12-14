# Feature 012 - Symbol index

Macro-phase 2 · COMPLETE · Required for this phase · Completed 2026-12-12

Related features and dependencies are 003, 005, 008, 009, 010, 011. See [ADR 002](../architecture/ADR/002-phase-two.md) and the [tested capability matrix](../architecture/LANGUAGE_CAPABILITIES.md).

## Problem and user story

Per-file declarations lacked a shared lookup for scoped names and references. Following aliases required a manual search.

As a maintainer I want to find a declaration by scope or name and jump between its definition and callers across files.

## Scope, algorithm and result

Indexed declarations by normalized path, name and one-based start line and column. Added exclusive end positions, scope, exports, aliases and parameter metadata. Match local scope and imported bindings, follow re-exports for up to 64 file/name pairs and leave collisions unresolved. Group incoming references by target for navigation.

FileNode.symbols is the authoritative definition list. SymbolReference stores a deterministic file/ordinal ID, read, type, JSX or call kind, source span, optional owner and target, method, confidence and explanation. Temporary maps stay in memory. Validation checks unique IDs and reference integrity.

## Interaction and recovery

Open Code > Symbols, search name, file, scope, kind or export alias, then choose a definition or reference. The panel distinguishes no matches, legacy projects, disabled indexing and unavailable source. Each batch contains up to 60 definitions and each row previews 80 references. JSON retains the full accepted index.

Import progress covers parsing and resolution. Cancel discards the active job. A malformed project or snapshot shows a recoverable failure. Fix the affected source or import a known good copy. Unsupported files can appear as metadata. Locations are text-labeled, keyboard-accessible controls. Source actions are unavailable when the snapshot omits source. Use Table View as a graph alternative.

## Storage, safety and cost

Babel syntax and the normalized adapter records feed local analysis. The analysis worker and its local fallback never run project code. Local files generate no network traffic. Only an explicit public GitHub import requests remote repository data. Explicit Save uses IndexedDB. Schema 1.1.0 reads validated 1.0.0 data without reconstructing missing evidence. Reanalyze original files for new fields. Keep the original ZIP and a 1.0.0 backup for rollback. Default JSON strips source and evidence snippets but retains names, paths and derived labels. Review exports before sharing.

The parser and index stay outside the view layer. Reference and flow collections each stop at 200,000 records. The integrated 800-file TypeScript chain had a 455.6 ms median worker total in Chromium. This is a regression workload, not an individual feature timing. See [benchmarks](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and tests

- `src/core/symbols/catalog.ts`
- `src/features/symbols/SymbolPanel.tsx`
- `src/core/symbols/bindings.ts`
- `src/core/symbols/references.ts`
- `src/core/parsers/javascript/declarations.ts`
- `src/core/parsers/javascript/imports.ts`
- `src/core/contracts/symbols.ts`
- `src/core/contracts/validateGraph.ts`
- `src/core/contracts/validateIntelligence.ts`
- `src/features/symbols/LocationActions.tsx`
- `src/features/symbols/SymbolRow.tsx`
- `src/features/graph-explorer/panels/CodePanel.tsx`
- `src/shared/hooks/useWideWorkspace.ts`
- `src/test/languages/symbols.test.ts`
- `tests/browser/phase02.py`

The [change inventory](../release/CHANGES_02.md) lists all added and changed files, including shared contracts and configuration. None removed.

- `node_modules/.bin/vitest run src/test/languages` passed all 26 tests, including 4 for this feature.
- `npx --no-install tsc --noEmit` and `npm run build` passed. `npx --no-install vitest run` passed 95 tests.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase02.py` passed. See [full verification](../release/PHASE_02_REPORT.md).

## QA reproduction and observed results

Find twice, inspect its incoming alias, navigate to source and reopen an old JSON file. Chromium confirmed reference navigation, unavailable source handling, the legacy notice and a single visible mobile search control. See [QA methods](../testing/MANUAL_QA.md) for the distinction between browser automation and visual inspection.

## Acceptance

- [x] Repeated scans preserve IDs, scope and spans. Cross-file aliases work in all four adapter families.
- [x] Type, component, method and export examples are covered. Shadowing and malformed spans or targets are tested.
- [x] Legacy workspace and JSON validation, lookup and keyboard navigation pass.

## Non-goals, false positives and missed cases

A name collision or incomplete local scope model can misattribute a reference. Dynamically generated names, computed properties, deep re-exports and unsupported read expressions can be missed. IDs are stable for an unchanged snapshot and parser version. Edits can move them.
