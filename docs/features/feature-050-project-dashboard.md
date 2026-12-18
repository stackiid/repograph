# 050 - Project dashboard

Macro-phase 7 | COMPLETE | Priority High | Verified 2026-12-13

Related features and dependencies include 003, 024, 051 and 052. See [ADR 007](../architecture/ADR/007-phase-seven.md).

## Problem and user story

The landing page listed saved projects with few details. As a returning reviewer I want to recognize the right analysis and reopen the right view without uploading the project again.

## Behavior and scope

Read and validate saved workspaces and companion records together. Order projects by save time. Count nodes, relationships and languages from the graph. Show analysis time separately from save time, source availability, cycle groups, unresolved local imports, parse errors, scanner candidates and named views. Exclude external packages from unresolved local counts.

## Interface and accessibility

Refresh shows progress. Empty storage offers instructions, access failure offers retry and offline mode preserves local actions. Open a project or named view from its card. Delete requires confirmation. The language strip is decorative and its counts appear as text. Buttons remain usable in the 375 px layout.

## Contracts, persistence and privacy

useCatalog reads IndexedDB. projectSummary derives values from validated SavedWorkspaceRecord data and has no writes. The dashboard joins the separate view book by ID. Missing books have no views. Invalid rows produce warnings while healthy projects remain available. This operation sends no project data over the network. No new package dependencies.

## Performance

One catalog read loads all saved graphs. Each card memoizes its summary by record. Folder filters in the explorer never change the dashboard counts. See [measurements and environment](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation

- `src/core/persistence/projectSummary.ts` (added)
- `src/features/workspaces/ProjectCard.tsx` (added)
- `src/features/workspaces/SavedProjects.tsx` (changed)
- `src/features/workspaces/useCatalog.ts` (added)
- `src/core/persistence/catalog.ts` (added)
- `src/features/project-import/LandingScreen.tsx` (changed)
- `src/features/workspaces/workspaces.css` (added)
- `src/app/App.tsx` (changed)

No files removed. See the [full change inventory](../release/CHANGES_07.md).

## Verification

Tests added in `src/test/workspaces/dashboard.test.ts` and `tests/browser/workspace_checks.py`. The integrated browser entry point is `tests/browser/phase07.py`.

| Command | Result |
|---|---|
| `npx --no-install tsc --noEmit` | Passed |
| `npx --no-install vitest run` | 202 tests passed |
| `npm run build` | Passed |
| `python -B tests/browser/phase07.py` | Passed under Chromium with six axe checks |

## QA walkthrough and observed outcomes

Save the three-file ZIP, reload and check that the card reports two TypeScript files, one Markdown file, one link, the date and one named view. Disconnect and reopen it. Check the mobile card for overflow.

The persisted three-file dashboard and mobile checks passed. The unit fixture also distinguished an external import from one unresolved local file and counted one cycle group. The browser steps ran under automation. See the [manual checklist](../testing/MANUAL_QA.md).

## Acceptance

- [x] Project counts and last analysis come from the validated record.
- [x] Saved view shortcuts survive reload. Empty, disconnected, damaged and unavailable storage are distinguishable.

## Limitations and recovery

Saved data only. Unsaved changes do not affect the dashboard. Browser connection events cannot guarantee reachability. Static findings can miss runtime dependencies or flag unused code incorrectly. See [compatibility and rollback](../architecture/ADR/007-phase-seven.md) and the [verification report](../release/PHASE_07_REPORT.md).
