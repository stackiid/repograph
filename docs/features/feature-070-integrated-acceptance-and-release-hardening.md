# 070 - Integrated acceptance and release hardening

Macro-phase 10 | COMPLETE | Required | Completed 2026-12-14

Dependencies are Features 001 through 069 and the Phase 6.1 PNG extension. See [ADR 010](../architecture/ADR/010-integrated-release.md) and the [implementation plan](../release/PHASE_10_PLAN.md).

## Problem and user stories

The previous release passed its original suites. Its CI browser check focused on Phase 9. It accepted contradictory relationships with plausible totals. Two tabs could silently overwrite a project, and certain names could suggest that missing source was available.

As a user I need an older tab to preserve my latest save. As a reviewer I need evidence to agree with the links in an imported graph. As a maintainer I need a clean extraction to pass the same checks as the development tree.

## Scope and behavior

- Keep the dashboard empty state, import progress and cancellation behavior. Wait for completion before reporting a save. Reject a stale save with an alert and keep export available. Declining replacement keeps the local source. Unsupported storage still reports an error.
- Require unique directed file pairs and unique evidence IDs. Derive confidence and the set of available kinds from actual statements and check the priority of the primary kind. Reject unsupported evidence on a resolved edge. Show an import error for inconsistencies and allow recovery.
- Keep source actions disabled or absent when actual text is unavailable. A name shared with an object prototype does not provide text.
- Require all eleven production suites, mandatory accessibility results, benchmark budgets and complete source evidence before handoff. Publishing and changes to parser coverage are outside this phase.

## Contracts and implementation

The importer and restore path call `src/core/contracts/relationshipIntegrity.ts` through the common validator. The linker uses the same priority order. Sets give a linear pass over edges and statements for a fixed number of possible kinds. Valid legacy graphs migrate in memory to 1.2.0. The portable container is unchanged.

React passes the last opened or confirmed save time to `src/core/persistence/workspaceCommit.ts`. An IndexedDB readwrite transaction compares the row before committing. A first write requires absence. An update advances time even under a clock adjustment. Abort preserves the existing row. No database upgrade is required. The source viewer and command palette share source lookup. The [file inventory](../release/CHANGES_10.md) lists every addition and edit. No files were removed.

## Privacy, accessibility and performance

No runtime packages, new remote requests, telemetry or source-sharing defaults were introduced. A strict offline keyboard round trip observed one HTTP GET for the local page and no later HTTP requests. The default JSON omitted bodies and snippets. Explicitly retained local source remains private to the origin, subject to browser storage access.

Keyboard tests exercise dialog order, errors, unavailable commands, table navigation, focus return and file downloads. The virtual reader and axe checks supplement [review of rendered screens](../testing/MANUAL_QA.md). At 800 files the primary run measured 60.2 ms for median save and 83.3 ms for median JSON. See [measurements](../testing/PERFORMANCE_BENCHMARKS.md) for timing boundaries.

## Tests and results

- `src/test/release/integrity.test.ts` adds nine checks covering malformed, migrated and source-free graphs. All passed in `npm test`.
- `tests/browser/phase10.py` combines competing saves, an offline legacy round trip and tablet source availability. All three passed with zero reported axe violations.
- `tests/browser/previous_release.py` opens an actual Phase 9 workspace in Phase 10. `tests/browser/archive_parity.py` compares updated and fresh archives. `tests/release/test_archive.py` exercises five packaging cases.
- The [verification table](../release/PHASE_10_REPORT.md) records exact invocations, failures before correction, reruns and outcomes. The [acceptance matrix](../testing/FINAL_ACCEPTANCE.md) maps earlier features to suites.

## Acceptance

- [x] Confirm all 70 feature records, contracts, implementation paths, tests and registry evidence plus PNG.
- [x] Pass type, lint, unit, integration, browser, accessibility, security, privacy, recovery and performance checks.
- [x] Test export consumers, legacy import, same-origin upgrade, offline recovery and the Pages subpath.
- [x] Review dependencies, licenses, docs and the full diff. Specify supported capabilities and exclusions.
- [x] Validate the source archive and clean reproduction before handoff.

## Recovery and limits

Export unsaved work privately before reloading after a conflict. Recover a rejected import from a trusted backup. See [rollback](../release/RELEASE_PROCESS.md). No merge is attempted. Consistency cannot establish that evidence came from real source. Existing static heuristics may flag unused candidates and miss runtime edges. Browser differences, remaining privacy risks and licensing constraints are detailed in [known limitations](../release/KNOWN_LIMITATIONS.md).
