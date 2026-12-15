# 031 - Visual customization

Macro-phase 4 | COMPLETE | Priority P1 | Verified 2026-12-12

Related features and dependencies include 025, 030. See [ADR 004](../architecture/ADR/004-phase-four.md).

## Problem and user story

Theme, motion and three layout preferences existed without saved card or link controls. I want to make relationships readable in my preferred theme and reuse the same settings next time.

## Scope and expected result

Support accessible themes, node/edge styles, labels, spacing, density, and saved preferences. Ensure visual meaning is not conveyed by color alone. Respect reduced motion and contrast.

## Implementation and algorithm

View offers filled or outline cards, curved, straight or stepped links, link labels, spacing, density, automatic or manual detail, and five layouts. Light and dark themes and the motion setting remain in their existing controls.

Validate each preference against known values. Scale coordinates and boxes together. Map category, neighbor role, selected, pinned, path, orphan and cycle states to text and borders. Use theme-specific foregrounds and suppress animation when reduced motion is active.

## Interaction and accessibility

Use native selects. Reset appearance restores layout and display defaults. A failed storage operation leaves the session usable with a warning. The table retains file metadata hidden on compact cards.

These controls operate on an already loaded graph. Import progress, cancellation and failure remain with the existing importer. Closing a panel with Escape dismisses it. Applied view changes take effect immediately. Use Reset or reopen the saved workspace to recover an earlier view.

## Contracts, persistence and privacy

Appearance joins the existing localStorage preference record. Old and invalid values receive individual defaults. Theme and motion remain separate. No project paths are stored in preferences.

The implementation uses the existing TypeScript, React and React Flow application. DOM events handle interaction. IndexedDB stores explicitly saved projects and localStorage stores validated preferences. No new dependency, permission or network request is needed. File labels, queries and bookmark names are text. Imported code is never executed.

## Performance

Presentation changes reuse layout geometry unless geometry inputs change. Showing all labels may increase SVG and text cost. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/features/settings/appearance.ts` (added)
- `src/features/settings/AppearancePanel.tsx` (added)
- `src/features/settings/preferences.ts` (changed)
- `src/features/graph-explorer/FileGraphNode.tsx` (changed)
- `src/features/graph-explorer/buildEdges.ts` (added)
- `src/features/graph-explorer/ReturnEdge.tsx` (added)
- `src/index.css` (changed)
- `src/app/App.tsx` (changed)
- `src/app/WorkspaceToolbar.tsx` (changed)
- `src/features/demo/DemoPreview.tsx` (changed)
- `src/features/export/ExportModal.tsx` (changed)
- `src/features/project-import/ArchivePicker.tsx` (changed)
- `src/features/inspector/FileActions.tsx` (changed)
- `src/test/exploration/render.test.ts` (added)
- `tests/browser/phase04.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_04.md) for supporting integration and documentation changes.

## Verification

Preference fallback, shape, status tags, scaled coordinates, motion, theme contrast scans and browser reopen.

- `node_modules/.bin/vitest run src/test/exploration` passed all 21 Phase 4 tests in nine files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 140 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase04.py` exited 0.

## Manual reproduction and acceptance

Change every selector, use reduced motion, switch themes, save, reload and reopen. Confirm all choices and no animated trace edges. Inspect dark appearance and light graph and legend with axe.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Persistence, contrast, reduced-motion, and visual-state tests.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

Adaptive settings apply to the interactive canvas. Static exports retain their own styling. An arrow may bend to keep a return or self-link visible.

The view relies on the analysis records. Inferred links may be incorrect, and unresolved or unsupported references can leave missing connections. Inspect the original evidence before acting. Reset the view or reimport the source ZIP to recover. For rollback, export graph data from this build before returning to Phase 3. The previous build may reject saved records containing navigation.
