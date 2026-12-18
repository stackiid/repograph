# 058 - Accessibility and keyboard support

Macro-phase 8. Status COMPLETE. Required for this release. Completed 2026-12-13. Related features and dependencies include 025 to 034, 035, 054.

## Problem and user story

A graph can strand keyboard or screen-reader users when selection, tab changes or mobile overlays depend on a pointer.

I can skip to graph controls, inspect files and relationships in a table and return to the trigger after closing a dialog.

## Before this change

Table View and basic focus helpers existed. Tab movement, drawer semantics and structured announcements needed work.

## Scope and implemented behavior

Added a skip control, roving tab focus, labelled mobile dialogs, visible focus styles, graph status and actionable table rows. Motion follows user preferences.

Use Home and End for boundaries and arrows for wrapping. Select the focused tab. Trap focus in the active dialog, include visible disclosure controls and restore the initiating control on close.

## Interaction and recovery states

Empty tables do not show premature paging actions. Selection updates live status. Disabled actions stay out of the tab order. Escape dismisses the active dialog. Reduced motion avoids entrance and edge animation.

## Contracts and persistence

Drawer and status components accept typed application state. Tab navigation is a pure helper. The structured graph uses native table headings, captions and buttons.

No new storage. Reuses appearance preferences. Focus and active dialog are transient.

## Runtime boundaries

DOM focus, media queries, React subscriptions and Web Animations. axe and Guidepup are external QA tools only.

No new service. The virtual reader bundle is injected from disk solely in the test browser.

Live status includes the selected path locally. No reading logs are shipped or transmitted.

## Accessibility and cost

Review keyboard flow, labels, focus outlines, dialog return, contrast, table headings, reduced motion and virtual reading order. See the [walkthrough](../testing/MANUAL_QA.md).

The status announces a short summary. Selection uses the existing graph projection. No second graph layout is required.

## Implementation files

- `src/features/accessibility/WorkspaceDrawer.tsx` (Added)
- `src/features/accessibility/GraphStatus.tsx` (Added)
- `src/features/accessibility/tabKeys.ts` (Added)
- `src/features/graph-explorer/GraphCanvas.tsx` (Changed)
- `src/features/graph-explorer/GraphTable.tsx` (Changed)
- `src/features/graph-explorer/LeftSidebar.tsx` (Changed)
- `src/app/App.tsx` (Changed)
- `src/index.css` (Changed)
- `src/shared/hooks/useDialogFocus.ts` (Changed)
- `src/shared/hooks/useMotion.ts` (Changed)

No source files were removed. See [the full inventory](../release/CHANGES_08.md) for shared changes.

## Tests and outcomes

- `src/test/trust/keyboard.test.ts` (Added)
- `tests/browser/accessibility_checks.py` (Added)
- `tests/browser/phase08.py` (Added)

`python -B tests/browser/phase08.py` exited 0. The privacy, scanner, keyboard, virtual-reader and diagnostics scenarios passed. `npx --no-install vitest run` exited 0 with 214 tests across 55 files. The [release report](../release/PHASE_08_REPORT.md) records setup, other commands and outcomes.

## QA steps and observations

Tab and Enter reached Table View. Space activated a file. Arrows, Home and End moved selection. Escape returned focus after settings, palette, source and mobile drawer. The virtual reader identified dialog names, headers and pressed state.

## Acceptance criteria

- [x] Automated dark, light, desktop and mobile samples with axe
- [x] Documented keyboard walkthrough and virtual screen-reader phrase review
- [x] Structured alternative, focus containment, contrast and reduced motion review

## Limits, interpretation and recovery

Native NVDA, VoiceOver, JAWS, mobile speech and braille were not run. No conformance claim. Simulated reading order and automated checks can miss platform-specific problems. Native testing remains useful.

Use Table View for precise navigation. Close a dialog with Escape and reopen it from the trigger. No stored data requires rollback.

See [ADR 008](../architecture/ADR/008-phase-eight.md), [test instructions](../testing/TEST_STRATEGY.md) and the [feature index](FEATURE_INDEX.md).
