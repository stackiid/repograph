# 047 - Presentation styling

Macro-phase 6 | COMPLETE | Priority High | Verified 2026-12-13

Related features and dependencies include 025, 031, 034, 043 and 046. See [ADR 006](../architecture/ADR/006-phase-six.md).

## Problem and user story

The diagram used one fixed palette and offered no preview before download. As a presenter I want to adjust the layout and see the output before sharing it.

## Scope and expected result

Allow output customization for spacing, labels, legend, title, notes, theme, background, and dimensions. Preview must match the exported artifact as closely as technically possible.

The scope is local static output. Source execution, remote rendering and automatic publication are excluded.

## Implementation and algorithm

The export dialog includes title, notes, spacing, file labels, legend, theme, background, width, height and reset. Fit and three zoom levels help inspect the exact artifact. Print uses the same image. Styling controls apply to diagrams. Data exports retain their contracts.

Validate closed choices and numeric ranges. Recompute SVG only when graph inputs or style change. Create and revoke a Blob URL for each new result. Keep image readiness associated with its own URL. Opening print preview preserves the current selections.

## Interaction and accessibility

Use keyboard-accessible controls. Invalid dimensions disable diagram actions with a recovery message. The scrollable zoom view is focusable. Escape returns from print, then closes Export. Loading, disabled and error controls use text and visible borders. The layout stacks on small screens.

The dialog uses labeled controls, keyboard focus containment, status messages and Escape to return focus. File jobs can be cancelled. Immediate preview changes and native download actions have no pending worker to cancel.

## Contracts, persistence and privacy

The Presentation contract carries eight categories of controls and two dimensions. Theme colors are fixed palettes. The preview image and SVG download share one generated string. Local React state resets when the dialog closes. Notes are visible in the diagram and printout.

React controls use the existing application and browser file APIs. No new runtime dependency or network request is needed. Presentation choices and consent are transient. There is no IndexedDB schema change. Graph schema 1.2.0 remains supported. No imported code is executed. Treat downloaded metadata as private.

## Performance

Titles allow 80 units and notes 160. Spacing ranges from 1 to 1.6. Preview zoom does not rerun graph layout or alter the saved dimensions. Images and print output remain bounded by the SVG limits. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/export/presentation.ts` (added)
- `src/features/export/PresentationControls.tsx` (added)
- `src/features/export/ExportModal.tsx` (changed)
- `src/features/export/DiagramPreview.tsx` (added)
- `src/features/export/useDiagram.ts` (added)
- `src/features/export/export.css` (added)
- `src/features/graph-explorer/panels/ExplorerPanel.tsx` (changed)
- `src/test/export/presentation.test.ts` (added)
- `tests/browser/phase06.py` (added)
- `tests/browser/export_consumers.py` (added)
- `tests/browser/export_benchmark.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_06.md) for supporting integration and documentation changes.

## Verification

Two tests passed for settings and invalid values. The browser compared exact SVG bytes, exercised zoom, reset and focus recovery, and checked desktop, narrow and disabled states with axe.

- `node_modules/.bin/vitest run src/test/export` passed all 19 Phase 6 tests in eight files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 180 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js MERMAID_JS=../qa6/node_modules/mermaid/dist/mermaid.min.js MARKED_JS=../qa6/node_modules/marked/lib/marked.umd.js python -B tests/browser/phase06.py` exited 0.

## Manual reproduction and acceptance

Edit all nine settings and inspect at 200 percent zoom. Compare the preview with the downloaded file. Try a width of 8 and reset. Repeat at 375 pixels in light mode.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Preview/export consistency and accessibility checks.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

Transparent SVG uses a matching preview backing. A different destination background may reduce contrast. System fonts and print scaling can vary. Diagram settings remain local to this export session.

Retry after reducing the selection or project size. Preserve the original ZIP. For rollback to Phase 5, export a private JSON snapshot first. The older version can read the graph JSON but cannot open the new container directly.

## Phase 6.1 addition

[High-resolution PNG](PNG_EXPORT.md) reuses the vector graph scene and presentation controls. See the [Phase 6.1 verification](../release/PHASE_06_1_REPORT.md). The original Phase 6 checks above describe that release.
