# 063 - Personalization settings

Macro-phase 9 | COMPLETE | Required | Completed 2026-12-14

Related features and dependencies include 025-034, 055-060, 061-062. See [ADR 009](../architecture/ADR/009-phase-nine.md).

## Problem and user story

The app exposed a theme switch and graph preferences. A unified display reset, live color tracking and interface size choices were missing.

As a reader I want a legible interface and a predictable default layout across visits, with an easy way to restore defaults.

## Scope, behavior and states

Added dark, light and system color choices, three interface sizes, density, default layout, motion and shortcut controls with an independent personalization reset.

Validate enum and boolean choices on read. Fall back to the old theme where available and dark otherwise. Follow system listens for color changes. Motion defaults to the operating system. Reset restores the hierarchical layout and display defaults while keeping privacy settings and project data.

## Interfaces, storage and privacy

The existing repograph_preferences_v1 record in localStorage gains display fields. Older records work without them. The React shell applies document attributes and CSS. No project content or display values leave the browser.

## Accessibility and performance

Keyboard controls expose explicit labels. Contrast checks cover the tested light and dark screens. CSS handles size and motion changes without reanalysis. A named view can override the active layout without changing the default. See the [measured baseline and regression results](../testing/PERFORMANCE_BENCHMARKS.md) for project-level costs.

## Implementation files

- `src/features/settings/Personalization.tsx` (Added)
- `src/features/settings/display.ts` (Added)
- `src/features/settings/display.css` (Added)
- `src/features/settings/preferences.ts` (Changed)
- `src/features/settings/SettingsPrivacyModal.tsx` (Changed)
- `src/app/App.tsx` (Changed)
- `src/app/WorkspaceToolbar.tsx` (Changed)

No files removed. See the [full inventory](../release/CHANGES_09.md) for shared changes.

## Tests and verification

- `src/test/workflows/commands.test.ts` (Added)
- `tests/browser/welcome_checks.py` (Added)

`npm run verify` passed with 227 tests across 60 files. `python -B tests/browser/phase09.py` passed four workflows with eight axe scans. Both the setup and command results are in the [phase report](../release/PHASE_09_REPORT.md).

### Reproduction and observed result

Select system, emulate both colors, choose large, compact, radial and reduced motion. Disable the shortcut and reload. Check the saved values, reset and inspect the layout.

The root theme followed both media changes. Size, motion, density, radial layout and opt-out persisted. Reset restored hierarchical layout. The light settings screen passed axe.

### Acceptance

- [x] Invalid inputs fell back to supported choices.
- [x] System and reduced motion behavior passed.
- [x] Persistence and reset passed.

## Limitations and recovery

Canvas cards and some compact labels keep bounded dimensions. Storage restrictions can prevent retention. Reset display preferences to recover the defaults without clearing projects. See the [release procedure](../release/RELEASE_PROCESS.md) for build rollback.
