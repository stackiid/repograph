# 061 - Unified command and shortcut manager

Macro-phase 9 | COMPLETE | Required | Completed 2026-12-14

Related features and dependencies include 025-034, 055-060, 063. See [ADR 009](../architecture/ADR/009-phase-nine.md).

## Problem and user story

File and bookmark navigation existed in a project palette. Landing actions and shortcut handling were separate.

As a keyboard user I want to reach import, search, analysis, graph, settings and exports without losing my place while typing.

## Scope, behavior and states

Registered typed actions for the landing screen, project, selection and busy states. The registry rejects duplicate IDs and ambiguous slash aliases. Commands, Jump and the optional Ctrl or Cmd + K shortcut use the same palette.

Filter labels and aliases as text. Arrows navigate, Enter activates and Escape dismisses. Ignore repeated keys, extra modifiers, composition, handled events, editing controls and active dialogs. A busy import offers cancellation. Unavailable actions are omitted. Leaving the graph via import requires confirmation.

## Interfaces, storage and privacy

The React shell provides callbacks. The keyboard listener detaches on cleanup or opt-out. Actions and search text stay transient. Only the enable flag lives in display preferences. Existing actions retain their own confirmations and network policies.

## Accessibility and performance

Named controls remain available without keyboard capture. File matches are limited to 25. Saving a bookmark now focuses its name field before disabling Save, keeping typing out of the global shortcut handler. See the [measured baseline and regression results](../testing/PERFORMANCE_BENCHMARKS.md) for project-level costs.

## Implementation files

- `src/features/commands/registry.ts` (Added)
- `src/features/commands/useShortcuts.ts` (Added)
- `src/features/navigation/CommandPaletteModal.tsx` (Changed)
- `src/features/navigation/ExploreDialog.tsx` (Changed)
- `src/features/navigation/NavigationPanel.tsx` (Changed)
- `src/features/navigation/history.ts` (Changed)
- `src/features/workspaces/views/WorkspaceViews.tsx` (Changed)
- `src/app/App.tsx` (Changed)
- `src/features/source-viewer/SourceLines.tsx` (Changed)
- `src/shared/hooks/useDialogFocus.ts` (Changed)

No files removed. See the [full inventory](../release/CHANGES_09.md) for shared changes.

## Tests and verification

- `src/test/workflows/commands.test.ts` (Added)
- `tests/browser/welcome_checks.py` (Added)
- `tests/browser/phase04.py` (Changed)
- `tests/browser/phase05.py` (Changed)
- `tests/browser/phase061.py` (Changed)

`npm run verify` passed with 227 tests across 60 files. `python -B tests/browser/phase09.py` passed four workflows with eight axe scans. Both the setup and command results are in the [phase report](../release/PHASE_09_REPORT.md).

### Reproduction and observed result

Focus a text input, press Ctrl + K, then try again from Commands. Run /settings, disable the shortcut and reload. In a project use /search and /export. Reopen a bookmark and dismiss with Escape.

Typing stayed in the input, the opt-out persisted and the palette opened Code and Export. Bookmark editing preserved keyboard focus. In Source Preview, stepping to either end of a long line or back to the first page moved focus to the source region. Escape then closed the dialog. When a download button disabled during PNG rendering, focus moved to Back to exports and Escape returned to the export controls. The Phase 4, 5 and 6.1 keyboard checks passed.

### Acceptance

- [x] Context and alias checks passed.
- [x] Text controls and opt-out retained control.
- [x] Project and landing commands dispatched.

## Limitations and recovery

Browser or assistive technology bindings can take priority. Use the buttons or turn the shortcut off. Physical screen reader combinations were not exhaustively tested. See the [release procedure](../release/RELEASE_PROCESS.md) for build rollback.
