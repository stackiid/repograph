# 034 - Legend and relationship semantics

Macro-phase 4 | COMPLETE | Priority P1 | Verified 2026-12-12

Related features and dependencies include 006, 025, 027, 028, 031, 032, 033. See [ADR 004](../architecture/ADR/004-phase-four.md).

## Problem and user story

The floating key explained selected edges but omitted evidence states and some card encodings. I want to interpret a tag or pattern without guessing from color or relying on a mouse.

## Scope and expected result

Explain node categories, edge types, evidence states, confidence levels, and visual encodings. Use labels or shapes in addition to color. Make the legend available to keyboard and screen-reader users.

## Implementation and algorithm

Legend is available in the exploration bar and command palette. It describes categories, link samples and codes, arrow direction, confidence, evidence, card states, aggregates, counts, motion and level of detail.

Render all categories and primary relationship patterns using the same metadata as the renderer. Enumerate the shared evidence definitions. Give nodes and links accessible descriptions. Expose all filtered relationships in the table.

## Interaction and accessibility

A keyboard-focusable scroll region holds semantic text and decorative line samples. Use Tab and Escape to operate it even when filtering returns no cards. Focus returns to the trigger.

These controls operate on an already loaded graph. Import progress, cancellation and failure remain with the existing importer. Closing a panel with Escape dismisses it. Applied view changes take effect immediately. Use Reset or reopen the saved workspace to recover an earlier view.

## Contracts, persistence and privacy

GraphLegend consumes shared visual metadata and evidenceStates. It is read-only and does not store project information. Navigation to evidence uses canonical IDs.

The implementation uses the existing TypeScript, React and React Flow application. DOM events handle interaction. IndexedDB stores explicitly saved projects and localStorage stores validated preferences. No new dependency, permission or network request is needed. File labels, queries and bookmark names are text. Imported code is never executed.

## Performance

The legend is created only when open and its contents scale with the fixed metadata catalog. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/features/graph-explorer/GraphLegend.tsx` (changed)
- `src/features/graph-explorer/buildEdges.ts` (added)
- `src/features/graph-explorer/FileGraphNode.tsx` (changed)
- `src/features/graph-explorer/GraphTable.tsx` (changed)
- `src/features/navigation/ExploreDialog.tsx` (added)
- `src/features/navigation/ExplorationBar.tsx` (added)
- `src/test/exploration/legend.test.tsx` (added)
- `tests/browser/phase04.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_04.md) for supporting integration and documentation changes.

## Verification

Rendered markup vs metadata, tag and pattern assertions, keyboard and axe coverage at desktop and mobile sizes.

- `node_modules/.bin/vitest run src/test/exploration` passed all 21 Phase 4 tests in nine files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 140 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase04.py` exited 0.

## Manual reproduction and acceptance

Open Legend on a light graph. Verify ten category icons, six line patterns, four evidence states and the explanation of group counts. Check mobile scrolling and Escape restoration.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Legend covers every visual encoding and is synchronized with actual graph rendering.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

The pattern represents the primary enabled kind. Mixed evidence requires the inspector. Automated accessibility scans do not substitute for a live screen reader session.

The view relies on the analysis records. Inferred links may be incorrect, and unresolved or unsupported references can leave missing connections. Inspect the original evidence before acting. Reset the view or reimport the source ZIP to recover. For rollback, export graph data from this build before returning to Phase 3. The previous build may reject saved records containing navigation.
