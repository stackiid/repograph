# 051 - Saved views and annotations

Macro-phase 7 | COMPLETE | Priority High | Verified 2026-12-13

Related features and dependencies include 003, 025, 026, 050 and 052. See [ADR 007](../architecture/ADR/007-phase-seven.md).

## Problem and user story

Save retained a graph and navigation history. A reviewer could not name and annotate several filtered views of one project. As a reviewer I want to resume a specific selection and keep my notes when I change its name.

## Behavior and scope

Capture the manual filters, grouping, layout and selected file or edge. Normalize comma-separated tags. Create, open, edit, rename, explicitly recapture, delete or export named views. Preserve captured graph settings during a notes-only edit. On restore, remove stale targets and report the skipped references.

## Interface and accessibility

An unsaved project offers an explicit local save with a source notice. The focus-managed dialog labels fields and reports pending writes, success and failures. Reset or cancel an edit without saving. Confirm deletion. Conflicts offer refresh. Export appears when named views exist.

## Contracts, persistence and privacy

The version 2 companion book shares the workspaces store under a typed array key. Read version 1 annotations with safe defaults and write version 2 on the next committed change. Check project existence and compare revisions inside one read/write transaction. Malformed rows are isolated. Download named views separately using a JSON Blob. Names, searches, paths and notes can be private. This operation sends no project data over the network. No new package dependencies.

## Performance

A 2 MiB serialized book limit bounds read and write size. Restoring builds lookup sets from the current graph. Named view edits do not rewrite project source. See [measurements and environment](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation

- `src/core/persistence/views/schema.ts` (added)
- `src/core/persistence/views/actions.ts` (added)
- `src/core/persistence/views/store.ts` (added)
- `src/features/workspaces/views/WorkspaceViews.tsx` (added)
- `src/features/workspaces/views/ViewDialog.tsx` (added)
- `src/features/workspaces/views/ViewEditor.tsx` (added)
- `src/features/workspaces/views/ViewList.tsx` (added)
- `src/features/workspaces/views/useViewBook.ts` (added)
- `src/features/navigation/ExplorationBar.tsx` (changed)
- `src/features/navigation/useExplorer.ts` (changed)
- `src/app/App.tsx` (changed)

No files removed. See the [full change inventory](../release/CHANGES_07.md).

## Verification

Tests added in `src/test/workspaces/views.test.ts` and `tests/browser/workspace_checks.py`. The integrated browser entry point is `tests/browser/phase07.py`.

| Command | Result |
|---|---|
| `npx --no-install tsc --noEmit` | Passed |
| `npx --no-install vitest run` | 202 tests passed |
| `npm run build` | Passed |
| `python -B tests/browser/phase07.py` | Passed under Chromium with six axe checks |

## QA walkthrough and observed outcomes

Select main.ts, set radial layout, enter a filter, save notes and tags, rename and inspect the download. Reopen, test a version 1 record with a missing file, cancel deletion once and then confirm.

Creation, rename, reload, version 1 migration, stale selection notice, annotation edit, download and confirmed deletion passed. Quota and conflicting-revision failures preserved the stored view. The browser steps ran under automation. See the [manual checklist](../testing/MANUAL_QA.md).

## Acceptance

- [x] Named filter, layout, selection, notes and tag operations persist across reload.
- [x] Malformed data, stale targets, duplicate names and failed writes have tested outcomes.

## Limitations and recovery

Up to 100 case-sensitive names per project. View JSON is a review export with no import UI. Camera zoom, transient dialogs and path endpoints are outside the saved state. Renamed files are never guessed. See [compatibility and rollback](../architecture/ADR/007-phase-seven.md) and the [verification report](../release/PHASE_07_REPORT.md).
