# RepoGraph Phase 2 verification

12 December 2026 · RepoGraph_Phase_2_Verified.zip

## 1. Macro-phase summary

**COMPLETE for Features 009 through 013.** Macro-phase 2 covers language intelligence, framework analysis, symbols and static relationships. The verified 201-file Phase 1 repository was the starting point. Its 69 tests still pass. The updated suite passes 95 tests across 13 files.

To use the changes, import a project ZIP and select a file to see framework evidence. Open **Code > Symbols** to jump between a definition and references. Use **Code > Calls** to inspect evidence or trace a path. Enable inferred links explicitly when useful. Older workspaces open with existing records. Reimport source to compute new evidence.

## 2. Feature-by-feature results

### 009 - Python support · COMPLETE

The Python line scanner could miss grouped imports and interpret source-like strings as code. It lacked grammar error locations. Replaced line matching with the Lezer Python grammar. The tree visitor captures classes, nested functions, methods, decorated and async definitions, assignments and selected reads and calls. Split grouped imports by binding. Resolve dot depth inside the project and test absolute and src roots, submodules and package initializers. Keep ambiguous, missing, computed and external targets explicit.

As a Python maintainer I want to follow a package alias to its source and see which modules need correction.

Primary files include `src/core/parsers/pythonAdapter.ts`, `src/core/parsers/python/imports.ts`, `src/core/parsers/tree/source.ts`, `src/core/resolution/python.ts`, `src/core/resolution/dependencyResolver.ts`, `src/core/analysis/linkRelationships.ts`, `src/core/graph/metricsEngine.ts`, `src/features/graph-explorer/GraphTable.tsx`. 5 tests passed in `src/test/languages/python.test.ts`. Import the mixed fixture. Check the valid package beside broken.py and confirm the exported summary records one parse error. The browser reproduced this. Unit fixtures verified the relative edge and decorated re-export.

Runtime search paths or shadowed import_module calls can yield a false match. Namespace package merging, aliased import helpers, reflection, computed names and decorators can hide targets. The adapter does not run Python. See the [feature record](../features/feature-009-python-support.md).

### 010 - Additional language adapters · COMPLETE

Java and Go source had no dedicated grammar or package resolver. Users could mistake a file listing for language analysis. Added Java first to cover explicit and static imports against package and type declarations, classes, records, interfaces, enums, constructors and methods. Added Go next to cover grouped imports, declared package names and aliases under go.mod, receiver methods, functions and types. A Go target needs a unique non-test file. Both adapters share syntax positions and diagnostics.

As a reviewer I want package dependencies and definitions from Java and Go without silently picking a file when several could match.

Primary files include `src/core/parsers/javaAdapter.ts`, `src/core/parsers/goAdapter.ts`, `src/core/resolution/java.ts`, `src/core/resolution/go.ts`, `src/core/parsers/adapterRegistry.ts`, `src/core/archive/pathUtils.ts`, `src/core/contracts/classification.ts`, `src/core/analysis/linkRelationships.ts`. 6 tests passed in `src/test/languages/java.test.ts` and `src/test/languages/go.test.ts`. Load the mixed project and inspect Job.java and main.go. The production browser loaded it with only the intentionally broken Python file flagged. Resolver tests separately checked exact local endpoints and refusal of ambiguous candidates.

The repository can contain inactive source sets or ignored build tags, causing false package matches. Classpaths, annotation processors, Go replacements, multi-file targets, vendor rules, dot or wildcard expansion and runtime dispatch can hide bindings. Other candidate languages remain outside this increment. See the [feature record](../features/feature-010-additional-language-adapters.md).

### 011 - Framework-aware analysis · COMPLETE

Generic JSX and hook-name matching could suggest a framework from unrelated names. There was no structured finding with rule provenance. Added binding-aware React and React Router rules, then selected Next.js, Vue, Pinia, Angular, Svelte and Redux Toolkit APIs. Inspect Babel nodes, named and namespace imports and detected shadowing. Require matching value imports and syntax, deduplicate by role and location and label convention-based results inferred.

As a frontend developer I want the location and reason behind a route, hook, component, service, provider or store finding.

Primary files include `src/core/frameworks/detect.ts`, `src/features/frameworks/FrameworkFindings.tsx`, `src/core/frameworks/context.ts`, `src/core/frameworks/react.ts`, `src/core/frameworks/importedApis.ts`, `src/core/contracts/frameworks.ts`, `src/core/parsers/javascript/visit.ts`, `src/features/inspector/RightInspector.tsx`, `src/core/export/markdown.ts`. 5 tests passed in `src/test/languages/frameworks.test.ts`. Select Page.tsx in the mixed project and follow the React Router evidence for /orders. The Chromium check opened the source. The fixture suite also rejects filenames, strings, unrelated imports, type-only bindings and shadowed hooks.

An injectable can serve a role other than a service, and a JSX helper can resemble a component. Wrappers, automatic JSX runtime, templates, file-based routing, computed paths and indirect re-exports may be missed. No .vue or .svelte template parser is claimed. See the [feature record](../features/feature-011-framework-aware-analysis.md).

### 012 - Symbol index · COMPLETE

Per-file declarations lacked a shared lookup for scoped names and references. Following aliases required a manual search. Indexed declarations by normalized path, name and one-based start line and column. Added exclusive end positions, scope, exports, aliases and parameter metadata. Match local scope and imported bindings, follow re-exports for up to 64 file/name pairs and leave collisions unresolved. Group incoming references by target for navigation.

As a maintainer I want to find a declaration by scope or name and jump between its definition and callers across files.

Primary files include `src/core/symbols/catalog.ts`, `src/features/symbols/SymbolPanel.tsx`, `src/core/symbols/bindings.ts`, `src/core/symbols/references.ts`, `src/core/parsers/javascript/declarations.ts`, `src/core/parsers/javascript/imports.ts`, `src/core/contracts/symbols.ts`, `src/core/contracts/validateGraph.ts`, `src/core/contracts/validateIntelligence.ts`, `src/features/symbols/LocationActions.tsx`, `src/features/symbols/SymbolRow.tsx`, `src/features/graph-explorer/panels/CodePanel.tsx`, `src/shared/hooks/useWideWorkspace.ts`. 4 tests passed in `src/test/languages/symbols.test.ts`. Find twice, inspect its incoming alias, navigate to source and reopen an old JSON file. Chromium confirmed reference navigation, unavailable source handling, the legacy notice and a single visible mobile search control.

A name collision or incomplete local scope model can misattribute a reference. Dynamically generated names, computed properties, deep re-exports and unsupported read expressions can be missed. IDs are stable for an unchanged snapshot and parser version. Edits can move them. See the [feature record](../features/feature-012-symbol-index.md).

### 013 - Call graph and static data flow · COMPLETE

File-level imported-name links could not identify a caller, show uncertain call sites separately or explain how a named argument or result moved. Attached call observations to owners and matched unique callable definitions. Used cycle-safe breadth-first search for shortest paths with an opt-in for inferred edges. Derived named positional argument, assignment and direct return links only when syntax and a target support them. Unmatched sites keep reasons and produce no guessed flows.

As a reviewer I want a trace between functions with call-site evidence, explicit uncertainty and simple parameter or result relationships.

Primary files include `src/core/calls/paths.ts`, `src/core/calls/dataFlow.ts`, `src/core/parsers/javascript/observations.ts`, `src/core/contracts/intelligence.ts`, `src/core/contracts/validateIntelligence.ts`, `src/core/analysis/analyzeProject.ts`, `src/core/export/intelligenceReport.ts`, `src/features/calls/CallsPanel.tsx`, `src/features/calls/CallRow.tsx`, `src/features/calls/CallTrace.tsx`. 6 tests passed in `src/test/languages/calls.test.ts`. Trace Page to twice through run, open the double call and check input to value and twice to output. Filter unresolved calls for the callback. Chromium verified the two-step trace, saved state, Markdown, source-free JSON and rejection of a corrupted call ID.

A static match may never execute. Receivers, overridden methods and decorators can change the target. Callbacks, higher-order calls, ambiguous overloads, computed dispatch, reflection and complex argument expressions may have no known target or mapping. No value, execution order, propagation or taint guarantee. See the [feature record](../features/feature-013-call-graph-and-static-data-flow.md).

## 3. Engineering quality review

| Area | Evidence and boundaries |
|---|---|
| Architecture | Separate parser, resolver, framework, symbol and call modules feed typed records. UI features receive data and callbacks. 124 production modules passed import direction and cycle checks, including type imports. No existing source file was removed. |
| Types and dependencies | TypeScript passed. The lockfile adds six MIT Lezer packages and keeps all existing package versions. The already present Babel types package is now a direct development dependency. The [decision record](../architecture/ADR/002-phase-two.md) and [notices](../architecture/THIRD_PARTY_NOTICES.md) document the choice. |
| Performance and cancellation | Single-file production HTML grew from 1,598.62 to 1,997.81 kB, gzip from 463.10 to 617.23 kB. Median worker analysis for 20, 200 and 800 file chains was 33.6, 120.3 and 455.6 ms. Median first display was 245.1, 431.0 and 1,161.2 ms. The 800-file JSON grew by 740,381 bytes. The worker can be cancelled and retried. Synchronous fallback work can delay cancellation. See [measurements](../testing/PERFORMANCE_BENCHMARKS.md). |
| Accessibility and UI | Keyboard operation, dialog return, reduced motion, source links, mobile drawers and a table alternative were exercised. axe-core 4.10.3 reported no WCAG 2.0 or 2.1 A/AA violations in the four scanned states. This does not establish full conformance. |
| Security and privacy | Untrusted repositories remain data. The suites exercised archive rejection, masking, escaped output, worker validation and malformed nested records. Local workflows made no unexpected external HTTP requests. Public GitHub was mocked. Review paths, names, routes and flow labels before sharing even source-free exports. |
| Storage | Schema 1.1.0 reads 1.0.0 through validated copies. The IndexedDB store is unchanged. Old analysis stays distinguishable from an empty index. Saving can rewrite the record in the newer format. Keep version 1.0.0 backups for older clients. |
| Static accuracy | File dependencies and symbol calls have separate evidence. Confirmed, inferred, unresolved and unsupported outcomes are distinct. Paths are static, data links are syntactic and no runtime or taint guarantees are made. |

## 4. Verification table

The commands below ran from the repository root, except extraction from its parent. Both builds used Node 24.24.0 and npm 11.21.3. Browser runs used Chromium 158.0.8127.0 and Playwright 1.62.0. Test dependencies are outside the shipped application.

| Command | Executed | Exit and outcome |
|---|---|---|
| `python tests/verify_release.py ../RepoGraph_Phase_1_Verified.zip` | Yes, baseline | 0. The 201 files matched Phase 1 before editing. |
| `npm install --save-exact --legacy-peer-deps --ignore-scripts --no-audit --no-fund --prefer-offline --fetch-retries=1 --fetch-timeout=25000 @lezer/python@1.1.22 @lezer/common@1.5.7 @lezer/java@1.2.4 @lezer/go@1.0.3` | Yes | 0. Six packages added. |
| `npm install --save-dev --save-exact --legacy-peer-deps --no-audit --ignore-scripts --no-fund --fetch-retries=1 @babel/types@7.29.8` | Yes | 0. An initial offline attempt lacked cached registry metadata. The pinned installation succeeded. |
| `node_modules/.bin/vitest run src/test/languages` | Yes | 0. All 26 focused tests passed in six files. |
| `npx --no-install tsc --noEmit` | Yes | 0 on baseline, updated checkout and extracted copy. |
| `npx --no-install vitest run` | Yes | 0. Baseline 69, final 95, extracted copy 95. |
| `node tests/architecture.mjs` | Yes | 0. Baseline 91 modules, final 124. No static import cycles or boundary violations. |
| `npm run build` | Yes | 0. Vite 7.3.2 transformed 328 modules in the final build. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python tests/browser/phase01.py` | Yes | 0. Prior workflows, recovery, accessibility, mobile and local requests passed. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase02.py` | Yes | 0. Mixed project, source navigation, trace, flows, storage and accessibility passed. |
| `REPOGRAPH_BENCHMARK=1 node_modules/.bin/vitest run src/test/performance.test.ts --reporter=verbose --disableConsoleIntercept` | Yes | 0. Three measured runs per size plus warm-up. |
| `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/benchmark.py` | Yes | 0. Nine production browser runs with expected file and edge counts. |
| `python -B ../package2.py` | Yes, external packaging helper | 0 on rerun. Wrote file inventory, ZIP and report. Verification is included in the repository. |
| `python tests/verify_release.py ../RepoGraph_Phase_2_Verified.zip` | Yes | 0. Registry, documentation, CRC, paths and file contents passed. |
| `python -m zipfile -t ../RepoGraph_Phase_2_Verified.zip` | Yes | 0. Archive test passed. |
| `python -m zipfile -e RepoGraph_Phase_2_Verified.zip phase2-final` | Yes | 0. New extraction for independent install and checks. |
| `npm ci --legacy-peer-deps --no-audit --fetch-retries=1` | Yes, clean extraction | 0. 166 packages installed. npm warned about the proxy configuration and esbuild script policy. |
| `python tests/verify_release.py` | Yes, clean extraction | 0. All 70 registry rows and local links checked. |
| `cmp dist/index.html ../../RepoGraph/dist/index.html` | Yes, clean extraction | 0. Both production HTML files identical. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../../qa/node_modules/axe-core/axe.min.js python tests/browser/phase01.py` | Yes, clean extraction | 0. Regression suite passed. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase02.py` | Yes, clean extraction | 0. Phase 2 browser suite passed. |
| `python tests/verify_release.py ../../RepoGraph_Phase_2_Verified.zip` | Yes, clean extraction | 0. Every source byte still matched. |
| `python -B ../smoke.py ../RepoGraph_Phase_2_Verified.zip` | Yes, external QA helper | 0. Imported the deliverable into the production application and downloaded JSON. |
| Lint | NOT RUN | No configured lint command or configuration. |

No baseline gate failed. During implementation the framework fixture exposed an incompatible object guard for Babel nodes. The updated visitor uses typed syntax nodes. The first mobile check found duplicate mounted sidebar controls. Only one sidebar now renders at a time. The first packaging check mistook a command in documentation for a file path. The packaging helper now checks file bullets separately from commands. All affected suites were rerun. The browser setup and reproducible checks are in [test strategy](../testing/TEST_STRATEGY.md).

## 5. Regression report

| Workflow | Result |
|---|---|
| Import and analyze | Valid ZIP, malformed or unsafe archive rejection, partial results, cancel and retry, worker fallback, local-only setting and offline import after the initial page load passed. |
| Graph, selection, search and paths | Nodes, edge inspection, keyboard table, search and filter, dependency path, symbol aliases, empty lookup and the two-step call trace passed. |
| Source viewing | File evidence, framework location, definition, reference and unavailable-source states passed. |
| Save and restore | Explicit save and reload, legacy compatibility, corrupted records, aborted writes and unavailable storage passed. |
| Export and import | JSON, Markdown, SVG, Mermaid and CSV downloads passed. JSON round-trip preserved structured evidence and rejected a forged call link. |
| Delete and clear | Confirmed deletion and clear were exercised. |
| Static build | The production HTML was served from /repograph/ on loopback. The desktop and mobile workflows passed. No live deployment was made. |

The application also imported its own release. It discovered 248 files, analyzed 144, kept 104 as metadata and emitted 391 resolved edges with 928 evidence statements. There were 177 external import observations, no unresolved local imports, no syntax errors and no cycles. The scanner's one candidate is the synthetic masking fixture in src/test/coreEngine.test.ts.

## 6. Documentation and registry

Updated five feature records, the [index](../features/FEATURE_INDEX.md), [registry](../features/PHASE_STATUS.md), README, [changelog](../../CHANGELOG.md), [capability matrix](../architecture/LANGUAGE_CAPABILITIES.md), [architecture](../architecture/SYSTEM_OVERVIEW.md), security, performance, [QA](../testing/MANUAL_QA.md) and [release process](RELEASE_PROCESS.md). The [plan](PHASE_02_PLAN.md) records the initial assessment. Of 70 rows, 13 are complete, 42 retain partial baseline assessments and 15 are planned.

## 7. Artifact

**RepoGraph_Phase_2_Verified.zip** contains a single RepoGraph directory with 248 files. Compared with Phase 1, 155 files remain byte-identical, 46 changed and 47 were added. No files were removed. See the [complete inventory](CHANGES_02.md). The ZIP includes application source, tests, documentation, configuration, workflow and lockfile. It excludes dependency trees, build output, caches, local environment files, Git history, temporary QA tools and downloaded test artifacts. CRC, uniqueness, safe relative paths, absence of symlinks and byte comparison passed. The ZIP accompanies this report.

## 8. Remaining work

No open acceptance blocker for the five documented increments. Other language grammars, full framework templates, dynamic execution and interprocedural value analysis are outside the claims. Tests covered Chromium only. Live GitHub, remote Pages publication, cold offline startup, assistive technology sessions and other browser engines were not verified. No lint setup or external vulnerability audit was run. Synthetic timings are workload-specific.

## 9. Next macro-phase

Phase 3, Features 014 through 024, covers architecture intelligence, metrics, rules and risk analysis. It depends on the validated graph, dependency evidence and scoped relationships. Phase 3 has not started and requires explicit authorization.
