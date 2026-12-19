# RepoGraph Phase 10 verification

14 December 2026 | Release channel phase-10 | Feature 070

## 1. Macro-phase summary

**COMPLETE.** Phase 10 covers integrated acceptance, compatibility, release hardening and final delivery. All 70 feature IDs have implementation and test evidence for their documented scope. The Phase 6.1 high-resolution PNG extension remains included. The accepted baseline was RepoGraph_Phase_9_Verified.zip, SHA-256 `cd29073bcb57ea43245de957d3dba5c72b7d53a57285680db3eb30dbbe1b8deb`.

## 2. Feature-by-feature results

**070 · Integrated acceptance and release hardening · COMPLETE.** The previous release had 69 complete features, separate regression scripts, an axe smoke gate, static hosting and a source verifier. The review found two data integrity gaps and a source availability mismatch. The release workflow also needed to require the full set of browser checks.

| Area | Implementation and outcome |
|---|---|
| Snapshot integrity | `src/core/contracts/relationshipIntegrity.ts` and `validateGraph.ts` check directed pairs, evidence identities, supported confidence, distinct kinds and primary kind before migration. `src/core/analysis/linkRelationships.ts` shares the same priority. Six new corruptions that passed the old reader now fail safely. Valid legacy exports still restore. |
| Workspace safety | `src/core/persistence/workspaceCommit.ts` and `indexedDbStore.ts` compare the opened revision inside the write transaction. `src/app/App.tsx` records that revision and asks before replacing retained source. Competing edits and deletions leave the newer state intact. Users can export the unsaved copy. |
| Availability and clarity | App uses actual retained source for preview availability, including files called constructor or toString. `src/features/inspector/ProjectOverview.tsx` labels the local summary accurately. `src/core/contracts/release.ts` identifies this release to reviewed diagnostics. |
| Verification | `tests/browser/release_suite.py` requires every production suite, independent consumers, the virtual reader and axe results. `tests/release/` separates source packaging and evidence checks. `tests/verify_release.py`, `tests/pages.mjs`, `package.json` and the Pages workflow connect the gates. |

See [Feature 070](../features/feature-070-integrated-acceptance-and-release-hardening.md), the [full change inventory](CHANGES_10.md), [test coverage](../testing/FINAL_ACCEPTANCE.md) and [known limitations](KNOWN_LIMITATIONS.md). Integrity is internal consistency. It cannot establish the source or authenticity of an imported graph. Concurrent changes are not merged.

## 3. Engineering quality review

- **Architecture and type safety.** The typed graph validator, analysis linker and persistence commit have separate responsibilities. The React app controls prompts and action state. No import cycle, boundary or TypeScript violation was reported. Graph 1.2.0, bundle 1 and database 1 remain compatible. Graph versions 1.0.0 and 1.1.0 were tested.
- **Performance.** Three trials per size on seven workloads yielded 69 measured trials. In the primary 800-file chain with 799 links, median analysis was 657.4 ms and opening took 1,158.3 ms. The separate 800-file layered graph retained 1,560 underlying links and displayed 40 overview nodes. See [raw measurements](../testing/phase10-measurements.json) and [timing methods](../testing/PERFORMANCE_BENCHMARKS.md).
- **Security and privacy.** Tested hostile paths and expansion limits, invalid nested records, worker messages, text rendering, SVG and CSV escaping, masking, extension boundaries and source-free downloads. The strict offline legacy session observed just the initial page GET. No new runtime dependency, telemetry, backend or source upload was introduced.
- **Dependencies and licensing.** Reviewed all 238 lock entries, install policy, existing declarations, license inventory, contributor guidance and security disclosures. The runtime and development dependencies and lockfile are unchanged. Registry tools were separate development operations. See [dependency review](../dependencies/REVIEW.md).
- **Accessibility and interaction.** Reviewed the production UI at phone and desktop widths. Larger text wrapped and the dialogs reflowed without page width overflow. Tablet focus restoration, keyboard-only paths and virtual reader assertions passed. Forty-eight axe scans reported zero violations. See [manual review and limitations](../testing/MANUAL_QA.md).

## 4. Verification table

Linux x86-64, Node 24.24.0, npm 11.21.3, Python 3.12.16, Vite 7.3.8, Vitest 4.1.12, Playwright 1.62.0 and Chromium 158.0.8127.0. Browser tests used a local Chromium executable and isolated axe-core 4.10.3, Guidepup virtual reader 0.33.0, Mermaid 11.17.2, Marked 15.0.12, jsonschema 4.26.0, Pillow 13.0.0 and pypdf 6.21.4. The [setup](../testing/FINAL_ACCEPTANCE.md) defines the environment variables. Three browser suites could run concurrently. Benchmarks ran separately.

Every result below represents a run. Commands invoked by npm scripts or a suite runner are shown separately for traceability. Exit 0 indicates a passing check. Earlier failures are identified explicitly. Repeated smoke runs are excluded from the unique totals.

### Baseline and fixes

| Command or test | Exit | Observed result |
|---|---|---|
| `python -B RepoGraph/tests/verify_release.py RepoGraph_Phase_9_Verified.zip` | 0 | All 573 original entries passed. |
| `npm run ci` on the accepted release | 0 | 227 tests in 60 files, 308 production modules, 371 lint inputs, 22 graph definitions, production pair and workflow smoke passed. |
| `QA=../.. bash ../../parallel9.sh` in the staging tree | 0 | Temporary launcher for the ten earlier production scripts below. All passed with 45 clean scans. |
| `npx --no-install vitest run src/test/release` on the old reader | 1 | Six deliberate new negative fixtures exposed accepted corruptions. Two controls passed. The corrected suite now has nine passing tests. |
| Two-tab reproduction against the old build, now part of `python -B tests/browser/phase10.py` | Failed before correction | The stale save produced no warning. Both conflict scenarios now pass. |
| `python -B tests/verify_release.py` during documentation preparation | 1 then 0 | The new checker rejected the unfinished tenth report. It passed with the nine required sections and full inventory. |
| `npm audit --json` | 0 | Zero registry-reported findings for the application lock at check time. |
| `npm outdated --json` | 1 | 16 direct packages have newer versions available. Installed versions match the pinned selections. Informational update check. |

### Application and release gates

| Command | Exit | Result |
|---|---|---|
| `npm run check:dependencies` | 0 | Source, licenses, integrity, script policy and five negative checks passed. |
| `npm ci --ignore-scripts --legacy-peer-deps --no-audit` and `npm ls --all` | 0 each | Locked installation and dependency tree passed. |
| `npm run dev -- --host 127.0.0.1 --port 39615 --strictPort` | Smoke passed | HTTP 200, guide and isolated demo visible, no page errors. Server stopped after the check. |
| `npm run typecheck` and `npm run lint` | 0 each | No type errors. Six AST rules across 374 files passed. |
| `npm test` | 0 | 236 tests in 61 files including all nine release cases. |
| `npm run check:schema` and `npm run check:architecture` | 0 each | 22 graph definitions and 310 production modules checked. |
| `npm run build` and `npm run check:pages` | 0 each | 523 modules transformed. HTML 2,349.42 kB, 732.47 kB gzip. Relative subpath, two static files, worker hash and workflow references passed. |
| `npm run test:packaging` | 0 | Five tests for membership, duplicates, links, content and size mismatches, exclusions and case collisions. |
| `npm run check:docs` | 0 | 70 numbered records with matching paths, PNG addendum, 11 reports and plans, local links and full file inventory. |
| `npm run verify` | 0 | Combined static, code, build, packaging and documentation gates. |
| `npm run test:browser` | 0 | Focused Phase 9 and 10 smoke passed. |
| `npm run test:release` | 0 | All 11 production suites, required consumers, virtual reader and 48 clean axe results. |
| `npm run ci` | 0 | Full verify and browser gates on the extracted release. |

### Browser suites

| Command | Exit | Coverage | Clean scans |
|---|---|---|---|
| `python -B tests/browser/phase01.py` | 0 | ZIP, graph, keyboard table, source, filters, path, save, reload, erase, cancellation, hostile and damaged data, fallback | 2 |
| `python -B tests/browser/phase02.py` | 0 | Call and data-flow evidence, symbols, aliases, frameworks, legacy and malformed links | 2 |
| `python -B tests/browser/phase03.py` | 0 | Metrics, closed paths, dashboard, rule editor, invalid configuration, findings and risk | 3 |
| `python -B tests/browser/phase04.py` | 0 | Five layouts, group contributors, queries, navigation history, bookmarks, overview and mobile | 4 |
| `python -B tests/browser/phase05.py` | 0 | Inert source, definitions, search, impact, comparison, route, test and component candidates | 6 |
| `python -B tests/browser/phase06.py` | 0 | SVG, CSV, Mermaid, Markdown, JSON, bundle, seven-page PDF, print action, cancellation and reload | 5 |
| `python -B tests/browser/phase061.py` | 0 | 4K, 8K, 12K and 16K PNG decoding, CRCs, metadata, transparent output, legend options and failure recovery | 3 |
| `python -B tests/browser/phase07.py` | 0 | Views, drafts, damaged storage, quota, update parity, offline installation, cold launch, rollback and repair | 6 |
| `python -B tests/browser/phase08.py` | 0 | Strict mode, public request fixtures, scanner, diagnostics, keyboard and virtual reader | 6 |
| `python -B tests/browser/phase09.py` | 0 | Guide, commands, preferences, extension validation, profiles, journal, design relationships | 8 |
| `python -B tests/browser/phase10.py` | 0 | Stale edits and deletion, legacy keyboard import, replacement cancellation, offline recovery and source-free tablet view | 3 |
| `python -B tests/browser/previous_release.py ../baseline-dist` | 0 | Actual Phase 9 application upgraded at the same origin. View, linked decision, profile, graph equality and re-save passed. | Separate check |

### Measurements and artifact checks

| Command | Exit | Result |
|---|---|---|
| `python -B tests/browser/phase08_benchmark.py` and `npm run benchmark` | 0 each | All primary size and stage budgets passed. |
| `python -B tests/browser/renderer.py` | 0 | Five layered sizes, 40 to 800 files. |
| `python -B tests/browser/source_benchmark.py` | 0 | Text, identifier, filename and regex searches, frame gaps and comparison. |
| `python -B tests/browser/incremental_benchmark.py` | 0 | All nine updates agreed with full analysis. One changed file, up to 799 parser results reused. |
| `python -B tests/browser/export_benchmark.py` | 0 | Preview, diagram, data, source inclusion and print timings. |
| `python -B tests/browser/png_benchmark.py` | 0 | Nine PNG exports including the 800-file project. |
| `python -B tests/browser/benchmark.py` | 0 | Three sizes for dashboard, risk, search, save, export and heap samples. |
| `npm run package:source -- ../../RepoGraph_Phase_10_Verified.zip` | 0 | Verified against the source manifest on creation. |
| `python -B tests/verify_release.py ../../RepoGraph_Phase_10_Verified.zip` | 0 | Complete expected member set, sizes, CRCs and bytes. |
| `python -m zipfile -e RepoGraph_Phase_10_Verified.zip phase10/final` | 0 | Clean directory for a second installation and CI run. |
| `cmp dist/index.html ../../RepoGraph/dist/index.html` and `cmp dist/repograph-sw.js ../../RepoGraph/dist/repograph-sw.js` | 0 each | Production files match across builds. |
| `python -B tests/browser/archive_parity.py ../../../RepoGraph_Phase_9_Verified.zip ../../../RepoGraph_Phase_10_Verified.zip` | 0 | Offline full import and both update paths matched after excluding generated identity, time and timing fields. |
| `npm run package:source -- ../../rebuilt.zip` and `cmp ../../rebuilt.zip ../../../RepoGraph_Phase_10_Verified.zip` | 0 each | Repackaged source matches byte for byte on the same toolchain. |
| `python -B tests/verify_release.py ../../../RepoGraph_Phase_10_Verified.zip` | 0 | Comparison repeated from the clean extraction. |

## 5. Regression report

A new browser profile loaded the production subpath, rejected bad input, imported a local project and analyzed it. Tests selected nodes and edges, searched and filtered, traced dependency paths, followed source evidence, configured rules, opened findings, compared snapshots, saved and reopened workspaces and confirmed deletion and clearing. Export tests consumed real downloads and restored portable data. The offline suite exercised install, reload without network, failed update, repair and removal. Strict mode and a separate isolated demo were exercised. No failing regression remained in the tested matrix.

## 6. Documentation and registry

All 70 [individual feature documents](../features/FEATURE_INDEX.md) and [status entries](../features/PHASE_STATUS.md) were reviewed. Updated the related contracts, exports, storage and CI records plus Feature 070. Retained the PNG addendum and earlier reports as historical evidence. Updated the [README](../../README.md), [changelog](../../CHANGELOG.md), [architecture](../architecture/SYSTEM_OVERVIEW.md), [formats](../contracts/FORMATS.md), [security](../../SECURITY.md), [contributing](../../CONTRIBUTING.md), test and release guides. Added [ADR 010](../architecture/ADR/010-integrated-release.md), [release notes](RELEASE_NOTES.md) and [known limitations](KNOWN_LIMITATIONS.md).

## 7. Artifact

**RepoGraph_Phase_10_Verified.zip** contains the complete source tree under RepoGraph. The [inventory](CHANGES_10.md) covers 593 files, with 20 additions, 34 changes, 539 byte-identical files and zero removals against Phase 9. It includes the lockfile, build configuration, source, tests, documentation, templates and Pages workflow. Dependency installations, generated builds, browser tools, history, caches, logs, local credentials and private project data are excluded. All entries passed integrity and byte comparisons. The companion verification report provides the final archive checksum separately to avoid a self-referential hash.

## 8. Remaining work

No open release gate or waived failure remains within the documented scope. Verification used Chromium on Linux, a virtual reader, keyboard automation and rendered screen review. Physical devices, native screen readers and other browser engines remain unverified. Public API responses were simulated. Pages hosting was exercised locally under a subpath. Hosted Actions and a public deployment were not run. The owner has not supplied a redistribution license. Static evidence can be incomplete, storage can be evicted, PNG dimensions are finite and printing depends on the browser. See the [full limits](KNOWN_LIMITATIONS.md).

## 9. Next macro-phase

There is no further macro-phase in this plan. Phase 10 closes Features 001 through 070 and retains the approved PNG extension. Any public release or additional development is a separate decision.
