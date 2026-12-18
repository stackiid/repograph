# RepoGraph Phase 8 verification

13 December 2026 • Features 055 to 060 • Release phase-8

## 1. Macro-phase summary

**COMPLETE for Phase 8.** Privacy, security, dependencies, accessibility, performance and diagnostics. The accepted Phase 7 archive matched all 484 baseline files. The new release covers Features 001 to 060 plus the Phase 6.1 PNG addition. No Phase 9 work was started.

Open Limits and privacy to review requests, control public access or exclude scanner paths. In a project, open Diagnostics to read local timings. Choose Review diagnostics, inspect the displayed JSON and approve a single download. Canceling does not download anything.

## 2. Feature-by-feature results

### 055 [Privacy and network transparency](../features/feature-055-privacy-and-network-transparency.md)

**COMPLETE.** Public import had a preference gate. The existing local build bundled icons, but links, fallback navigation, worker controls and pending requests needed a consistent policy. Settings now lists requests and storage. Strict mode cancels active public jobs, blocks new submissions and removes outbound navigation. It disables manual offline downloads while keeping cache removal available.

A developer working on private code needs to know which actions can contact an external host. Inspect Requests and storage, import a local ZIP and save. Try a synthetic public import, then enable strict mode during a paused request. Interception confirmed three expected GETs on success and no new external request after activation.

The primary files are `src/core/privacy/network.ts`, `src/features/privacy/NetworkSettings.tsx`, `src/core/archive/githubFetcher.ts`. The feature record lists all related changes. `src/test/trust/privacy.test.ts` and `tests/browser/privacy_checks.py` passed.

An installed browser worker can contact the same host for routine maintenance. Tests used intercepted public responses. Live GitHub service availability was outside scope.

### 056 [Local secret-pattern scanner](../features/feature-056-local-secret-pattern-scanner.md)

**COMPLETE.** A basic local matcher produced limited previews without dedicated exclusions or broad leakage checks. Seven pattern families, multiple matches per line, bounded findings and local exclusions now feed Health. Scanned text is masked before analysis and display. Original text remains available for Save and explicit source export.

Candidate text could be repeated in derived evidence or previews. A developer needs a safe starting point for local review. Use the two-file synthetic ZIP with fixtures/ excluded. Health listed one candidate, two files remained and no test value appeared in preview, browser console, requests or default JSON.

The primary files are `src/core/security/secretScanner.ts`, `src/core/security/scanInventory.ts`, `src/core/security/patterns.ts`. The feature record lists all related changes. `src/test/trust/scanner.test.ts` and `tests/browser/scanner_checks.py` passed.

This is a pattern aid only. Masked identifiers or configuration can change static relationships. A missing key footer can hide the rest of a file.

### 057 [Dependency and supply-chain hygiene](../features/feature-057-dependency-and-supply-chain-hygiene.md)

**COMPLETE.** The release had a working npm lockfile, ranged versions and no license inventory gate. The original audit returned high and low findings. Pinned 25 direct packages, removed GSAP and unused regular icons, updated Vite and esbuild, disabled install scripts and added a deterministic check before CI installation.

A lockfile alone did not document licensing, script exceptions or which dependency changes warranted review. Compared the direct dependency uses, declared licenses, integrity exceptions and lifecycle flags. A clean install selected 164 packages on Linux. npm ls succeeded and the revised npm audit returned zero findings.

The primary files are `tests/dependencies.mjs`, `package-lock.json`, `package.json`. The feature record lists all related changes. `tests/dependencies.mjs` passed.

Results describe the tested platform and registry snapshot. License metadata is not legal clearance. Unrelated major upgrades were deferred.

### 058 [Accessibility and keyboard support](../features/feature-058-accessibility-and-keyboard-support.md)

**COMPLETE.** Table View and basic focus helpers existed. Tab movement, drawer semantics and structured announcements needed work. Added a skip control, roving tab focus, labelled mobile dialogs, visible focus styles, graph status and actionable table rows. Motion follows user preferences.

A graph can strand keyboard or screen-reader users when selection, tab changes or mobile overlays depend on a pointer. Tab and Enter reached Table View. Space activated a file. Arrows, Home and End moved selection. Escape returned focus after settings, palette, source and mobile drawer. The virtual reader identified dialog names, headers and pressed state.

The primary files are `src/features/accessibility/WorkspaceDrawer.tsx`, `src/features/accessibility/GraphStatus.tsx`, `src/features/accessibility/tabKeys.ts`. The feature record lists all related changes. `src/test/trust/keyboard.test.ts` and `tests/browser/accessibility_checks.py` passed.

Native NVDA, VoiceOver, JAWS, mobile speech and braille were not run. No conformance claim.

### 059 [Performance diagnostics and benchmarks](../features/feature-059-performance-diagnostics-and-benchmarks.md)

**COMPLETE.** The graph carried extraction, parsing, resolution, metrics and total analysis time. Session operations were absent. Diagnostics now shows twelve timing fields including graph assembly, layout, rendering, filters, source search, save and generated file export. A browser benchmark enforces median budgets.

Existing analysis totals could not explain slow interactions or isolate graph assembly. Open the graph, inspect the initial panel, filter for f0.ts, search Code, Save and download JSON. All twelve samples were present after reopening. Exported file and edge counts matched each fixture.

The primary files are `src/core/performance/session.ts`, `src/features/performance/TimingPanel.tsx`, `src/features/performance/PerformanceDialog.tsx`. The feature record lists all related changes. `src/test/trust/performance.test.ts` and `tests/browser/phase08_benchmark.py` passed.

Construction overlaps resolution. Render is a frame proxy. Export stops at download request. Direct SVG, clipboard and print actions are outside the sample.

### 060 [Sanitized diagnostics export](../features/feature-060-sanitized-diagnostics-export.md)

**COMPLETE.** Project snapshots and analysis errors were available but there was no separate reviewed support file. Settings and Diagnostics offer a versioned scalar-only report with API availability, counts, timings and issue categories. Review, approval and download are separate actions.

Support requests should not require an entire workspace or an exception with source and paths. Trigger a bad archive and a failed revision. Inspect the report, approve then cancel. No download occurred. Start a new review and approve. The single downloaded file matched the displayed UTF-8 text byte for byte.

The primary files are `src/core/diagnostics/report.ts`, `src/features/diagnostics/ReportReview.tsx`, `src/core/diagnostics/issues.ts`. The feature record lists all related changes. `src/test/trust/diagnostics.test.ts` and `tests/browser/diagnostics_checks.py` passed.

API presence cannot guarantee permission. Browser policies determine whether the file reaches disk. Users still control sharing.

## 3. Engineering quality review

- **Architecture and types.** The network policy, pattern rules, scanner traversal, timing store and report projection are separate modules. React components present controls without owning the serialization rules. Worker input validates local exclusions separately. The optional construction timing stays outside graph schema 1.2.0. Type and module checks passed.
- **Privacy.** Production ZIP analysis, Save and diagnostics needed no external service. The intercepted one-file GitHub flow used three GETs with no request body, referrer, authorization or cookie. Browser navigation and installed worker checks can still reach the app host. See the [request inventory](../architecture/SECURITY_AND_PRIVACY.md).
- **Security.** Synthetic values stayed out of tested previews, messages, console output, network traffic and default JSON. A masked analysis copy can alter matching identifiers or syntax. Disabled, excluded or undetected strings can leak into metadata. Explicitly saved or included source keeps original text. Inspect any export before sharing. No scanner or registry audit guarantees absence of secrets or defects.
- **Dependency change.** Removed GSAP and unused regular icons, retained the legacy peer resolution used by the project and disabled installation scripts. The two updated build packages cleared the observed audit findings. No new runtime dependency was introduced. See [licenses and exceptions](../dependencies/REVIEW.md).
- **Performance.** On the tested shared Linux host, medians for opening 20, 200 and 800 files were 349.5, 501.6 and 1058.5 ms. Corresponding analysis times were 55.8, 136.6 and 562.6 ms. Stage intervals overlap. Rendering approximates the wait for two frame callbacks. [Raw observations and budgets](../testing/PERFORMANCE_BENCHMARKS.md) define the scope.
- **Accessibility and responsive behavior.** Thirty-seven axe scans reported no violations in the sampled states. An interactive keyboard walkthrough and virtual-reader phrase review covered settings, matrix, tabs, overlays, command palette and source preview. Desktop and narrow-screen diagnostics layouts were inspected. See [manual results and native coverage gaps](../testing/MANUAL_QA.md). There is no compliance certification.
- **Persistence.** Existing projects, legacy snapshot conversion, view migration, opt-in recovery and storage rollback passed. Scanner exclusions remain local to browser preferences. Operation measurements and review consent expire. The [diagnostics format](../contracts/FORMATS.md) omits names, paths, stacks, raw exceptions, source, free-form messages and project identifiers.

## 4. Verification table

Commands ran from the repository except where a path indicates the external release helper. Node 24.24.0, npm 11.21.3, Python 3.12.16, Playwright 1.62.0, Chromium 158.0.8127.0, axe-core 4.10.3, Guidepup virtual screen reader 0.33.0. Browser test dependencies were isolated from the product. [Test setup](../testing/TEST_STRATEGY.md) lists environment variables and independent file readers.

| Command | Execution and exit | Actual result |
|---|---|---|
| `python -B tests/verify_release.py ../RepoGraph_Phase_7_Verified.zip` | Ran, 0 | 484 original files, CRCs and documentation verified before edits. |
| `npm audit --json --fetch-retries=0 --fetch-timeout=18000` | Ran, 1 | Baseline. High Vite and low esbuild findings. |
| `npm outdated --json --fetch-retries=0 --fetch-timeout=9000` | Ran, 1 | Updates available, unrelated major migrations deferred. |
| `npm install --package-lock-only --save-dev --save-exact vite@7.3.8 --legacy-peer-deps --ignore-scripts --no-audit --fetch-retries=1 --fetch-timeout=15000` | Ran, 0 | Updated Vite lock. |
| `npm update esbuild --package-lock-only --legacy-peer-deps --ignore-scripts --no-audit --fetch-retries=1 --fetch-timeout=20000` | Ran, 0 | Updated esbuild. |
| `node tests/dependencies.mjs --write` | Ran, 0 | Generated the reviewed inventory. |
| `npm run check:dependencies` | Ran, 0 | 238 entries, 25 pinned direct packages, five negative tests. |
| `npm ci --ignore-scripts --legacy-peer-deps --no-audit --fetch-retries=1` | Ran, 0 | Clean Linux install, 164 packages. Lifecycle scripts disabled. |
| `npm ls --all` | Ran, 0 | Installed dependency tree valid. |
| `npm audit --json --fetch-retries=1` | Ran, 0 | Revised registry audit reported zero known findings. |
| `node tests/graph_schema.mjs` | Ran, 0 | 22 definitions agreed, baseline and revised. |
| `npx --no-install tsc --noEmit` | Ran, 0 | Baseline and revised TypeScript checks passed. |
| `npx --no-install vitest run src/test/trust` | Ran, 0 | 12 tests in five new files. |
| `npx --no-install vitest run` | Ran, 0 | Baseline 202 in 50 files. Revised 214 in 55 files, including hygiene. |
| `node tests/architecture.mjs` | Ran, 0 | 267 baseline and 285 revised modules. No detected static cycles or boundary violations. |
| `npm run build` | Ran, 0 | Baseline 478 modules. Revised 495 modules. Vite 7.3.8, HTML 2307.58 kB, gzip 720.08 kB. |
| `python -B tests/browser/phase01.py` | Ran, 0 | ZIP, navigation, save, recovery, export and offline smoke on baseline and revised builds. |
| `python -B tests/browser/phase02.py` | Ran, 0 | Symbols, flow, framework evidence, call tracing, old snapshots. |
| `python -B tests/browser/phase03.py` | Ran, 0 | Architecture dashboard, cycles, policies, risk, invalid configurations. |
| `python -B tests/browser/phase04.py` | Ran, 0 | Layouts, keyboard palette, queries, paths, bookmarks and mobile. |
| `python -B tests/browser/phase05.py` | Ran, 0 | Source and search, impact, framework, hostile text and comparison. |
| `python -B tests/browser/phase06.py` | Ran, 0 | Export previews, consumers, portable bundles and print. |
| `python -B tests/browser/phase061.py` | Ran, 0 | PNG 4096 through 16384 pixels, CRC, pixels, metadata, cancellation and mobile. |
| `python -B tests/browser/phase07.py` | Ran, 0 | Views, storage quota, incremental updates, offline static subpath and rollback. |
| `python -B tests/browser/phase08.py` | Ran, 0 | Traffic, scanner, keyboard, virtual reader, preview approval, exact bytes and mobile. |
| `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/phase08_benchmark.py` | Ran, 0 | All nine runs reached the expected graph sizes. Each size passed every median budget. |
| `python -B ../package8.py` | Ran, 0 | Release assembly helper checked paths, documentation links and archive bytes. See section 7. |

**Corrections during development.** The original application gates passed. The original registry audit and outdated check returned 1 as recorded above. During Phase 8 the initial exclusion path exposed an options-validation error at ZIP extraction. Separating private settings fixed it and a ZIP regression test now covers it. A temporary empty list action disrupted keyboard focus. Its render condition was corrected. Type checking caught an unsupported Object.hasOwn call and the implementation switched to known keys. Browser checks were rerun after resolving ambiguous selectors. A preliminary packaging run correctly rejected the then-incomplete 055 registry row. The completed registry and all checks subsequently passed. npm emitted a nonfatal host configuration warning for http-proxy.

**NOT RUN.** The project has no lint script or configured linter. Native screen readers, physical mobile devices, other browser engines, live GitHub imports, hosted CI and public deployment were outside this local run. Public responses were intercepted to test their exact request boundaries.

## 5. Regression report

| Flow | Result |
|---|---|
| Import and analysis | Passed real ZIP processing, hostile archive rejection, interrupted jobs, fallback workers, partial projects and revision parity fixtures. |
| Graph and selection | Passed five layouts, aggregation, file and edge inspectors, structured table and mobile drawer checks. |
| Search, filter and path finding | Passed query validation, regex cancellation, file and code queries, direction, depth and evidence filters. |
| Source viewing | Passed paging, long lines, inert hostile text, source jumps, symbol and call navigation. |
| Save and reload | Passed workspace reopening, named views, annotations, stale selection handling, quota rollback and corrupt record recovery. |
| Export | Passed default and source-inclusive snapshots, SVG, PNG up to 16K, CSV, Markdown, Mermaid, print/PDF, portable bundles and reviewed diagnostics. |
| Delete and clear | Passed confirmed project deletion, browser data clearing and scoped offline cache removal. |
| Static deployment behavior | Passed production serving from localhost and a nested path, offline reopening, bad update rollback and repair. No deployment was made. |

## 6. Documentation and registry

Updated six individual records, the [feature index](../features/FEATURE_INDEX.md) and [registry](../features/PHASE_STATUS.md). All 70 IDs are present exactly once. Architecture, privacy, performance, formats, test setup, release process, README, security notes, changelog, [dependency inventory](../dependencies/INVENTORY.md) and [ADR 008](../architecture/ADR/008-phase-eight.md) describe the shipped behavior. The [phase plan](PHASE_08_PLAN.md) and [change inventory](CHANGES_08.md) are included.

## 7. Artifact

RepoGraph_Phase_8_Verified.zip contains a single RepoGraph directory with 523 files. Compared with the accepted archive, 423 files were preserved byte for byte, 61 changed and 39 added. None were removed. The archive includes sources, tests, workflow, configuration, manifests, lockfile, documentation and benchmark records. The verifier checked CRCs, safe unique paths, no symlinks, release exclusions and equality with staged files. Dependency trees, builds, caches, local logs, credentials, temporary files and Git history are excluded. The standalone verification record accompanies the ZIP.

## 8. Remaining work

No open implementation blocker for Features 055 to 060 within the documented scope. Native speech and braille testing on target systems remains unverified. Automated tests and virtual reading cannot establish accessibility conformance. Browser-specific performance, false scanner matches and registry coverage carry the limitations recorded above. No production availability or deployment claim is made.

## 9. Next macro-phase

Phase 9 covers Features 061 to 069, including workflows, onboarding, personalization, extension, governance and CI. It can build on the existing action controls, local preferences, release checks and accessible navigation. It requires explicit approval of this delivery and a new instruction to continue. Work stops here.
