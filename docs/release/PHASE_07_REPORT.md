# RepoGraph Phase 7 verification

13 December 2026 | Workspaces, persistence, incremental analysis and offline support

## 1. Macro-phase summary

**COMPLETE for Features 050 through 054.** RepoGraph now opens saved projects and annotated views from a dashboard, recovers a local view draft, manages browser storage, analyzes replacement ZIPs and launches offline after opt-in. The accepted Phase 6.1 release was the input. Its SHA-256 was `2d31ddd50e3ed6d03951d63c435448fc4ba6a942b63fc52ae29fecd34706c57c`. All 446 source files matched the starting tree. No new packages were added.

## 2. Feature-by-feature results

### 050 | Project dashboard | COMPLETE

The landing page listed saved projects with few details. Read and validate saved workspaces and companion records together. Order projects by save time. Count nodes, relationships and languages from the graph. Show analysis time separately from save time, source availability, cycle groups, unresolved local imports, parse errors, scanner candidates and named views. Exclude external packages from unresolved local counts.

This lets a reviewer resume work from saved evidence.

Implementation includes `src/core/persistence/projectSummary.ts`, `src/features/workspaces/ProjectCard.tsx`, `src/features/workspaces/SavedProjects.tsx`. See the [full source and QA record](../features/feature-050-project-dashboard.md).

Tests in `src/test/workspaces/dashboard.test.ts` and `tests/browser/workspace_checks.py` passed. The persisted three-file dashboard and mobile checks passed. The unit fixture also distinguished an external import from one unresolved local file and counted one cycle group.

Saved data only. Unsaved changes do not affect the dashboard. Browser connection events cannot guarantee reachability. Static findings can miss runtime dependencies or flag unused code incorrectly.

### 051 | Saved views and annotations | COMPLETE

Save retained a graph and navigation history. A reviewer could not name and annotate several filtered views of one project. Capture the manual filters, grouping, layout and selected file or edge. Normalize comma-separated tags. Create, open, edit, rename, explicitly recapture, delete or export named views. Preserve captured graph settings during a notes-only edit. On restore, remove stale targets and report the skipped references.

This preserves review context through reloads and revisions.

Implementation includes `src/core/persistence/views/schema.ts`, `src/core/persistence/views/actions.ts`, `src/core/persistence/views/store.ts`. See the [full source and QA record](../features/feature-051-saved-views-and-annotations.md).

Tests in `src/test/workspaces/views.test.ts` and `tests/browser/workspace_checks.py` passed. Creation, rename, reload, version 1 migration, stale selection notice, annotation edit, download and confirmed deletion passed. Quota and conflicting-revision failures preserved the stored view.

Up to 100 case-sensitive names per project. View JSON is a review export with no import UI. Camera zoom, transient dialogs and path endpoints are outside the saved state. Renamed files are never guessed.

### 052 | Storage manager and recovery | COMPLETE

Explicit save and clear existed, with no usage panel, individual damaged row cleanup or recoverable view draft. Show the estimated project and view payload separately from site-wide usage and quota. Let users download analysis without source or export named views. Revalidate damaged rows before deleting them. Confirm destructive actions. Optional recovery saves one draft for the current project after 750 ms of inactivity.

Users can recover a view and free space without clearing healthy projects.

Implementation includes `src/core/persistence/database.ts`, `src/core/persistence/catalog.ts`, `src/core/persistence/indexedDbStore.ts`. See the [full source and QA record](../features/feature-052-storage-manager-and-recovery.md).

Tests in `src/test/workspaces/storage.test.ts` and `tests/browser/workspace_checks.py` passed. Draft text and circular layout were recovered after reload. Denied storage, simulated quota and transaction abort produced errors. Healthy records survived damaged-row removal. The downloaded analysis had an empty source dictionary.

Estimates exclude damaged payloads and database overhead. No permanent storage guarantee. Browser eviction and private sessions can lose data. A draft must commit before closing. Save revised graphs explicitly. Damaged projects require a good backup or reimport.

### 053 | Incremental analysis | COMPLETE

Every ZIP import started an independent analysis and created a new project identity. Validate and extract the entire revision. Check cached generation, analysis options, configuration and parser output checksums. Require an exact path, language, adapter, fingerprint and source match. Clone reusable results. Reparse changed, renamed and previously fatal inputs. Drop removed entries. Rebuild all resolution, references, flows, cycles, metrics and findings. Commit after graph validation and carry forward the project ID, name and rules.

This reduces repeated parser work while retaining full dependency analysis.

Implementation includes `src/core/analysis/incremental/parserSession.ts`, `src/core/analysis/incremental/update.ts`, `src/core/analysis/analysisInput.ts`. See the [full source and QA record](../features/feature-053-incremental-analysis.md).

Tests in `src/test/workspaces/incremental.test.ts` and `tests/browser/incremental_checks.py` and `tests/browser/incremental_benchmark.py` passed. Added, removed, renamed and changed files, configuration changes, multiple languages, syntax failure, changed dependencies, corrupted cache and cancellation passed. All nine benchmark graph comparisons matched after removing only identity and timing data.

Requires a complete local ZIP. Reopening the project starts cold. Existing static-analysis limitations apply. A matching parser result cannot reveal dynamic imports missing from a full analysis. Hash equality alone never authorizes reuse.

### 054 | Offline-first app shell | COMPLETE

An already open page could analyze a local ZIP while disconnected. A cold offline launch had no dedicated app cache. After Vite inlines the app, hash the final HTML and emit a sibling worker. Register on explicit request at the deployed folder. Verify HTML before caching, during activation, on a health check and before offline use. A valid new worker retires prior app generations in the same scope. Prefer the network for document navigation and use verified HTML for an outage.

A saved project can now be opened from a fresh tab without a network connection.

Implementation includes `src/features/offline/registration.ts`, `src/features/offline/shell.js`, `src/features/offline/OfflineSettings.tsx`. See the [full source and QA record](../features/feature-054-offline-first-app-shell.md).

Tests in `tests/browser/offline_checks.py` and `tests/browser/phase07.py` passed. Chromium installed the verified single-asset cache, reopened a project offline, rejected a bad install, activated the next build, rejected damaged bytes with a 503 response and repaired them. Clearing removed only the scoped app files and registration.

Requires HTTPS or a trustworthy localhost origin, a prior online installation, browser support and two matching deployed files. Query-string navigation and GitHub import need a network. Removing or evicting the cache prevents subsequent offline launch. An altered static HTML response fails verification.

## 3. Engineering quality review

- **Architecture and types.** Separate core modules own summary derivation, transaction completion, view validation, migration, cache invalidation and revision identity. React components handle display and interaction. TypeScript passed. The architecture check examined 267 production modules for boundaries and cycles.
- **Compatibility.** The database remains at version 1. Array keys distinguish versioned view records from the graph's string key. Graph schema 1.2.0, navigation, worker protocol 1 and the existing PNG, JSON and .repograph formats remain supported. Projects without a view record open normally.
- **Performance.** On a synthetic 800-file TypeScript chain, one changed file reused 799 parser results. Median internal analysis took 404.3 ms for the update and 571.6 ms for a fresh import. All nine comparisons at 20, 200 and 800 files matched apart from IDs, timestamps and timings. Timings reflect this machine and worker warmup. See [benchmark methods and data](../testing/PERFORMANCE_BENCHMARKS.md).
- **Usability and accessibility.** Named views use labeled fields, keyboard controls, focus-managed dialogs and live status. Automated checks covered responsive dashboard and dialog layouts, recovery, refusal of destructive confirmations and six new axe scans. Across the eight suites, all 31 scans returned zero violations for the tested WCAG 2.0 and 2.1 A/AA rules. This was Chromium automation with a reviewed dashboard screenshot. Physical device and screen-reader testing were not performed.
- **Privacy and networking.** Saving a workspace stores available source locally. The optional recovery draft writes view data only. Notes, tags and paths may be sensitive. No project data is sent by these features. The separate opt-in worker requests same-origin static assets and caches only verified index.html. Serve both build products together over HTTPS or localhost. A local static subpath simulated Pages hosting. No public deployment was made.

## 4. Verification table

Checks used Node 24.24.0, npm 11.21.3, Vite 7.3.2, Vitest 4.1.12, Python 3.12.16, Playwright 1.62.0, Chromium 158.0.8127.0 and axe-core 4.10.3 on Linux x86-64. Commands run from the project root use the browser and reference consumers configured as in [test strategy](../testing/TEST_STRATEGY.md). The unchanged Phase 6.1 baseline passed schema, type, unit, architecture, production build and Phase 1 browser checks. No baseline failures required an exception.

| Command | Ran | Exit and observed result |
|---|---|---|
| `python -B tests/verify_release.py ../RepoGraph_Phase_6.1_Verified.zip` | Yes, baseline | 0, 446 identical files |
| `node tests/graph_schema.mjs` | Yes | 0, 22 definitions |
| `npx --no-install tsc --noEmit` | Yes | 0, no type errors |
| `npx --no-install vitest run src/test/workspaces` | Yes | 0, 12 tests across four files |
| `npx --no-install vitest run` | Yes | 0, 202 tests in 50 files, up from 190 in 46 |
| `node tests/architecture.mjs` | Yes | 0, 267 production modules, no import cycles or boundary violations |
| `npm run build` | Yes | 0, 478 modules, HTML 2,357,929 bytes and worker 2,964 bytes |
| `python -B tests/browser/phase01.py` | Yes | 0, import, graph, snapshots, storage failures and local workflows |
| `python -B tests/browser/phase02.py` | Yes | 0, language analysis, calls and source jumps |
| `python -B tests/browser/phase03.py` | Yes | 0, metrics, rules and recovery |
| `python -B tests/browser/phase04.py` | Yes | 0, layouts, filtering, path, keyboard and saved navigation |
| `python -B tests/browser/phase05.py` | Yes | 0, source, impact, search and comparison |
| `python -B tests/browser/phase06.py` | Yes | 0, diagrams, CSV, Markdown, PDF, snapshots and independent readers |
| `python -B tests/browser/phase061.py` | Yes | 0, PNG 4K, 8K, 12K and 16K, offline, cancellation and responsive dialogs |
| `python -B tests/browser/phase07.py` | Yes | 0, dashboard, saved views, recovery, worker parity and scoped offline lifecycle |
| `python -B tests/browser/benchmark.py` | Yes | 0, nine full workflows |
| `python -B tests/browser/incremental_benchmark.py` | Yes | 0, nine paired comparisons |
| `python -B tests/verify_release.py ../RepoGraph_Phase_7_Verified.zip` | Yes | 0, 70 documents, registry, links, CRCs and 484 matching files |
| Lint | Not run | No lint command configured in this project |

Intermediate implementation checks caught a JSX portal error and an unused import. Both were fixed. An ambiguous test selector for draft notes was replaced by the labeled textbox. Offline lifecycle checks exposed unreliable update detection and repair when the browser retained an old registration. The update action now requests a worker update explicitly and repair fetches and verifies fresh bytes. The test server prevents same-second HTTP timestamp collisions across simulated deployments. After a further edit, the draft status now shows pending until the new write commits. The new test reloaded the latest edit and checked that a quota failure stopped autosave. The reruns passed.

## 5. Regression report

The local test server and fresh contexts exercised ZIP rejection and import, analysis and cancellation, graph and table selection, file and code filters, dependency paths, source evidence, architecture rules, comparison, save and reload, all previous export families, snapshot reimport, local deletion and clearing. The tests included a 16,384 by 10,150 PNG with signature, CRC and row checks. A new tab used the worker while offline. A damaged update left the old cache available. Clearing the app cache preserved the project and an unrelated origin cache.

## 6. Documentation and registry

Updated the five feature records, [index](../features/FEATURE_INDEX.md), [registry](../features/PHASE_STATUS.md), README, changelog, contracts, architecture, [ADR 007](../architecture/ADR/007-phase-seven.md), benchmarks, test strategy, QA and release process. The registry records 54 completed numbered features and the Phase 6.1 addendum. The [execution plan](PHASE_07_PLAN.md) and [complete file inventory](CHANGES_07.md) accompany this report.

## 7. Artifact

RepoGraph_Phase_7_Verified.zip contains a single RepoGraph directory with 484 files. There are 38 additions and 33 changes. All other 413 files are byte-identical to Phase 6.1. No input file was removed. Source, tests, documentation, configuration, lockfile and Pages workflow are included. The archive verifier checked CRCs, unique safe member names, path traversal, symlinks, exclusions and file-for-file equality. Dependencies, build output, local settings, logs, temporary files, caches, repository metadata and private fixtures are excluded. Run `npm ci --legacy-peer-deps` followed by `npm run build` to generate the two deployment files.

## 8. Remaining work

No open acceptance criteria for Features 050 through 054. Browser quota and persistence depend on the profile. Automated browser evidence is limited to Chromium and local hosting. Use project backups, keep view JSON private and explicitly save graph changes. Performance numbers are synthetic. No live hosting, cross-browser certification or physical assistive technology assessment is claimed.

## 9. Next macro-phase

Phase 8 covers Features 055 through 060, including privacy, security, dependencies, accessibility, performance and diagnostics. Its starting point is the verified Phase 7 build, network boundaries, migration fixtures and measurements. Work stops here pending explicit authorization.
