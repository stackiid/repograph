# 062 - Onboarding and isolated demo

Macro-phase 9 | COMPLETE | Required | Completed 2026-12-14

Related features and dependencies include 005-008, 050-054, 061, 063. See [ADR 009](../architecture/ADR/009-phase-nine.md).

## Problem and user story

Bundled examples were available without a resumable introduction to local data handling.

As a first-time visitor I want to try a sample without mixing it into the project I import next.

## Scope, behavior and states

Added three inline steps covering import, evidence and local saving. Users can skip, resume, finish, restart or reset from settings. Try isolated demo starts a labeled sample through the normal analyzer.

Read the bounded step on landing. Invalid progress returns to step one. Guide actions only update progress. Import Another releases the active session. The demo uses a separate project identity. The ordinary import progress, cancel, error and retry paths apply.

## Interfaces, storage and privacy

The guide accepts steps 0 to 2, skipped or done in repograph_preferences_v1. The bundled sample needs no network request. No automatic workspace save occurs. Explicit Save may include demo source in IndexedDB.

## Accessibility and performance

A labeled region and native buttons allow keyboard navigation without a blocking tour. The mobile example has an accessible name and keyboard scrolling. No sample is analyzed just to show the guide. See the [measured baseline and regression results](../testing/PERFORMANCE_BENCHMARKS.md) for project-level costs.

## Implementation files

- `src/features/onboarding/FirstUse.tsx` (Added)
- `src/features/project-import/LandingScreen.tsx` (Changed)
- `src/features/project-import/LandingHeader.tsx` (Changed)
- `src/features/demo/DemoPreview.tsx` (Changed)
- `src/features/settings/SettingsPrivacyModal.tsx` (Changed)

No files removed. See the [full inventory](../release/CHANGES_09.md) for shared changes.

## Tests and verification

- `src/test/workflows/commands.test.ts` (Added)
- `tests/browser/welcome_checks.py` (Added)

`npm run verify` passed with 227 tests across 60 files. `python -B tests/browser/phase09.py` passed four workflows with eight axe scans. Both the setup and command results are in the [phase report](../release/PHASE_09_REPORT.md).

### Reproduction and observed result

Advance and reload, skip, restart and finish. Reset the guide. At 375 pixels try the demo, then Import Another. Check the workspace count and export a fresh three-file project.

Progress survived reload and reset correctly. The DEMO label appeared. IndexedDB held zero workspaces after leaving and the next JSON contained three real files and no sample identity.

### Acceptance

- [x] Guide transitions and persistence passed.
- [x] Demo left no implicit saved workspace.
- [x] Fresh import and mobile accessibility passed.

## Limitations and recovery

Clearing local preferences restarts onboarding. Explicitly saved samples remain local until deleted. Use storage management to remove them. See the [release procedure](../release/RELEASE_PROCESS.md) for build rollback.
