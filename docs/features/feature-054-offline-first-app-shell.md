# 054 - Offline-first app shell

Macro-phase 7 | COMPLETE | Priority High | Verified 2026-12-13

Related features and dependencies include 004, 050 and 052. See [ADR 007](../architecture/ADR/007-phase-seven.md).

## Problem and user story

An already open page could analyze a local ZIP while disconnected. A cold offline launch had no dedicated app cache. As a traveler I want to open RepoGraph offline while retaining control over which app assets are stored.

## Behavior and scope

After Vite inlines the app, hash the final HTML and emit a sibling worker. Register on explicit request at the deployed folder. Verify HTML before caching, during activation, on a health check and before offline use. A valid new worker retires prior app generations in the same scope. Prefer the network for document navigation and use verified HTML for an outage.

## Interface and accessibility

Limits and privacy exposes checking, off, ready, damaged, error and unsupported states. Busy actions are disabled. Status and errors are announced. The user can update, repair or confirm removal. Cancelling removal leaves the cache in place.

## Contracts, persistence and privacy

Use ServiceWorker, Cache Storage, Web Crypto, MessageChannel and same-origin Fetch. The cache key includes the deployment scope and HTML SHA-256. Cache only index.html. Restrict navigation handling to the directory and its canonical index. No wildcard request caching, project data or IndexedDB migration. Leave other caches and unrelated registrations untouched. Installation and repair contact only the static host. No new package dependencies.

## Performance

One cached HTML asset per active scope after activation. Verification reads the complete file. Index size was 2,357,929 bytes and the companion worker 2,964 bytes in the tested build. See [measurements and environment](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation

- `src/features/offline/registration.ts` (added)
- `src/features/offline/shell.js` (added)
- `src/features/offline/OfflineSettings.tsx` (added)
- `vite.config.ts` (changed)
- `src/features/settings/SettingsPrivacyModal.tsx` (changed)

No files removed. See the [full change inventory](../release/CHANGES_07.md).

## Verification

Tests added in `tests/browser/offline_checks.py` and `tests/browser/phase07.py`. The integrated browser entry point is `tests/browser/phase07.py`.

| Command | Result |
|---|---|
| `npx --no-install tsc --noEmit` | Passed |
| `npx --no-install vitest run` | 202 tests passed |
| `npm run build` | Passed |
| `python -B tests/browser/phase07.py` | Passed under Chromium with six axe checks |

## QA walkthrough and observed outcomes

Serve dist at /repograph/. Enable offline launch, save a project, go offline and open it in a fresh tab. Inject a bad deployment and then a valid replacement. Corrupt the cached copy, reconnect, repair and clear it. Inspect other origin data.

Chromium installed the verified single-asset cache, reopened a project offline, rejected a bad install, activated the next build, rejected damaged bytes with a 503 response and repaired them. Clearing removed only the scoped app files and registration. The browser steps ran under automation. See the [manual checklist](../testing/MANUAL_QA.md).

## Acceptance

- [x] Static subpath, first opt-in, offline navigation, rejected update, valid upgrade and stale data checks passed.
- [x] Confirmed cleanup kept the unrelated cache and saved workspace.

## Limitations and recovery

Requires HTTPS or a trustworthy localhost origin, a prior online installation, browser support and two matching deployed files. Query-string navigation and GitHub import need a network. Removing or evicting the cache prevents subsequent offline launch. An altered static HTML response fails verification. See [compatibility and rollback](../architecture/ADR/007-phase-seven.md) and the [verification report](../release/PHASE_07_REPORT.md).
