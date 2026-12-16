# 040 - Routes and entry points

Macro-phase 5 | COMPLETE | Priority High (current phase) | Verified 2026-12-13

Related features and dependencies include 009, 013, 019, 023 and 035. See [ADR 005](../architecture/ADR/005-phase-five.md).

## Problem and user story

Framework records and root metrics existed. There was no unified view of routing evidence, entry rules and dynamic configuration. As a developer I want to find application roots and inspect route declarations without assuming custom routing is absent.

## Scope and expected result

Detect common entry files and framework routes through language/framework adapters. Support custom routing limitations and avoid falsely claiming that custom routes are absent.

The scope is interactive static review. Execution, editing, remote indexing and inferred runtime behavior are excluded.

## Implementation and algorithm

Insights lists automatic or configured roots, supported route paths and unresolved routing expressions. Each item states its method, confidence and reason.

Match imported React Router Route declarations and supported router calls, including aliases, inline children, Vue createRouter and Angular provideRouter. Keep path segments as written. Report indirect expressions separately. Infer conventional Next.js pages only with a project signal and default export. Omit invented source lines.

## Interaction and accessibility

Routes distinguishes an empty supported set from the absence of routes. Entry roots refer to Architecture settings. File buttons work without retained code. Source actions carry recorded coordinates and return focus on close.

These controls operate on an already loaded graph. Import progress and cancellation stay with the importer. Synchronous projections have no pending job to cancel. Use Escape to close a dialog and return focus. Findings include text labels and keyboard controls.

## Contracts, persistence and privacy

Framework adapters add existing framework records and diagnostics. routeIndex derives entries from current graph metrics and entry overrides. Only a recorded location can open a specific source line.

The implementation uses the existing TypeScript, React and React Flow application. DOM events handle interaction. IndexedDB stores explicitly saved projects and localStorage stores validated preferences. No new dependency, permission or network request is needed. The view and queries are transient. There is no new persisted field or migration. Snapshot schema 1.2.0 remains in use. Treat source and identifiers as private. React renders them as text. Imported code is never executed.

## Performance

Inspect routes during the existing syntax traversal. Project the graph only when needed. Result groups begin with 40 records. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/frameworks/detect.ts` (changed)
- `src/core/frameworks/react.ts` (changed)
- `src/core/frameworks/routes.ts` (added)
- `src/core/frameworks/routeIndex.ts` (added)
- `src/features/insights/RoutesPanel.tsx` (added)
- `src/features/insights/InsightsDialog.tsx` (added)
- `src/features/insights/common.tsx` (added)
- `src/test/insights/routes.test.ts` (added)
- `tests/browser/phase05.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_05.md) for supporting integration and documentation changes.

## Verification

Two new route fixtures and the existing framework suite passed. They check aliases, nested routes, Vue, Angular, dynamic paths, shadowing, configured roots and Next.js with and without project evidence. Browser navigation restored focus.

- `node_modules/.bin/vitest run src/test/source src/test/insights` passed all 21 Phase 5 tests in eight files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 161 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase05.py` exited 0.

## Manual reproduction and acceptance

Open Routes for the Phase 5 fixture. Follow /home to line 5 of main.tsx and press Escape to return to the route. Use the route unit fixture for nested and indirect configurations.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Framework route fixtures and confidence/evidence display.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

Generated tables, custom routers, redirects and conditional registrations can be missed. A filename is a clue. A monorepo can share a framework signal across unrelated packages. No final runtime URL is inferred from nested declarations.

Reopen the view or reimport the original project to refresh the analysis. Preserve the original ZIP and a private snapshot before rollback to Phase 4. Earlier builds can show different framework and test classifications. No storage downgrade is required.
