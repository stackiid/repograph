# 002 - Feature-based architecture

| Macro-phase | Status | Priority | Dependencies | Completed |
|---|---|---|---|---|
| 1 | COMPLETE | Required for Phase 1 | 001 | 2026-12-12 |

## Problem and user story

App, LandingScreen, LeftSidebar, RightInspector and the modal collection combined independent workflows. As a contributor, I want to change one panel or analysis step without changing other workflows.

## Required behavior and implementation

Separated application composition, import controller, panels, drawers, dialogs, status bar and toolbar. Split analysis stages, exports and domain records. Retained compatibility barrels, existing graph algorithms and libraries.

## User experience and failure states

Landing and workspace share settings. Search has empty and matched views. Dialogs restore focus. Mobile drawers dismiss with Escape. Import failures and cancellation return to a usable landing page.

## Data, boundaries and compatibility

React props carry graph data, selected IDs and callbacks. Core and workers have no feature imports. The application owns the canonical graph. Views are derived without mutating it. Existing App, modal and exporter paths still resolve.

## Dependencies, privacy, accessibility and performance

React, React Flow, Vite and Tailwind remain in place. Removed external fonts. A reusable dialog hook handles focus and Escape. The worker adds bundle cost and keeps ZIP imports off the main UI when available. See the [resource and network inventory](../architecture/SECURITY_AND_PRIVACY.md) and [measured workloads](../testing/PERFORMANCE_BENCHMARKS.md). Core processing remains in the browser. The release adds no product dependencies.

## Added or changed files

- `src/app/App.tsx`
- `src/app/WorkspaceToolbar.tsx`
- `src/app/WorkspaceStatusBar.tsx`
- `src/features/project-import/useProjectImport.ts`
- `src/features/graph-explorer/LeftSidebar.tsx`
- `src/features/inspector/RightInspector.tsx`
- `src/features/modals/WorkspaceModals.tsx`
- `src/shared/hooks/useDialogFocus.ts`
- `tests/architecture.mjs`

No supplied file was removed. The [change inventory](../release/CHANGES.md) distinguishes additions from edits.

## Tests and observed results

tests/architecture.mjs and tests/browser/phase01.py. Resolved imports across 91 production modules with no static import cycles including type imports or prohibited dependencies. Browser checks followed the full workflow, including the keyboard table and drawer.

The following checks exited 0 in the working tree.

```sh
npx --no-install tsc --noEmit
npx --no-install vitest run
node tests/architecture.mjs
python tests/verify_release.py
npm run build
CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python tests/browser/phase01.py
```

The full suite passed 69 tests in seven files. The architecture check covered 91 production modules. The registry check covered 70 feature IDs. The build produced one HTML file. Chromium passed the interaction scenarios and both targeted accessibility scans. See [phase verification](../release/PHASE_01_REPORT.md) for command scope and earlier failures.

## Reproduction and QA

Open the Files, Code, Path and Health panels. Open a source dialog, dismiss it, and resize through tablet and mobile widths. The panels switched correctly and source focus returned. The [QA record](../testing/MANUAL_QA.md) distinguishes visual inspection from automated interactions.

## Acceptance

- [x] Feature-specific components and pure domain stages
- [x] Preserved public entry points and dependency direction
- [x] Strict build, browser workflows and original tests pass

## Limits, non-goals and recovery

Static import analysis cannot establish every interaction or lazy runtime condition. The app still coordinates workspace-level state. The full ownership map lists the feature modules. The scope ends at the Phase 1 acceptance conditions. For rollback, export needed workspaces first and retain original repository archives. Restore the prior source and lockfile as a unit. No destructive database migration is required. See [decision 001](../architecture/ADR/001-phase-one.md) and the [feature registry](PHASE_STATUS.md).
