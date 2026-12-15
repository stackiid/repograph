# 030 - Smart navigation and command palette

Macro-phase 4 | COMPLETE | Priority P1 | Verified 2026-12-12

Related features and dependencies include 025, 026, 029, 033. See [ADR 004](../architecture/ADR/004-phase-four.md).

## Problem and user story

The existing command dialog offered partial layout actions. There was no breadcrumb trail or visit history. I want to reach a file by keyboard, fit its card and return to the last file without changing text in an editor.

## Scope and expected result

Provide a command palette, breadcrumbs, navigation history, bookmarks, fit-to-selection, jump-to-node, and shortcut help. Keyboard shortcuts must not interfere with text inputs or assistive technology.

## Implementation and algorithm

Use Jump or Ctrl/Cmd + K to find a command, path, symbol or bookmark. Back and Next follow history. Select a folder breadcrumb to scope the graph or the filename to center it. Explore offers shortcuts and bookmarks.

Ignore handled events, text-entry targets, dialogs, composition, key repeats and extra modifiers. Focus a chosen action with arrows and execute with Enter. Branch the history after Back. Check membership before a jump. Expand hidden groups or clear conflicting filters with a notice.

## Interaction and accessibility

The palette explains its keys, announces no results and restores focus on Escape. Invalid history movement is disabled. The dialog recovers focus after removing the active control. The Jump button works without shortcuts.

These controls operate on an already loaded graph. Import progress, cancellation and failure remain with the existing importer. Closing a panel with Escape dismisses it. Applied view changes take effect immediately. Use Reset or reopen the saved workspace to recover an earlier view.

## Contracts, persistence and privacy

useExplorer coordinates canonical selection and delegates to the viewport hook, which distinguishes explicit centers from layout fitting. Only saved navigation travels with a workspace. No global file list is persisted.

The implementation uses the existing TypeScript, React and React Flow application. DOM events handle interaction. IndexedDB stores explicitly saved projects and localStorage stores validated preferences. No new dependency, permission or network request is needed. File labels, queries and bookmark names are text. Imported code is never executed.

## Performance

At most 25 file matches appear in the palette. Search is literal and bounded to 256 characters. ID sets support quick membership checks. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/features/navigation/CommandPaletteModal.tsx` (changed)
- `src/features/navigation/ExplorationBar.tsx` (added)
- `src/features/navigation/ExploreDialog.tsx` (added)
- `src/features/navigation/useExplorer.ts` (added)
- `src/features/navigation/explorer.css` (added)
- `src/features/graph-explorer/useGraphViewport.ts` (added)
- `src/shared/hooks/useDialogFocus.ts` (changed)
- `src/app/App.tsx` (changed)
- `src/test/exploration/history.test.ts` (added)
- `tests/browser/phase04.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_04.md) for supporting integration and documentation changes.

## Verification

Typing isolation, first-result focus, activation, Escape restoration, width and center geometry, hidden selection and history branch tests.

- `node_modules/.bin/vitest run src/test/exploration` passed all 21 Phase 4 tests in nine files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 140 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase04.py` exited 0.

## Manual reproduction and acceptance

Use Ctrl+K in a search field, then on Shortcut help. Select a.ts with arrows and Enter, jump through a breadcrumb, center it, step back from README and move forward.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Keyboard and focus tests, navigation state tests, and accessible command descriptions.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

Browser or assistive technology shortcuts may take precedence. A file jump may clear filters. The palette shows the first 25 file matches. Narrow the query for later matches.

The view relies on the analysis records. Inferred links may be incorrect, and unresolved or unsupported references can leave missing connections. Inspect the original evidence before acting. Reset the view or reimport the source ZIP to recover. For rollback, export graph data from this build before returning to Phase 3. The previous build may reject saved records containing navigation.
