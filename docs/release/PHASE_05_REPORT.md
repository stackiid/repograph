# RepoGraph Phase 5 verification

13 December 2026 | Source exploration, search, impact, routes, components and tests

## 1. Macro-phase summary

**COMPLETE for Features 035 through 042.** This release extends the accepted Phase 4 codebase. Use Code for search, Source Preview for the outline and references, and Insights for impact, comparisons, routes, components and tests. All eight features use local project data.

The checked ZIP contains 376 files. A clean install passed 161 tests in 36 files, TypeScript, the production module check and the production build. All five Chromium suites passed. The 17 automated accessibility scans reported no violations in the tested states. The standalone report lists paths relative to the RepoGraph directory.

## 2. Feature-by-feature results

### [035 - Source viewer](../features/feature-035-source-viewer.md) - COMPLETE

The preview dropped lines after 4,000 and had no outline. Source Preview now shows numbered text, a declaration outline, a selected line and controls for direct and relative navigation. Highlighting produces React text children. Markup, script and event attributes are inert.

As a reviewer I need to inspect late declarations and hostile markup without running the project. Index line starts once per 80-line block, including CRLF, CR, LF and Unicode separators. Tokenize short visible lines with fixed rules for keywords, numbers, comments and literals. Split a long line into 8,192-unit parts. Binary extensions, NULs and excessive lengths disable preview.

Implementation files include `src/core/source/document.ts`, `src/features/source-viewer/SourceViewerModal.tsx`, `src/features/source-viewer/SourceLines.tsx`, `src/features/source-viewer/SourceOutline.tsx`, `src/features/source-viewer/HighlightedLine.tsx`, `src/features/source-viewer/source.css`, `src/app/App.tsx`.

Verification passed. Three unit tests covered literal rendering, exact line endings, late pages and unavailable files. Chromium found no injected elements, dialogs or outbound loads and passed long-line and focus checks. See `src/test/source/document.test.tsx`, `tests/browser/phase05.py`.

Color is a line-local lexical hint. Multiline constructs may be colored incorrectly. Extension and NUL checks can miss unusual binary data or reject legitimate encoded text. No editing or execution is supported.

### [036 - Definition and references](../features/feature-036-definition-and-references.md) - COMPLETE

The symbol panel already linked many definitions and uses. The preview could not follow the active line and unlinked sites were difficult to review. Definitions and references on the selected line appear together. The Symbols view includes unlinked occurrences, methods, confidence and explanations.

As a reader I want to follow an aliased call and return to its use without mistaking a name match for a declaration. Build maps by definition ID, target ID and file plus starting line. Only an existing target ID gives a definition link. An ambiguous star export or unbound name stays unlinked. Retain the reference's own spelling and coordinates.

Implementation files include `src/core/symbols/navigation.ts`, `src/features/source-viewer/LineSymbols.tsx`, `src/features/source-viewer/SourceViewerModal.tsx`, `src/features/symbols/SymbolPanel.tsx`, `src/features/symbols/SymbolRow.tsx`, `src/features/symbols/UnlinkedReferences.tsx`, `src/app/App.tsx`.

Verification passed. Two unit fixtures passed for a round trip through an alias, an absent index, a missing name and conflicting star re-exports. Chromium navigated both ways and showed the unresolved site. See `src/test/source/navigation.test.ts`, `tests/browser/phase05.py`.

The index describes static occurrences supported by the parser. Dynamic dispatch may be missing. An inferred target can differ at runtime. A source-free snapshot can retain coordinates without navigable text.

### [037 - Full-project search](../features/feature-037-full-project-search.md) - COMPLETE

A synchronous substring search lacked query modes, full count context and cancellation. The Code sidebar searches source, indexed identifiers, file paths and a documented regular expression subset. It displays counts, skipped files, long lines and stopping reasons. A result selects its file or opens a recorded line.

As a maintainer I want a repository search that keeps the UI usable and explains when results are incomplete. Literal modes use substring matching. A finite-state matcher supports anchors, dot, classes, escaped punctuation, digit, word and whitespace classes and single-atom repetition. It never evaluates user expressions through RegExp. Empty matches, groups, alternation, backreferences and malformed syntax are rejected. A new query aborts prior work.

Implementation files include `src/core/search/pattern.ts`, `src/core/search/projectSearch.ts`, `src/features/search/SourceSearchPanel.tsx`, `src/features/search/searchSource.ts`, `src/features/graph-explorer/LeftSidebar.tsx`, `src/core/source/document.ts`.

Verification passed. Three focused tests passed for syntax, all modes, line accuracy, binary exclusion, caps, query rejection and mid-scan cancellation. Browser checks covered retry, changing modes, failure recovery and a late-line jump. All 36 benchmark searches finished. See `src/test/source/search.test.ts`, `tests/browser/phase05.py`, `tests/browser/source_benchmark.py`.

Regex is line-local with a restricted grammar and simple case conversion. Multiple hits on a line count once in text modes. Comments and strings can match literal text. Truncation, omitted source and unindexed identifiers can hide matches.

### [038 - Change impact analysis](../features/feature-038-change-impact-analysis.md) - COMPLETE

File metrics included a bounded blast-radius count without a complete path and usage explanation. Insights opens an Impact view with separate direct and transitive sets, a shortest path for each dependent, potentially affected symbols, related test candidates and untraced local or dynamic references.

As a reviewer I want to see who might depend on a changed file and inspect why each candidate appears. Traverse the full graph backwards with a breadth-first queue and visited map. Include all resolved kinds and confidence levels regardless of canvas filters. Store one predecessor toward the focus file. Count uses targeting a nearer file and collect tests associated with the visited set. Keep unresolved links outside the traversal.

Implementation files include `src/core/impact/changeImpact.ts`, `src/features/insights/ImpactPanel.tsx`, `src/features/insights/InsightsDialog.tsx`, `src/features/insights/common.tsx`, `src/features/insights/insights.css`, `src/features/inspector/FileMetrics.tsx`, `src/features/navigation/ExplorationBar.tsx`, `src/app/App.tsx`, `src/core/testing/relationships.ts`.

Verification passed. A cyclic import fixture passed with exact distances, reconstructed edges, unresolved paths, associated tests, an isolated file and invalid root. Chromium verified counts, use evidence and focus controls. See `src/test/insights/impact.test.ts`, `tests/browser/phase05.py`.

An import can be unused or conditional. Reflection and unresolved targets can hide consumers. Equal-length alternatives are omitted. The estimate cannot predict an actual failure.

### [039 - Graph comparison](../features/feature-039-graph-comparison.md) - COMPLETE

Projects could be exported and restored individually. There was no two-project comparison. Insights accepts current, saved or local JSON inputs on either side. It reports added, removed and changed files, symbol groups and directed links, unknown text, possible moves and ambiguous matches.

As a maintainer I want to compare two saved or exported analyses without overwriting my active work. Validate both graphs. Compare canonical paths, retained text, size, classification and symbol metadata. Group overloads by file, scope and name. Count differing text segments at declaration boundaries to detect body edits with identical spans. Compare ordered endpoint pairs, kinds, confidence and sorted evidence. Only globally unique, nonblank identical retained text suggests a move. Preserve additions and removals in every case.

Implementation files include `src/core/comparison/compare.ts`, `src/core/comparison/job.ts`, `src/core/comparison/renames.ts`, `src/core/comparison/spanChanges.ts`, `src/core/export/snapshot.ts`, `src/workers/compareInBrowser.ts`, `src/workers/comparison.worker.ts`, `src/features/insights/ComparePanel.tsx`, `src/features/insights/InsightsDialog.tsx`, `src/features/insights/common.tsx`.

Verification passed. Four comparison tests passed for file and relationship evidence, same-size body changes, decoys, duplicates, source-free inputs and schema handling. Chromium exercised both input paths, an unsupported version, cancellation and worker fallback. See `src/test/insights/compare.test.ts`, `tests/browser/phase05.py`, `tests/browser/source_benchmark.py`.

Moves with edits may appear only as removal and addition. Without retained source, equal-size edits can go undetected. Body comparisons require complete, readable spans. Positions, formatting, parser versions and settings can produce changes without a behavioral difference.

### [040 - Routes and entry points](../features/feature-040-routes-and-entry-points.md) - COMPLETE

Framework records and root metrics existed. There was no unified view of routing evidence, entry rules and dynamic configuration. Insights lists automatic or configured roots, supported route paths and unresolved routing expressions. Each item states its method, confidence and reason.

As a developer I want to find application roots and inspect route declarations without assuming custom routing is absent. Match imported React Router Route declarations and supported router calls, including aliases, inline children, Vue createRouter and Angular provideRouter. Keep path segments as written. Report indirect expressions separately. Infer conventional Next.js pages only with a project signal and default export. Omit invented source lines.

Implementation files include `src/core/frameworks/detect.ts`, `src/core/frameworks/react.ts`, `src/core/frameworks/routes.ts`, `src/core/frameworks/routeIndex.ts`, `src/features/insights/RoutesPanel.tsx`, `src/features/insights/InsightsDialog.tsx`, `src/features/insights/common.tsx`.

Verification passed. Two new route fixtures and the existing framework suite passed. They check aliases, nested routes, Vue, Angular, dynamic paths, shadowing, configured roots and Next.js with and without project evidence. Browser navigation restored focus. See `src/test/insights/routes.test.ts`, `tests/browser/phase05.py`.

Generated tables, custom routers, redirects and conditional registrations can be missed. A filename is a clue. A monorepo can share a framework signal across unrelated packages. No final runtime URL is inferred from nested declarations.

### [041 - Component relationship explorer](../features/feature-041-component-relationship-explorer.md) - COMPLETE

JSX uses and framework findings were spread across file and symbol evidence. Reverse consumers and source-backed prop names were difficult to inspect. Components connects a focus file to JSX calls, hooks, providers, context consumers, stores and routes. It displays use and definition actions only where recorded.

As a UI developer I want to follow composition in either direction and distinguish explicit props from dynamic data. Join reference target and owner IDs with the definition catalog. Separate outgoing sites from cross-file consumers. Reuse the JavaScript parser for the focus file and join explicit JSX attributes by line and column. Resolve imported React, Redux and Vue APIs where supported. Keep spreads unknown.

Implementation files include `src/core/components/componentMap.ts`, `src/core/components/inspectSyntax.ts`, `src/core/parsers/babelJsTsAdapter.ts`, `src/core/parsers/javascript/program.ts`, `src/core/frameworks/react.ts`, `src/features/insights/ComponentsPanel.tsx`, `src/features/insights/InsightsDialog.tsx`, `src/features/insights/common.tsx`.

Verification passed. Three fixtures passed covering aliases, missing source, decoy strings, spread limitations, context and Redux, hook and route records and shadowing. Chromium verified the two directions and explicit prop evidence. See `src/test/insights/components.test.ts`, `tests/browser/phase05.py`.

Hook names and member syntax are clues. They can match unrelated APIs. Conditional rendering, spreads, wrappers, injected stores and dynamically selected providers may be missing or ambiguous. No render tree is executed.

### [042 - Test relationship mapping](../features/feature-042-test-relationship-mapping.md) - COMPLETE

An inspector list offered limited test matches without a two-way explanation of the evidence. Insights lists related test candidates and the reverse source candidates. Metrics and impact reuse the same classification and matching logic. No tests are run and no runtime coverage is inferred.

As a reviewer I want a shortlist of tests to inspect after an edit and a reason for each suggestion. Recognize JS and TS spec or test suffixes, eligible __tests__ paths, Python test module names, Go _test.go and Java Test, Tests or TestCase endings. Prefer direct import evidence. For names use a nearby or unique same-language-family stem. Withhold ambiguous or generic distant matches and exclude declarations and common support directories.

Implementation files include `src/core/testing/conventions.ts`, `src/core/testing/relationships.ts`, `src/core/archive/pathUtils.ts`, `src/core/graph/metricsEngine.ts`, `src/core/impact/changeImpact.ts`, `src/features/insights/TestsPanel.tsx`, `src/features/insights/InsightsDialog.tsx`, `src/features/insights/common.tsx`, `src/features/inspector/FileMetrics.tsx`.

Verification passed. Two fixtures passed across JS and TS, Python, Go and Java, with support files, generic names, declarations, ambiguous names and decoys excluded. Chromium checked both directions and the impact candidate. See `src/test/insights/tests.test.ts`, `tests/browser/phase05.py`.

A test can import setup code or skip a branch entirely. Custom test frameworks, generated cases and unconventional paths can be missed. Verified coverage ingestion and execution are outside this feature.

## 3. Engineering quality review

- **Architecture.** Pure TypeScript modules own source guards, search, indexes, comparison, impact and test relationships. React panels own interaction, paging and focus. Parser settings are shared. The [decision record](../architecture/ADR/005-phase-five.md) explains the boundaries. All 206 production modules passed the dependency and cycle check.
- **Compatibility.** The portable schema remains 1.2.0. The reader validates earlier 1.0.0 and 1.1.0 formats and displays migration context. The local workspace format, manifests, lockfile and Pages workflow are unchanged. Earlier snapshots can lack the newest framework or test data. Reimport the ZIP to refresh findings.
- **Privacy.** Local review sends no source to a server. The browser fixture rendered hostile markup as inert text. The search engine never compiles a user regex with the host regex engine. Comparison validates both inputs, checks worker messages and allows cancellation. Source-inclusive JSON remains sensitive. The optional public import path is unchanged.
- **Performance.** Across three 800-file TypeScript chains the medians were 191.1 ms for source, 288.9 ms for indexed identifiers, 190.4 ms for paths and 291.7 ms for regex, including a 180 ms debounce and automation polling. The largest frame interval observed at that size was 16.8 ms. Worker comparison of identical 800-file graphs took a median 133.6 ms. The build grew by 24.42 kB gzip. The 200-file open and the two larger export medians increased. See [methods and before/after figures](../testing/PERFORMANCE_BENCHMARKS.md) for sample sizes and limitations.
- **Interaction.** Numbered source, focusable lines, keyboard paging, structured result lists, live statuses, named buttons, Escape and focus restoration were exercised on a static subpath. The new flow checked desktop and 375-pixel layouts, reduced motion, light and dark views, invalid data, cancellation and retry. Source and component screenshots received visual review. No physical phone, live screen reader or additional browser engine was tested.

## 4. Verification table

The accepted 330-file Phase 4 input had SHA-256 `8ea1b5a078d14ab2fc24b61703cfc214a128a03754faa90948e2ff00e6f77d65`. Node 24.24.0, npm 11.21.3, Vite 7.3.2, Vitest 4.1.12, Linux x86_64, Chromium 158.0.8127.0, Python Playwright 1.62.0 and axe-core 4.10.3. Run from RepoGraph except where the parent or clean extraction is specified. QA dependencies, packaging and self-import helpers were local to the verification environment. The browser suites, benchmarks and archive verifier are in the ZIP.

| Command | Run | Exit and result |
|---|---|---|
| `sha256sum ../RepoGraph_Phase_4_Verified.zip` | Yes | 0. Matched the accepted archive. |
| `python tests/verify_release.py ../RepoGraph_Phase_4_Verified.zip` | Before edits | 0. CRC, paths, documentation and 330 files matched. |
| `npm ci --legacy-peer-deps --no-audit --fetch-retries=1` | Clean extraction | 0. Installed from the unchanged lockfile. |
| `npx --no-install tsc --noEmit` | Baseline, final and clean | 0. No type errors. |
| `npx --no-install vitest run` | Baseline, final and clean | 0. Baseline 140, final 161. |
| `node_modules/.bin/vitest run src/test/source/document.test.tsx src/test/source/navigation.test.ts src/test/source/search.test.ts` | Yes | 0. Eight passed. |
| `node_modules/.bin/vitest run src/test/insights/components.test.ts src/test/insights/impact.test.ts` | Yes | 0. Four passed. |
| `node_modules/.bin/vitest run src/test/insights/compare.test.ts src/test/insights/tests.test.ts` | Yes | 0. Seven passed. |
| `node_modules/.bin/vitest run src/test/insights/routes.test.ts src/test/languages/frameworks.test.ts` | Yes | 0 after a route classification correction. Seven passed. |
| `node_modules/.bin/vitest run src/test/source src/test/insights` | Yes | 0. All 21 new tests in eight files. |
| `node tests/architecture.mjs` | Baseline, final and clean | 0. 176 baseline and 206 final modules. |
| `npm run build` | Baseline, final and clean | 0. Final 414 modules. Single HTML, 2139.88 kB or 667.49 kB gzip. |
| Lint | NOT RUN | No lint configuration or script in this project. |
| `REPOGRAPH_BENCHMARK=1 node_modules/.bin/vitest run src/test/performance.test.ts src/test/exploration/layouts.test.ts --reporter=verbose --disableConsoleIntercept --no-file-parallelism` | Yes | 0. Eight checks including timing cases. |
| `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/benchmark.py` | Before and after | 0. Nine production workflows per version. |
| `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/source_benchmark.py` | Yes | 0. Nine projects, 36 full searches and nine comparisons. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase01.py` | Yes | 0. Local import, recovery, exports and offline use. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase02.py` | Yes | 0. Framework and symbol evidence. Also passed on baseline. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase03.py` | Yes | 0. Architecture metrics and rules. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase04.py` | Yes | 0. Layouts, filters, navigation and settings. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase05.py` | Yes | 0. Source, search, all five Insights panels and six accessibility scans. |
| `python -B ../package5.py` | Yes | 0. Local helper generated inventory, full ZIP and separate report. |
| `python tests/verify_release.py ../RepoGraph_Phase_5_Verified.zip` | Yes | 0. 70 documents, status rows, links and all release bytes. |
| `python -m zipfile -t ../RepoGraph_Phase_5_Verified.zip` | Yes | 0. No corrupt entry. |
| `python -m zipfile -e RepoGraph_Phase_5_Verified.zip phase5-final` | Parent directory | 0. Fresh extraction. |
| `python tests/verify_release.py` | Clean | 0. Scope and local documentation links passed. |
| `cmp dist/index.html ../../RepoGraph/dist/index.html` | Clean | 0. Byte-identical production output. |
| `export CHROMIUM_BIN=/tmp/chromium AXE_JS=../../qa/node_modules/axe-core/axe.min.js` then `for n in 01 02 03 04 05; do python -B tests/browser/phase$n.py; done` | Clean, stop on error | 0. All five browser suites passed with axe enabled. |
| `python tests/verify_release.py ../../RepoGraph_Phase_5_Verified.zip` | Clean, after tests | 0. All 376 files matched the archive. |
| `python -B ../smoke.py ../RepoGraph_Phase_5_Verified.zip` | Yes | 0. Used the deliverable as local application input, reached the workspace and exported JSON. |
| `python -B ../secretcheck4.py ../RepoGraph_Phase_5_Verified.zip` | Yes | 0. Reviewed scanner matches in the self-import. |

**Failures and corrections.** There was no baseline gate failure. A framework regression initially counted a computed route as navigation. The detector now reports uncertainty through a diagnostic and keeps supported route evidence separate. An initial browser expectation counted only one syntax token in an export declaration. The check now asserts both export and const. After singular labels were fixed, the new test expected a plural for one occurrence. It now asserts the exact singular result. Those intermediate runs exited 1. Focused and full reruns passed. Review also caught an equal-length body edit that a signature-only comparison would miss. Added a declaration span scan and a regression fixture. No earlier test file was changed. npm reported an environment warning for http-proxy.

## 5. Regression report

The production browser suites exercised clean launch, valid and malformed archives, analysis, cancellation, retry, partial analysis, local-only networking, worker and storage failures, graph rendering, file and edge selection, search and filters, dependency paths, the table alternative, source navigation, Save and restore, settings and bookmarks, rules, exports, snapshot import and comparison, deletion and clear confirmation. Offline checks covered local use after initial page load. Static hosting was checked on local subpaths. No live deployment or public GitHub import was performed.

## 6. Documentation and registry

The [plan](PHASE_05_PLAN.md), [change inventory](CHANGES_05.md), [feature index](../features/FEATURE_INDEX.md), [registry](../features/PHASE_STATUS.md), eight individual guides, architecture and security notes, performance measurements, [QA record](../testing/MANUAL_QA.md), verification instructions, README and [changelog](../../CHANGELOG.md) were updated. Features 001 through 042 are complete for their documented scopes. Later records retain their baseline assessments.

## 7. Artifact

`RepoGraph_Phase_5_Verified.zip` contains the full RepoGraph folder with source, tests, docs, manifests, lockfile, build configuration and Pages workflow. Archive checks passed for CRCs, unique safe names, file membership, exclusions and exact bytes after extraction. The inventory compares all 376 files with Phase 4. All previous files are retained. Dependencies, generated builds, caches, version control history, local environment files, logs and temporary QA files are excluded.

## 8. Remaining work

No outstanding acceptance item or known blocker for Features 035 through 042. Search has explicit limits and a restricted regex grammar. Body comparisons and move hints need retained text. A fallback comparison without workers can temporarily occupy the main thread. Dynamic routing, component bindings and dependency effects can evade static analysis. Candidate test links establish neither execution nor coverage.

## 9. Next macro-phase

Phase 6 covers exports, reports, snapshots and presentation, Features 043 through 049. It can build on validated graph and snapshot contracts, evidence links and the existing exporters. Work stops here pending explicit authorization.
