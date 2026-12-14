# RepoGraph Phase 1 verification

12 December 2026

## 1. Macro-phase summary

**COMPLETE.** Phase 1 covers repository truth, architecture, contracts and reliability, Features 001 through 008. The original product, lockfile, Pages workflow and both original test files remain. Import, inspection, search, saving and exporting have passed the Phase 1 checks. The full ten-phase roadmap remains open.

## 2. Feature-by-feature results

### 001 - Baseline audit and feature inventory | COMPLETE

A starter-era audit and grouped statuses obscured the capabilities of the supplied product. Inspected all 49 files, CRCs, dependencies, scripts, data flow, storage, requests and Pages setup. Recorded the original typecheck, 17 tests and build. Indexed 70 requirements individually against available evidence.

Checked the original ZIP and compared the inventory with registry rows. Counts and local links passed. Rejected the old grouped completion claims as insufficient evidence.

**Files and evidence** include `docs/architecture/BASELINE_AUDIT.md` and `docs/features/FEATURE_INDEX.md`. [Feature 001](../features/feature-001-baseline-audit-and-feature-inventory.md) lists the affected modules, tests and acceptance checks.

A dependency import site is evidence of use only. Original interactive accessibility, network timing and hosted Pages behavior had no verified baseline.

### 002 - Feature-based architecture | COMPLETE

App, LandingScreen, LeftSidebar, RightInspector and the modal collection combined independent workflows. Separated application composition, import controller, panels, drawers, dialogs, status bar and toolbar. Split analysis stages, exports and domain records. Retained compatibility barrels, existing graph algorithms and libraries.

Resolved imports across 91 production modules with no static import cycles including type imports or prohibited dependencies. Browser checks followed the full workflow, including the keyboard table and drawer.

**Files and evidence** include `src/app/App.tsx` and `src/app/WorkspaceToolbar.tsx`. [Feature 002](../features/feature-002-feature-based-architecture.md) lists the affected modules, tests and acceptance checks.

Static import analysis cannot establish every interaction or lazy runtime condition. The app still coordinates workspace-level state. The full ownership map lists the feature modules.

### 003 - Canonical graph contracts and schema | COMPLETE

The v1 snapshot reader accepted malformed nested data and storage records were trusted on read. Kept schema 1.0.0. Added typed declarations and validators for project, file, derived folder, symbols, metrics, edges, evidence, diagnostics, summary and persisted records. Checked endpoints, positions, duplicate file and edge IDs and cross-record counts.

Loaded the pre-change fixture, round-tripped full and source-free JSON, and rejected malformed roots, unknown versions, duplicate IDs, invalid nested records and broken references. Browser save, reload and snapshot import passed.

**Files and evidence** include `src/core/contracts/types.ts` and `src/core/contracts/files.ts`. [Feature 003](../features/feature-003-canonical-graph-contracts-and-schema.md) lists the affected modules, tests and acceptance checks.

Schema checks assess structure rather than the truth of submitted claims. Custom fields and unknown versions can be rejected. Reimport the source ZIP to regenerate the record.

### 004 - Diagnostics and error recovery | COMPLETE

Failed storage operations could appear empty or successful. Long imports shared UI execution and had weak failure isolation. Introduced typed operation stages, recovery text and structured diagnostics. A failed file retains its own status. Import jobs reject stale updates, signal cancellation and terminate workers. Reads isolate damaged records. Save, delete and clear await transaction completion.

Cancelled before and during analysis. Tested bad worker messages, mixed syntax, malformed preferences, public HTTP failure and retry. Browser tests simulated missing workers, blocked storage, a corrupt row and an aborted write. The aborted transaction produced no success toast.

**Files and evidence** include `src/core/diagnostics/operationError.ts` and `src/workers/analysisProtocol.ts`. [Feature 004](../features/feature-004-diagnostics-and-error-recovery.md) lists the affected modules, tests and acceptance checks.

Fallback cannot interrupt synchronous operations instantly. Browser quota, download permission and network behavior vary. A completed download request cannot prove a user retained the file.

### 005 - ZIP safety and resource limits | COMPLETE

The previous archive loader could normalize names or inflate a member before enforcing critical checks. Preflighted directory offsets, local headers, descriptors, ranges, encoded names, file modes, entry count and declared sizes. Checked actual streamed expansion and CRC. Enforced relative path, depth, byte and retention limits before parsing.

Verified stored and compressed UTF-8, exact and exceeded sizes, duplicate names, absolute paths, traversal, deep paths, links, binary bytes, malformed headers, expansion beyond declared output, wrong CRC and cancellation. Public blob failure returned a ZIP fallback.

**Files and evidence** include `src/core/archive/pathUtils.ts` and `src/core/archive/zipDirectory.ts`. [Feature 005](../features/feature-005-zip-safety-and-resource-limits.md) lists the affected modules, tests and acceptance checks.

Encrypted, ZIP64, split, unsupported compression and non-UTF-8 names may require repacking. Conservative filters may skip usable files. Byte limits cannot guarantee that all devices have enough memory.

### 006 - Evidence and confidence | COMPLETE

Direct import syntax and inferred symbol use could share the same certainty label. Added confirmed, inferred, unresolved and unsupported semantics. Preserved source file, statement location, kind, resolution method and explanation. Filtered edges recompute certainty from retained statements. File details, edge inspector, Health, state filters and Markdown expose evidence.

Checked distinct states, one-based location preservation including non-LF input, query matches, mixed-edge filtering and report text. The keyboard-selected edge displayed the inferred call and state:inferred found both participating files.

**Files and evidence** include `src/core/analysis/evidence.ts` and `src/core/analysis/linkRelationships.ts`. [Feature 006](../features/feature-006-evidence-and-confidence.md) lists the affected modules, tests and acceptance checks.

Shadowed names can produce spurious inferred calls. Runtime dispatch can hide actual dependencies. A confirmed import does not prove execution. Historical findings keep their original evidence until reanalysis.

### 007 - Dependency resolution | COMPLETE

Relative and root alias lookup existed but nested configuration, local manifests and competing targets were incomplete. Added scoped JS and TS configuration, safe JSONC parsing, alias lookup, extension candidates and local manifest indexing. Resolve relative files, barrels, re-exports, supported package subpaths, literal dynamic imports, CommonJS and Python package paths. Ambiguous or unsupported choices keep a reason.

Passed aliases, barrel indexes, JS-to-TS extensions, scoped manifests, explicit exports, re-exports, literal import and require, duplicate or absent targets, conflicting extensions and both Python package path styles. Invalid JSONC produced recoverable diagnostics.

**Files and evidence** include `src/core/resolution/dependencyResolver.ts` and `src/core/resolution/scopedConfigs.ts`. [Feature 007](../features/feature-007-dependency-resolution.md) lists the affected modules, tests and acceptance checks.

No full TypeScript compiler, bundler or Python runtime. Competing conditions, wildcard exports and config inheritance can remain unsupported. Indexed local package names may overstate workspace membership. Dynamic paths can be missed.

### 008 - Parser adapter foundation | COMPLETE

The original adapter interface lacked a central runtime registry and the analysis stage selected parsers directly. Registered the Babel and existing Python adapters under a shared contract. Language classification selects one adapter. Normalized imports, usages, declarations, positions and diagnostics enter the same pipeline. Parser exceptions are isolated from unrelated files.

Confirmed unique advertised language ownership, known capabilities, unregistered metadata behavior, mixed good and bad syntax, legacy JS and Python cases, unsupported expressions and both isolated demos.

**Files and evidence** include `src/core/parsers/adapterContract.ts` and `src/core/parsers/adapterRegistry.ts`. [Feature 008](../features/feature-008-parser-adapter-foundation.md) lists the affected modules, tests and acceptance checks.

The Python adapter is line-based and cannot validate arbitrary syntax. Strings and name shadowing can cause false positives and runtime loading can hide imports. The next phase owns broader language work.

## 3. Engineering quality review

- **Architecture and type safety.** React composition, feature-owned components, domain functions and the versioned worker are separated. Strict typecheck passed. The runtime and static dependency check found no cycles or prohibited imports across 91 production modules.
- **Performance.** The 800-module production benchmark had median worker analysis of 442.3 ms and median time to the first graph view of 1,099.1 ms. HTML grew from 354.60 to 463.10 kB gzip with the worker and fallback. [Measurements](../testing/PERFORMANCE_BENCHMARKS.md) cover three sizes and disclose timing boundaries.
- **Accessibility and responsive behavior.** Keyboard selection, Escape, focus restoration, graph table and reduced-motion interactions passed. axe-core 4.10.3 reported zero violations in the landing and table-with-inspector states for WCAG 2.0 and 2.1 A and AA tags. Visual checks covered desktop and tablet, with mobile automation at 390 by 844.
- **Security and privacy.** ZIP preflight, bounded output, checksum enforcement, nested schema checks and escaped exports were exercised. No external HTTP requests were observed in the local workflow. Public GitHub responses were simulated. No third-party live service or deployment was required.
- **Persistence.** Version 1 workspaces and schema 1.0.0 remain readable. An original serializer fixture and current round trips passed. A corrupt record remained isolated from valid saves. Analysis-only JSON clears source and statement text. Paths and other metadata remain sensitive.

## 4. Verification table

All rows below ran unless explicitly marked. Environment used Linux x86-64, Node 24.24.0, npm 11.21.3 and Chromium 158.0.8127.0. npm reported an environment configuration warning about http-proxy. It did not prevent installation or verification.

| Command or check | Supplied baseline | Phase 1 |
|---|---|---|
| `npm ci --legacy-peer-deps --no-audit --fetch-retries=1` | Exit 0, 160 packages | Exit 0 in fresh extraction |
| `npx --no-install tsc --noEmit` | Exit 0 | Exit 0 |
| `npx --no-install vitest run` | Exit 0, 17 tests in 2 files | Exit 0, 69 tests in 7 files |
| `npm run build` | Exit 0, 229 modules | Exit 0, 289 modules, 1,598.62 kB HTML |
| `node tests/architecture.mjs` | Absent | Exit 0, 91 modules |
| `python tests/verify_release.py` | Absent | Exit 0, 70 IDs and local links |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python tests/browser/phase01.py` | Absent | Exit 0, desktop, recovery and mobile |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../../qa/node_modules/axe-core/axe.min.js python tests/browser/phase01.py` | Absent | Exit 0, fresh extraction |
| `node_modules/.bin/vitest run src/test/capture.test.ts` | Exit 0, temporary original fixture capture | Replaced by reproducible performance test and saved v1 fixture |
| `REPOGRAPH_BENCHMARK=1 node_modules/.bin/vitest run src/test/performance.test.ts --reporter=verbose --disableConsoleIntercept` | Separate capture | Exit 0 |
| `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/benchmark.py` | Absent | Exit 0, nine runs |
| `python tests/verify_release.py ../RepoGraph_Phase_1_Verified.zip` | Absent | Exit 0, CRCs, membership and byte checks |
| Lint | No configured script or rules | No lint command run |

No supplied gate failed. During implementation, automated checks identified nested interactive controls, contrast problems, graph keyboard selection and a narrowed TypeScript predicate. A self-import also caught a type-only dependency cycle between package lookup and resolution. The shared outcome type now lives in the relationship contracts. The expanded architecture check caught the original cycle and passed after the change. Tailwind scans the source and HTML explicitly to keep documentation and generated files from changing the CSS. The fixes passed reruns. An initial benchmark waited for all DOM nodes despite React Flow virtualization. The corrected test measures time to first display and checks every node and edge in JSON.

## 5. Regression report

The [QA record](../testing/MANUAL_QA.md) contains the steps. In the production app, the original ZIP yielded 49 files, 33 analyzed modules, 16 metadata records, 84 local edges and 188 evidence statements. There were no local resolution failures or fatal parser errors.

| Flow | Observed result |
|---|---|
| Import and analyze | Valid compressed ZIP, both demos in the engine, malformed archive rejection, cancellation, retry and partial results passed. |
| Graph and keyboard | Real worker, canvas, edge selection with Enter, table row selection and inspector passed. |
| Search and navigation | State filters, empty query results, source lookup, dependency path and source dialog focus passed. |
| Save, reload and delete | Valid restore, corrupt row warning, delete cancellation, confirmation, clear and failed transaction passed. |
| Exports and import | JSON, SVG, CSV, Mermaid and Markdown downloads inspected. JSON reimport and malformed snapshot rejection passed. |
| Static hosting and privacy | Production HTML served from /repograph/ on loopback. Local import worked offline after loading. Local-only preference survived reload. |

## 6. Documentation and registry

[Feature index](../features/FEATURE_INDEX.md) and [phase status](../features/PHASE_STATUS.md) contain 70 matching IDs. Eight are COMPLETE, 46 PARTIAL and 16 PLANNED. The 62 later entries describe the supplied repository and remaining requirements. See the [baseline](../architecture/BASELINE_AUDIT.md), [system overview](../architecture/SYSTEM_OVERVIEW.md), [decision record](../architecture/ADR/001-phase-one.md), [change inventory](CHANGES.md) and [changelog](../../CHANGELOG.md).

## 7. Artifact

**RepoGraph_Phase_1_Verified.zip** contains the complete RepoGraph source directory, configuration, manifests, unchanged lockfile and Pages workflow, tests and documentation including this report. Every file passed CRC and byte comparison with the working tree. The archive was extracted into an empty directory and the locked install, strict typecheck, full tests, architecture check, documentation check, build and browser tests were repeated. Dependencies, caches, build output, logs, private inputs, version history and temporary tools are excluded.

## 8. Remaining work

No known outstanding acceptance item for Phase 1. Coverage is limited to the tested configurations. No live GitHub request, hosted Pages deployment, Firefox, WebKit, screen-reader session or cold offline launch was verified. Python remains heuristic. Dynamic runtime behavior, complex package choices and arbitrary syntax are outside these contracts. Sparse benchmark results cannot predict every repository. Later phase requirements remain separately tracked.

## 9. Next macro-phase

Phase 2 covers language intelligence, framework analysis, symbols and static relationships, Features 009 through 013. It depends on the Phase 1 contracts, adapters, resolver and evidence. Work stops here pending explicit authorization.
