# 067 - User-defined analysis profiles

Macro-phase 9 | COMPLETE | Required | Completed 2026-12-14

Related features and dependencies include 009-024, 055-060, 061. See [ADR 009](../architecture/ADR/009-phase-nine.md).

## Problem and user story

Analysis metrics and scanner findings were available without reusable local review presets.

As a reviewer I want to apply the same thresholds to different projects and exchange the rules without exporting source.

## Scope, behavior and states

Added local profile creation, update, rename, deletion, validated import and download. Evaluate frontend JSX, fan-out, cycles, line count, branch evidence and selected secret-pattern families, optionally within a directory.

Validate a draft before saving or running it. Select by canonical folder prefix, compare strictly above each ceiling and sort by file, line and reason. Evaluate recorded project facts independently of visible filters. Missing metrics reduce coverage. Invalid imports retain the previous draft and deletion needs confirmation.

## Interfaces, storage and privacy

A revision-checked localStorage collection holds up to 24 presets. A single JSON import is limited to 16 KiB. Migrate version 1 limits to version 2 defaults and reject duplicate keys or unsupported rules. Imported drafts require Save. Download includes settings and any entered folder or name. It excludes source and findings.

## Accessibility and performance

Labeled controls and visible validation allow keyboard correction. Processing uses in-memory evidence without a second parse. Clear Local Data also removes the profile collection. See the [measured baseline and regression results](../testing/PERFORMANCE_BENCHMARKS.md) for project-level costs.

## Implementation files

- `src/core/profiles/schema.ts` (Added)
- `src/core/profiles/evaluate.ts` (Added)
- `src/core/profiles/storage.ts` (Added)
- `src/features/profiles/ProfileFields.tsx` (Added)
- `src/features/profiles/ProfilesPanel.tsx` (Added)
- `src/features/profiles/profiles.css` (Added)
- `src/core/persistence/indexedDbStore.ts` (Changed)

No files removed. See the [full inventory](../release/CHANGES_09.md) for shared changes.

## Tests and verification

- `src/test/workflows/profiles.test.ts` (Added)
- `tests/browser/profile_checks.py` (Added)

`npm run verify` passed with 227 tests across 60 files. `python -B tests/browser/phase09.py` passed four workflows with eight axe scans. Both the setup and command results are in the [phase report](../release/PHASE_09_REPORT.md).

### Reproduction and observed result

Save a zero fan-out limit, rename and run. Export the preset, reload and select it. Delete it, import the export, try a newer invalid version and then save. Clear Local Data.

One outgoing link exceeded zero. The profile survived reload. The JSON was version 2 and omitted file evidence. Invalid input preserved the draft. Migration, quota handling, stable results under reversed node order and clearing passed.

### Acceptance

- [x] CRUD and recovery passed.
- [x] Validation, migration and JSON round trip passed.
- [x] All four review areas gave deterministic results.

## Limitations and recovery

The review inherits false positives and omissions in the underlying scanner and parser. It does not rescan excluded content. Concurrent localStorage writes lack a transactional lock. Export the draft and reopen after a conflict. See the [release procedure](../release/RELEASE_PROCESS.md) for build rollback.
