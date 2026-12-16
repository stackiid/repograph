# 041 - Component relationship explorer

Macro-phase 5 | COMPLETE | Priority High (current phase) | Verified 2026-12-13

Related features and dependencies include 009 through 013, 035, 036 and 040. See [ADR 005](../architecture/ADR/005-phase-five.md).

## Problem and user story

JSX uses and framework findings were spread across file and symbol evidence. Reverse consumers and source-backed prop names were difficult to inspect. As a UI developer I want to follow composition in either direction and distinguish explicit props from dynamic data.

## Scope and expected result

Map component composition, hooks, providers, routes, stores, and consumers where statically detectable. Include props only where source analysis supports them. Clearly represent dynamic usage limitations.

The scope is interactive static review. Execution, editing, remote indexing and inferred runtime behavior are excluded.

## Implementation and algorithm

Components connects a focus file to JSX calls, hooks, providers, context consumers, stores and routes. It displays use and definition actions only where recorded.

Join reference target and owner IDs with the definition catalog. Separate outgoing sites from cross-file consumers. Reuse the JavaScript parser for the focus file and join explicit JSX attributes by line and column. Resolve imported React, Redux and Vue APIs where supported. Keep spreads unknown.

## Interaction and accessibility

The focus selector changes both directions. Unlinked uses show confidence and reasons. Missing, oversized, unsupported or recovered source yields an explanatory note and keeps available evidence. Keyboard users can return from the source dialog.

These controls operate on an already loaded graph. Import progress and cancellation stay with the importer. Synchronous projections have no pending job to cancel. Use Escape to close a dialog and return focus. Findings include text labels and keyboard controls.

## Contracts, persistence and privacy

componentMap consumes existing framework and symbol records. inspectSyntax returns local findings and a location-to-description map. The parser uses the same settings as import. No AST, prop values or runtime state is serialized.

The implementation uses the existing TypeScript, React and React Flow application. DOM events handle interaction. IndexedDB stores explicitly saved projects and localStorage stores validated preferences. No new dependency, permission or network request is needed. The view and queries are transient. There is no new persisted field or migration. Snapshot schema 1.2.0 remains in use. Treat source and identifiers as private. React renders them as text. Imported code is never executed.

## Performance

Parse one selected JS or TS file on demand up to 256 Ki UTF-16 units. Show up to 40 explicit prop names per element. The consumer scan traverses indexed references. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/components/componentMap.ts` (added)
- `src/core/components/inspectSyntax.ts` (added)
- `src/core/parsers/babelJsTsAdapter.ts` (changed)
- `src/core/parsers/javascript/program.ts` (added)
- `src/core/frameworks/react.ts` (changed)
- `src/features/insights/ComponentsPanel.tsx` (added)
- `src/features/insights/InsightsDialog.tsx` (added)
- `src/features/insights/common.tsx` (added)
- `src/test/insights/components.test.ts` (added)
- `tests/browser/phase05.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_05.md) for supporting integration and documentation changes.

## Verification

Three fixtures passed covering aliases, missing source, decoy strings, spread limitations, context and Redux, hook and route records and shadowing. Chromium verified the two directions and explicit prop evidence.

- `node_modules/.bin/vitest run src/test/source src/test/insights` passed all 21 Phase 5 tests in eight files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 161 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase05.py` exited 0.

## Manual reproduction and acceptance

In Components select main.tsx. Find Card, its explicit title and the unknown spread. Change the focus to Card.tsx to find the reverse consumer.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Component relationship fixtures and evidence-backed navigation.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

Hook names and member syntax are clues. They can match unrelated APIs. Conditional rendering, spreads, wrappers, injected stores and dynamically selected providers may be missing or ambiguous. No render tree is executed.

Reopen the view or reimport the original project to refresh the analysis. Preserve the original ZIP and a private snapshot before rollback to Phase 4. Earlier builds can show different framework and test classifications. No storage downgrade is required.
