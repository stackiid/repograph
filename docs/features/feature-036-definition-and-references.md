# 036 - Definition and references

Macro-phase 5 | COMPLETE | Priority High (current phase) | Verified 2026-12-13

Related features and dependencies include 009 through 012 and 035. See [ADR 005](../architecture/ADR/005-phase-five.md).

## Problem and user story

The symbol panel already linked many definitions and uses. The preview could not follow the active line and unlinked sites were difficult to review. As a reader I want to follow an aliased call and return to its use without mistaking a name match for a declaration.

## Scope and expected result

Navigate to symbol definitions and list static references using the symbol index. Show only real source locations. Explain ambiguous and unresolved references.

The scope is interactive static review. Execution, editing, remote indexing and inferred runtime behavior are excluded.

## Implementation and algorithm

Definitions and references on the selected line appear together. The Symbols view includes unlinked occurrences, methods, confidence and explanations.

Build maps by definition ID, target ID and file plus starting line. Only an existing target ID gives a definition link. An ambiguous star export or unbound name stays unlinked. Retain the reference's own spelling and coordinates.

## Interaction and accessibility

Use disclosure controls and named buttons to open a definition or return through an incoming reference. Unavailable text disables the jump. Empty lines, missing indexes, unsupported receivers and unresolved names explain the gap.

These controls operate on an already loaded graph. Import progress and cancellation stay with the importer. Synchronous projections have no pending job to cancel. Use Escape to close a dialog and return focus. Findings include text labels and keyboard controls.

## Contracts, persistence and privacy

navigationIndex consumes graph.nodes and optional graph.references. Source navigation receives a file ID and recorded line. There is no new reference resolver or synthetic fallback target.

The implementation uses the existing TypeScript, React and React Flow application. DOM events handle interaction. IndexedDB stores explicitly saved projects and localStorage stores validated preferences. No new dependency, permission or network request is needed. The view and queries are transient. There is no new persisted field or migration. Snapshot schema 1.2.0 remains in use. Treat source and identifiers as private. React renders them as text. Imported code is never executed.

## Performance

Build the index once per graph for each mounted view. The selected line formats its first 40 locations only when opened. More locations expands the list. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/symbols/navigation.ts` (added)
- `src/features/source-viewer/LineSymbols.tsx` (added)
- `src/features/source-viewer/SourceViewerModal.tsx` (changed)
- `src/features/symbols/SymbolPanel.tsx` (changed)
- `src/features/symbols/SymbolRow.tsx` (changed)
- `src/features/symbols/UnlinkedReferences.tsx` (added)
- `src/app/App.tsx` (changed)
- `src/test/source/navigation.test.ts` (added)
- `tests/browser/phase05.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_05.md) for supporting integration and documentation changes.

## Verification

Two unit fixtures passed for a round trip through an alias, an absent index, a missing name and conflicting star re-exports. Chromium navigated both ways and showed the unresolved site.

- `node_modules/.bin/vitest run src/test/source src/test/insights` passed all 21 Phase 5 tests in eight files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 161 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase05.py` exited 0.

## Manual reproduction and acceptance

Select line 2 of Card.tsx, expand Definitions and references, choose Definition value, then Reference get. In Symbols search for notKnown and inspect the unresolved reason.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Cross-file definition/reference fixtures and no fabricated locations.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

The index describes static occurrences supported by the parser. Dynamic dispatch may be missing. An inferred target can differ at runtime. A source-free snapshot can retain coordinates without navigable text.

Reopen the view or reimport the original project to refresh the analysis. Preserve the original ZIP and a private snapshot before rollback to Phase 4. Earlier builds can show different framework and test classifications. No storage downgrade is required.
