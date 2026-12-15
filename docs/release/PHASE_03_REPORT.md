# RepoGraph Phase 3 verification

12 December 2026 · RepoGraph_Phase_3_Verified.zip

## 1. Macro-phase summary

**COMPLETE for Phase 3, Features 014 through 024.** This release covers architecture intelligence, metrics, rules and risk analysis. It starts with the verified Phase 2 repository and includes all preceding source, configuration and tests.

To try the new features, import a project and open **Architecture** in the toolbar or the dashboard in **Health**. Inspect **Metrics**, **Cycles**, **Findings** and **Risk map**. In **Rules**, adapt a preset to the actual folder names, choose entries, preview the evidence and apply the draft. Use **Save** in the workspace toolbar for persistence. The rule-file download carries the validated draft. Project exports carry the applied policy.

## 2. Feature-by-feature results

### 014 - Circular dependency detector · COMPLETE

Recursive SCC discovery could exhaust the JS stack and the first path did not expose every participating edge. Ordered iterative Kosaraju passes collect every cyclic component, including a singleton with a self-loop. A breadth-first search gives a closed path from the first member or through a chosen first edge. CycleGroup keeps ordered node, path and edge IDs.

As a reviewer I want to prove a cycle through a chosen dependency.

Open Cycles, select the group, then Trace loop on an internal edge. The browser confirmed the reversed starting point and file navigation. Markdown includes every member and a closed path. The 20,000-node chain had no group and the ring closed exactly. Reversed input, self-import and overlapping loops retained their evidence. The relevant suites passed in `src/test/architecture/cycles.test.ts` and `src/test/architecture/report.test.ts`.

Implementation files include `src/core/graph/cycleDetector.ts`, `src/core/graph/cycleWitness.ts`, `src/features/architecture/Cycles.tsx`, `src/core/export/markdown.ts`. See [Feature 014](../features/feature-014-circular-dependency-detector.md).

An inferred file edge can introduce a spurious cycle. A computed dependency can hide one. A group may contain many loops and paths are reconstructed on demand.

### 015 - Dead-code and orphan candidates · COMPLETE

The earlier orphan flag required zero incoming and outgoing edges. It had no configurable roots or export-level evidence. Share automatic or explicit roots with depth. Flag unreachable eligible files with no incoming non-self edges and eligible top-level non-method exports with no indexed target. Exclude active entries, route-bearing files, test and config categories, declarations and failed parses. Missing or disabled references suppress export checks.

As a maintainer I want a list of files and exports to investigate before removal.

Open Findings and filter for total. The browser surfaced its unused declaration. Change roots through the Rules entry picker and preview before applying. Tests distinguished used and unseen exports, disabled indexing, protected entries, routes and tests. The automatic-main example demonstrates a missed candidate. The relevant suites passed in `src/test/architecture/metrics.test.ts` and `src/test/architecture/rules.test.ts`.

Implementation files include `src/core/architecture/candidates.ts`, `src/core/architecture/entries.ts`, `src/core/graph/metricsEngine.ts`, `src/features/architecture/Findings.tsx`, `src/features/architecture/EntryPicker.tsx`. See [Feature 015](../features/feature-015-dead-code-and-orphan-candidates.md).

Dynamic loading, registration, external consumers or reflection may hide valid uses. A misleading root name, recursive reference or incoming link from unused code can mask disuse. No deletion is suggested.

### 016 - Dependency depth · COMPLETE

The earlier traversal silently treated certain files with zero incoming edges as roots even when the inspector did not list them. Use one sorted multi-source breadth-first traversal over resolved importer-to-dependency edges. Store depthFromEntry as a minimum edge count or null. An in-memory predecessor map explains one tie-broken shortest path.

As a developer I want to know the shortest import chain from an active entry.

Inspect the UI file under Metrics. The browser showed depth 1 from the initial main entry, then a witness from the explicit data entry after application. Hand fixtures proved zero-depth roots, two possible starts, a reachable cycle, a missing import, a disconnected self-loop and a changed distance after replacing roots. The relevant suites passed in `src/test/architecture/metrics.test.ts` and `src/test/architecture/rules.test.ts`.

Implementation files include `src/core/architecture/depth.ts`, `src/core/architecture/entries.ts`, `src/core/graph/metricsEngine.ts`, `src/features/architecture/MetricDetail.tsx`. See [Feature 016](../features/feature-016-dependency-depth.md).

A broad automatic root may understate distance. Dynamic or missing edges can overstate it or leave a file unreachable. Depth describes static dependencies only.

### 017 - Coupling and cohesion metrics · COMPLETE

Fan counts existed but folder cohesion, contributing edges and a shared explanation were missing. Use distinct non-self directed pairs. Instability is out divided by in plus out, rounded to two decimals with zero for an isolated file. Cohesion is internal divided by internal plus crossing edges touching the exact parent directory. Return null for no incident edges. Retain edge IDs for both sets.

As a designer I want to see which dependencies account for a folder’s connectivity.

Select a file under Metrics and open Folder contributors to inspect the internal and crossing evidence. Chromium showed the folder section and navigated to real relationship evidence. The fixture measured 3 incoming, 2 outgoing, 0.40 instability and 4/6 cohesion. Duplicate pairs, self-loops, a crossing-only folder and an isolated folder were exercised. The relevant suites passed in `src/test/architecture/metrics.test.ts` and `src/test/architecture/report.test.ts`.

Implementation files include `src/core/architecture/coupling.ts`, `src/core/graph/metricsEngine.ts`, `src/features/architecture/MetricDetail.tsx`, `src/features/architecture/EdgeLink.tsx`. See [Feature 017](../features/feature-017-coupling-and-cohesion-metrics.md).

A flat layout or generated files can inflate locality. Dependencies between related subdirectories lower it. This proxy cannot determine whether responsibilities belong together.

### 018 - Centrality and critical modules · COMPLETE

The weighted score depended on the highest observed degree while one hub list sorted by incoming count alone. Normalize the sum of distinct incoming and outgoing neighbors by twice the number of other retained files. Use zero for fewer than two files, round to six decimals and break ranking ties by file ID. Expose actual contributing relationships.

As a reviewer I want reproducible hub rankings and a path to inspect the contributors.

Open Overview and Metrics. The inspected dashboard showed two files with degree 3 and the selected file’s incoming and outgoing evidence. Tests proved 5/8 in a five-file inventory, zero for a singleton or isolated self-loop and 1 for a two-way pair. The ranked projection did not mutate the graph. The relevant suites passed in `src/test/architecture/metrics.test.ts` and `src/test/architecture/dashboard.test.ts`.

Implementation files include `src/core/architecture/centrality.ts`, `src/core/architecture/dashboard.ts`, `src/features/architecture/Overview.tsx`, `src/features/architecture/MetricDetail.tsx`, `src/features/health/HealthPanel.tsx`. See [Feature 018](../features/feature-018-centrality-and-critical-modules.md).

A shared utility can have many dependents without business importance. A critical isolated module can rank low. Metadata changes the normalization denominator.

### 019 - Architecture layer validation · COMPLETE

The supplied graph lacked a configurable architecture direction policy. Map exact files or slash-terminated trees to named layers. For a mapped cross-layer edge, require the source allow list to contain the target. Apply exclusion and exception filters first. Preserve the original evidence edge and explain the missing permission.

As an architect I want to enforce allowed layer directions with source evidence.

Load Layer preset in Rules and preview the order fixture. Chromium displayed two layer findings and retained the draft while inspecting an edge. Save and reload preserved the applied policy. Allowed and reversed directions, unmatched selectors, exclusions, duplicate names, unknown targets and JSON plus workspace round trips passed. The relevant suites passed in `src/test/architecture/rules.test.ts` and `src/test/architecture/report.test.ts`.

Implementation files include `src/core/rules/layers.ts`, `src/core/rules/evaluate.ts`, `src/core/rules/schema.ts`, `src/core/contracts/rules.ts`, `src/features/architecture/Findings.tsx`. See [Feature 019](../features/feature-019-architecture-layer-validation.md).

A wrong mapping can flag a legitimate relationship. Unmapped endpoints and unresolved imports are outside coverage. Check coverage warnings before interpreting zero findings.

### 020 - Module boundary violations · COMPLETE

No project ownership model or cross-folder exception mechanism existed. Map paths to unique owners separately from layers. A null allow list defaults to permission unless denied. A list restricts cross-owner targets. Reject conflicts or overlapping assignments. Match directional exceptions as paired source and destination selectors and require evidence for every violation.

As a package owner I want to constrain cross-team imports and permit specific exceptions.

Add ownership rules to the layer preview. Chromium showed a third finding for a forbidden UI-to-data edge. Following it opened the relationship inspector after application. The fixtures tested allowed, denied, excluded and excepted pairs, reverse edges, ambiguous paths, sibling prefixes, unmapped coverage and missing evidence. The relevant suites passed in `src/test/architecture/rules.test.ts` and `src/test/architecture/dashboard.test.ts`.

Implementation files include `src/core/rules/boundaries.ts`, `src/core/rules/selectors.ts`, `src/core/rules/evaluate.ts`, `src/features/architecture/EdgeLink.tsx`. See [Feature 020](../features/feature-020-module-boundary-violations.md).

Overly broad ownership can cause false positives. Broad exceptions, partial analysis and directory changes may conceal a violation. Package ownership is configured explicitly.

### 021 - Complexity indicators · COMPLETE

File inventory sizes existed but syntax decision counts, nesting and comparable function spans were unavailable. For clean Babel programs, count branches, loops, ternaries, non-default cases, catches and logical expressions. Record one line per decision. Track maximum enclosing control depth, resetting across functions. Compute indexed function size from inclusive declaration spans. Keep file bytes and line counts from inventory.

As a developer I want interpretable syntax indicators with locations before reviewing a large file.

Open Metrics for the nested UI fixture. Chromium showed four decisions and depth four. Decision and declaration locations link to available source. Missing spans and unsupported syntax have explicit unavailable states. The fixtures counted five decisions with depth three, reset within nested functions, ignored comment and string decoys and distinguished a clean zero from failed syntax. Python spans remained measurable. The relevant suites passed in `src/test/architecture/complexity.test.ts` and `src/test/architecture/dashboard.test.ts`.

Implementation files include `src/core/architecture/complexity.ts`, `src/core/contracts/files.ts`, `src/core/parsers/babelJsTsAdapter.ts`, `src/core/parsers/adapterContract.ts`, `src/core/analysis/parseInventory.ts`, `src/features/architecture/MetricDetail.tsx`. See [Feature 021](../features/feature-021-complexity-indicators.md).

Large declarations include comments and whitespace. A long logical expression can inflate counts, and dispatch can hide complexity. No cyclomatic path guarantee. Branch profiles cover JS, JSX, TS and TSX only.

### 022 - Architecture health dashboard · COMPLETE

The sidebar showed partial counts without a full-project analysis view, complexity coverage or policy state. Derive language frequencies, graph counts, external and non-package statements, cycle groups, entry reachability, syntax totals, policy coverage, candidate records and ranked file IDs from the validated full graph. Do not compute a composite health grade.

As a reviewer I want to see coverage, dependencies and findings without losing results to graph filters.

Open Architecture with Enter. The browser showed real language totals, maximum nesting four, empty-project recovery and an error for an invalid policy. Benchmark runs checked the full count after filtering the graph to one node. Dashboard fixtures verified statement categorization, missing measurements, aggregate provenance, empty input and immutable ordering. Browser keyboard and axe checks passed. The relevant suites passed in `src/test/architecture/dashboard.test.ts` and `src/test/architecture/rules.test.ts`.

Implementation files include `src/core/architecture/dashboard.ts`, `src/features/architecture/ArchitectureDialog.tsx`, `src/features/architecture/Overview.tsx`, `src/features/architecture/Metrics.tsx`, `src/features/architecture/architecture.css`, `src/app/WorkspaceToolbar.tsx`, `src/app/App.tsx`. See [Feature 022](../features/feature-022-architecture-health-dashboard.md).

Partial parsing, metadata and selected roots affect totals. A count of zero can reflect limited policy coverage. The dashboard states whether any rule was evaluated.

### 023 - Dependency risk map · COMPLETE

Cycle coloring alone could not explain the combination of review signals on a file. Build five independent signals from cycle membership, non-package unresolved statements, high directed degree, measured syntax and outgoing violations. Use a hub cutoff of at least 3 and at least 75 percent of peak degree rounded up. Syntax starts at 10 decisions or 4 nesting levels. Sort by signal count then path.

As a maintainer I want to prioritize files and inspect why each is highlighted.

Open Risk map after applying the combined policy. Chromium showed all five signals on the UI file, navigated to Metrics and retained the same result in a source-free mobile snapshot. Fixtures exercised exact complexity cutoffs, low degree, a five-signal intersection, absent signals, order reversal and immutability. Each mark has a text explanation and links to supporting detail. The relevant suites passed in `src/test/architecture/dashboard.test.ts` and `src/test/architecture/report.test.ts`.

Implementation files include `src/core/architecture/risk.ts`, `src/features/architecture/RiskMap.tsx`, `src/features/architecture/MetricDetail.tsx`, `src/core/export/architectureReport.ts`. See [Feature 023](../features/feature-023-dependency-risk-map.md).

Fixed thresholds can overemphasize infrastructure or miss a sensitive low-degree file. Missing coverage can suppress signals. Counts are for review priority only and make no security judgment.

### 024 - Architecture rule editor · COMPLETE

The previous application could neither edit nor preview or transfer project rules. Version 1 JSON supports layer, package and empty presets, an entry picker, multipart diagnostics and preview. Reject malformed or oversized files, duplicate JSON keys, unrecognized properties, unsafe paths, missing entries and conflicting names. Editing invalidates preview. Explicit Apply creates a new graph and updates root-dependent metrics. Save persists it.

As a project owner I want to validate changes against the current graph before replacing its policy.

Preview a preset, modify the entries, import an invalid file, then import a valid download. Chromium disabled stale application, rejected invalid input, restored the exact policy and saved it across a reload and snapshot transfer. Tests covered the three presets, strict schema, malformed and oversized input, draft isolation, valid and invalid persisted policies, legacy migration, duplicate keys and project-specific exceptions. The relevant suites passed in `src/test/architecture/rules.test.ts` and `src/test/architecture/report.test.ts`.

Implementation files include `src/features/architecture/RuleEditor.tsx`, `src/features/architecture/EntryPicker.tsx`, `src/core/rules/presets.ts`, `src/core/rules/apply.ts`, `src/core/rules/schema.ts`, `src/core/contracts/jsonKeys.ts`, `src/core/contracts/validateGraph.ts`. See [Feature 024](../features/feature-024-architecture-rule-editor.md).

A syntactically valid policy can model the wrong project. Inspect coverage, exclusions and matches. Presets replace the draft. Closing discards unapplied changes. Use an exported backup before changing a saved policy.

## 3. Engineering quality review

| Area | Finding |
|---|---|
| Architecture and contracts | Graph algorithms, architecture calculations, policy validation, matching, export and React views have distinct modules. Checks covered 155 production modules including static type imports. No cycles or forbidden dependency directions were found. |
| Type safety | Strict TypeScript passed. Graph shape checks include rule configuration, evidence, decision records, counts, actual cycle paths and recomputed metrics. No extra npm dependency, worker protocol change or build service was introduced. |
| Cost | Production HTML grew from 1,997.81 to 2,047.85 kB, gzip from 617.23 to 633.34 kB. Median 800-file worker analysis was 520.6 ms and first display was 1,232.6 ms. Dashboard and risk map took 90.0 and 36.7 ms. These include automation overhead. A 20,000-node chain and ring passed the algorithm fixture independently. See [performance results](../testing/PERFORMANCE_BENCHMARKS.md). |
| Interface and accessibility | Desktop and mobile views offer labeled controls, table-based navigation, focus return and text for risk signals. At 390 by 844 all six sections fit without horizontal overflow. axe-core 4.10.3 reported zero violations for the configured WCAG 2.0 and 2.1 A/AA tags on seven sampled states. |
| Privacy and safety | The product uses client-side static analysis. Local workflows generated no unexpected external requests. Public GitHub behavior was mocked. Rule input is limited to 64 KiB and does not execute scripts. Invalid structures, duplicate JSON keys, unsafe paths and damaged snapshot records were rejected. A source-free snapshot can still expose ownership, internal paths, symbol names and route labels. |
| Persistence | Schema 1.2.0 upgrades validated 1.0.0 and 1.1.0 data in memory. Recomputed metrics can change. Older missing parser evidence remains unavailable until reimport. Applied policies are stored with each project on explicit Save. Keep old backups for rollback. |
| Interpretation | No composite health grade. File and symbol candidates, directory cohesion, high connectivity and syntax cutoffs guide review. The full definitions and counterexamples are in [metrics](../architecture/METRICS.md) and [policy semantics](../architecture/RULES.md). |

## 4. Verification table

Node 24.24.0, npm 11.21.3, Chromium 158.0.8127.0 and Python Playwright 1.62.0 on Linux. Commands use the repository root unless stated. Browser tooling and temporary packaging scripts are external to the product. Replace the browser executable location as needed. See [setup](../testing/TEST_STRATEGY.md).

| Exact command | Run | Exit and result |
|---|---|---|
| `sha256sum ../RepoGraph_Phase_2_Verified.zip` | Yes | 0. Matched 912a036c05ed20cc71c1f41b05c3a19d1bfaff4888c425be2e8814f4890ddaca. |
| `python tests/verify_release.py ../RepoGraph_Phase_2_Verified.zip` | Yes, baseline | 0. All 248 files matched before editing. |
| `npx --no-install tsc --noEmit` | Yes | 0 on baseline, final tree and clean extraction. An intermediate check found an unused local in report generation. It was removed and rechecked. |
| `npx --no-install vitest run` | Yes | 0. Baseline 95 tests. Final 119 of 119 passed in 19 files, including the clean extraction. |
| `node_modules/.bin/vitest run src/test/architecture/cycles.test.ts` | Yes | 0. Three cycle fixtures passed. |
| `node_modules/.bin/vitest run src/test/architecture src/test/coreEngine.test.ts` | Yes, metrics stage | 0. 21 tests passed. |
| `node_modules/.bin/vitest run src/test/architecture src/test/snapshotContracts.test.ts src/test/languages/symbols.test.ts` | Yes, policy stage | 0. 31 tests passed. |
| `node_modules/.bin/vitest run src/test/architecture/complexity.test.ts` | Yes | 0. Three syntax indicator fixtures passed. |
| `node_modules/.bin/vitest run src/test/architecture/dashboard.test.ts` | Yes | 0. Three provenance and signal tests passed. |
| `node_modules/.bin/vitest run src/test/architecture` | Yes | 0. All 24 new tests passed in six files. |
| `node tests/architecture.mjs` | Yes | 0. Baseline 124 modules, final 155. No static cycles or boundary violations. |
| `npm run build` | Yes | 0. Vite 7.3.2 transformed 360 modules. No external runtime bundle. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase01.py` | Yes | 0. Original workflows, recovery, accessibility, network and mobile passed. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase02.py` | Yes | 0. Language, symbol, framework, call, migration and export workflows passed. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js QA_DIR=/tmp python -B tests/browser/phase03.py` | Yes | 0 after correcting a Playwright selector with path delimiters. Verified rule diagnostics, preview, application, evidence, persisted settings, mobile and empty-state recovery. |
| `REPOGRAPH_BENCHMARK=1 node_modules/.bin/vitest run src/test/performance.test.ts --reporter=verbose --disableConsoleIntercept` | Yes | 0. Warm-up and 20, 200 and 800-file chains, three runs each. |
| `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/benchmark.py` | Yes | 0. Nine independent browser runs. Full inventory count verified with a one-node filter active. |
| `cmp package.json ../phase2-final/RepoGraph/package.json` | Yes | 0. Unchanged. |
| `cmp package-lock.json ../phase2-final/RepoGraph/package-lock.json` | Yes | 0. Unchanged. |
| `python -B ../package3.py` | Yes, packaging helper | 0. Generated the inventory, repository ZIP and standalone report. |
| `python tests/verify_release.py ../RepoGraph_Phase_3_Verified.zip` | Yes | 0. Checked documentation, safe names, CRC and file bytes. |
| `python -m zipfile -t ../RepoGraph_Phase_3_Verified.zip` | Yes | 0. ZIP integrity passed. |
| `python -m zipfile -e RepoGraph_Phase_3_Verified.zip phase3-final` | Yes, from parent | 0. Extracted to a fresh directory. |
| `npm ci --legacy-peer-deps --no-audit --fetch-retries=1` | Yes, extracted copy | 0. Locked install passed. npm reported environment proxy and esbuild script policy warnings. |
| `python tests/verify_release.py` | Yes, extracted copy | 0. Verified 70 records, expected completion range and local links. |
| `cmp dist/index.html ../../RepoGraph/dist/index.html` | Yes, extracted copy | 0. Rebuilt production HTML matched byte for byte. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase01.py` | Yes, extracted copy | 0. Regression suite passed. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase02.py` | Yes, extracted copy | 0. Phase 2 suite passed. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase03.py` | Yes, extracted copy | 0. Dashboard and policy suite passed. |
| `python tests/verify_release.py ../../RepoGraph_Phase_3_Verified.zip` | Yes, extracted copy | 0. All 293 source and configuration files matched after the rebuild. |
| `python -B ../smoke.py ../RepoGraph_Phase_3_Verified.zip` | Yes, external QA helper | 0. Imported the complete ZIP in RepoGraph and downloaded the resulting snapshot. |
| Lint | NOT RUN | No lint script or configuration exists. |

No baseline command failed. Two exact test expectations changed from 1.1.0 to 1.2.0 for the new graph version. Separate checks cover both legacy versions. No pre-existing test was removed. No unresolved release-gate failure remains.

## 5. Regression report

| Workflow | Actual outcome |
|---|---|
| Import and analyze | Valid ZIP, unsafe archive rejection, partial results, cancellation and retry, worker fallback, local-only and offline use after page load passed. |
| Graph selection | Node and relationship inspection, keyboard Table View, exact loop selection and real source evidence passed. |
| Search and filtering | File and evidence filters, code and symbol lookup, full inventory dashboard under filtering and empty search results passed. |
| Paths and source | Dependency path, call path, exact cycle witness, entry depth, framework positions, definitions, references and source-unavailable states passed. |
| Save and restore | Workspace reload preserved the applied rules. Legacy migration, malformed policy rejection, empty project, corrupted storage and transaction failure handling passed. |
| Exports | JSON, Markdown, SVG, Mermaid and CSV downloads passed. Rule-file export and reimport matched. A source-free snapshot reproduced all five review signals on the combined fixture. |
| Delete and clear | Confirmed project deletion and clearing local data passed. |
| Static build | Browser suites served the built HTML under /repograph/ on a loopback server. No live deployment was made. |

RepoGraph imported its own 293-file release with 182 analyzed files, 111 metadata records, 522 resolved edges, 1,260 evidence statements and 209 external imports. The result had no parser errors, unresolved local imports or cycle groups. The one credential-pattern candidate was the existing synthetic token test. A clean graph scan cannot guarantee the absence of every defect.

## 6. Documentation and registry

Updated all eleven feature files, the [index](../features/FEATURE_INDEX.md), [registry](../features/PHASE_STATUS.md), [architecture overview](../architecture/SYSTEM_OVERVIEW.md), data flow, security and performance guidance, [ADR 003](../architecture/ADR/003-phase-three.md), [test scenarios](../testing/MANUAL_QA.md), release instructions, [README](../../README.md) and [changelog](../../CHANGELOG.md). The [implementation plan](PHASE_03_PLAN.md) records the baseline and ordered checks. The registry contains 24 complete, 35 partial baseline assessments and 11 planned features.

## 7. Artifact

**RepoGraph_Phase_3_Verified.zip** accompanies this report. It has one RepoGraph folder containing all 293 files. Relative to Phase 2, 205 files are byte-identical, 43 were edited, 45 were added and none removed. See the [file inventory](CHANGES_03.md). It includes source, tests, documentation, workflow, configuration and lockfile. It excludes dependencies, cache folders, local environment data, build output, version control history, temporary logs and QA binaries. CRC, unique safe relative names, no symlinks, byte comparison, clean installation, tests and reproducible build all passed.

## 8. Remaining work

No incomplete acceptance item is known for Features 014 through 024 within the documented scope. The analysis is static. Branch and nesting indicators require a clean Babel parse. Coverage of unresolved imports and references affects candidates. Only explicitly mapped dependencies receive policy checks. Syntax data in a source-free snapshot cannot be independently authenticated. Measurements are for synthetic workloads. Browser verification was limited to Chromium. Live GitHub, external hosting, cold offline startup, other browser engines, live assistive technologies, lint and an external vulnerability audit were not run.

## 9. Next macro-phase

Phase 4, Features 025 through 034, covers graph exploration, navigation, rendering and customization. It depends on the verified graph IDs, evidence, measurements and existing navigation. It has not started and requires explicit confirmation.
