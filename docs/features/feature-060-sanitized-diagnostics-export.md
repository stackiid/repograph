# 060 - Sanitized diagnostics export

Macro-phase 8. Status COMPLETE. Required for this release. Completed 2026-12-13. Related features and dependencies include 004, 043, 055, 056, 059.

## Problem and user story

Support requests should not require an entire workspace or an exception with source and paths.

I can inspect the exact support JSON, cancel it or explicitly approve one download, including after a failed import.

## Before this change

Project snapshots and analysis errors were available but there was no separate reviewed support file.

## Scope and implemented behavior

Settings and Diagnostics offer a versioned scalar-only report with API availability, counts, timings and issue categories. Review, approval and download are separate actions.

Construct a new object from known numeric and boolean values and fixed text. Group issues by known stage and severity. Freeze the preview string, require approval, send the identical bytes to the local download helper and reset consent.

## Interaction and recovery states

An absent project yields null counts and optional last failure. Opening review moves focus to JSON. Download starts disabled. Cancel removes the preview. A failure offers safe retry text. Success reports a browser download request.

## Contracts and persistence

repograph-diagnostics.json uses format version 1 with appVersion phase-8 and graphSchema 1.2.0. See [the exact field set](../contracts/FORMATS.md).

Consent, preview and failure counters stay in memory. A file is written only by browser download. No project import or migration path.

## Runtime boundaries

Feature detection, WeakMap, JSON, Blob and the existing browser download helper.

No upload, automatic report, URL submission or external contact.

No free-form strings from the project, paths, source, notes, stack traces, user agents, identifiers or raw failure messages. Counts and capabilities may still describe the environment.

## Accessibility and cost

A labelled scrollable preview, explicit checkbox, live status, alert and restored focus support keyboard review.

Groups a fixed set of stages, counts parse failures in one node pass and avoids serializing the source dictionary.

## Implementation files

- `src/core/diagnostics/report.ts` (Added)
- `src/features/diagnostics/ReportReview.tsx` (Added)
- `src/core/diagnostics/issues.ts` (Added)
- `src/core/diagnostics/capabilities.ts` (Added)
- `src/core/contracts/release.ts` (Added)
- `src/features/diagnostics/review.css` (Added)
- `src/features/performance/PerformanceDialog.tsx` (Added)
- `src/features/settings/SettingsPrivacyModal.tsx` (Changed)
- `src/features/project-import/useProjectImport.ts` (Changed)
- `src/features/project-import/UpdateZip.tsx` (Changed)
- `src/features/export/useExport.ts` (Changed)
- `src/app/App.tsx` (Changed)

No source files were removed. See [the full inventory](../release/CHANGES_08.md) for shared changes.

## Tests and outcomes

- `src/test/trust/diagnostics.test.ts` (Added)
- `tests/browser/diagnostics_checks.py` (Added)
- `tests/browser/phase08.py` (Added)

`python -B tests/browser/phase08.py` exited 0. The privacy, scanner, keyboard, virtual-reader and diagnostics scenarios passed. `npx --no-install vitest run` exited 0 with 214 tests across 55 files. The [release report](../release/PHASE_08_REPORT.md) records setup, other commands and outcomes.

## QA steps and observations

Trigger a bad archive and a failed revision. Inspect the report, approve then cancel. No download occurred. Start a new review and approve. The single downloaded file matched the displayed UTF-8 text byte for byte.

## Acceptance criteria

- [x] Review before one-time approval and exact-byte download
- [x] Hostile metadata, path, token and raw error redaction
- [x] Empty or failed import, reset, mobile reflow and accessibility checks

## Limits, interpretation and recovery

API presence cannot guarantee permission. Browser policies determine whether the file reaches disk. Users still control sharing. Aggregates can conceal causes or suggest a project size. Raw error detail is intentionally unavailable.

Cancel to discard. Reopen to regenerate with current data. Check browser permissions and reapprove after a download error.

See [ADR 008](../architecture/ADR/008-phase-eight.md), [test instructions](../testing/TEST_STRATEGY.md) and the [feature index](FEATURE_INDEX.md).
