# 055 - Privacy and network transparency

Macro-phase 8. Status COMPLETE. Required for this release. Completed 2026-12-13. Related features and dependencies include 005, 008, 054.

## Problem and user story

A developer working on private code needs to know which actions can contact an external host.

I can inspect destinations before use, work on a ZIP locally and turn off public actions during an import.

## Before this change

Public import had a preference gate. The existing local build bundled icons, but links, fallback navigation, worker controls and pending requests needed a consistent policy.

## Scope and implemented behavior

Settings now lists requests and storage. Strict mode cancels active public jobs, blocks new submissions and removes outbound navigation. It disables manual offline downloads while keeping cache removal available.

Parse repository identifiers, encode path segments, allow only the two HTTPS origins, reject redirects and omit credentials and referrers. Gate both UI and submit logic. Abort the pending public request on a strict-mode change.

## Interaction and recovery states

The status explains each mode. Import progress can be cancelled. Missing repositories offer ZIP recovery only when allowed. Local input remains available offline. Unsupported worker controls explain availability.

## Contracts and persistence

The public client accepts a URL and AbortSignal. The hook owns job lifetime. Settings receives the strict boolean and callback.

Reuses the origin preference. No graph or workspace migration.

## Runtime boundaries

Fetch, AbortSignal, URL, Web Storage, Cache Storage and service workers where available.

Only explicit public requests reach api.github.com and raw.githubusercontent.com. GitHub and React Flow links navigate on user action. The [inventory](../architecture/SECURITY_AND_PRIVACY.md) covers paths, headers, static assets and storage.

No local file or analysis result is a public request body. Cancellation cannot retract an earlier request.

## Accessibility and cost

A labelled checkbox, disclosure and live status expose restrictions. Removed links leave the focus order.

One metadata GET, one tree GET and up to 260 file requests with eight concurrent. The local benchmark observed the initial document request alone.

## Implementation files

- `src/core/privacy/network.ts` (Added)
- `src/features/privacy/NetworkSettings.tsx` (Added)
- `src/core/archive/githubFetcher.ts` (Changed)
- `src/features/project-import/GitHubImportForm.tsx` (Changed)
- `src/features/project-import/LandingHeader.tsx` (Changed)
- `src/features/project-import/LandingScreen.tsx` (Changed)
- `src/features/project-import/useProjectImport.ts` (Changed)
- `src/features/settings/SettingsPrivacyModal.tsx` (Changed)
- `src/features/offline/OfflineSettings.tsx` (Changed)
- `src/features/graph-explorer/GraphCanvas.tsx` (Changed)

No source files were removed. See [the full inventory](../release/CHANGES_08.md) for shared changes.

## Tests and outcomes

- `src/test/trust/privacy.test.ts` (Added)
- `tests/browser/privacy_checks.py` (Added)
- `tests/browser/phase08.py` (Added)

`python -B tests/browser/phase08.py` exited 0. The privacy, scanner, keyboard, virtual-reader and diagnostics scenarios passed. `npx --no-install vitest run` exited 0 with 214 tests across 55 files. The [release report](../release/PHASE_08_REPORT.md) records setup, other commands and outcomes.

## QA steps and observations

Inspect Requests and storage, import a local ZIP and save. Try a synthetic public import, then enable strict mode during a paused request. Interception confirmed three expected GETs on success and no new external request after activation.

## Acceptance criteria

- [x] Local import, Save and analysis without an external request
- [x] Strict-mode reload, forced submission, missing repository, navigation and abort
- [x] In-app disclosure and network and storage inventory

## Limits, interpretation and recovery

An installed browser worker can contact the same host for routine maintenance. Tests used intercepted public responses. Live GitHub service availability was outside scope. Network observations apply to the tested app and origin. Extensions and hosting infrastructure are separate.

Use a local ZIP on public fetch failure. Unregister the offline cache separately. Toggle strict mode off only when optional networking is wanted.

See [ADR 008](../architecture/ADR/008-phase-eight.md), [test instructions](../testing/TEST_STRATEGY.md) and the [feature index](FEATURE_INDEX.md).
