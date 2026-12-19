# Test strategy

Install from the lockfile, then run from the repository root.

```sh
npm run check:dependencies
npm ci --ignore-scripts --legacy-peer-deps --no-audit --fetch-retries=1
npm ls --all
node tests/graph_schema.mjs
npx --no-install tsc --noEmit
npx --no-install vitest run
node tests/architecture.mjs
python tests/verify_release.py
npm run build
```

Phase 9 adds an AST lint script. Earlier test records describe their original tooling. The original engine and hygiene suites remain in place. archiveLimits exercises directory and inflation limits. snapshotContracts imports the original v1 fixture and mutates nested records. analysisFoundation covers adapters, evidence, resolution, worker protocol and filtering. recovery covers both demos, mocked public requests, malformed inventory, settings and escaped output. performance checks chain sizes. The separate architecture check checks both emitted runtime imports and static TypeScript declarations, resolving aliases and type-only dependencies.

## Browser environment

The test harness requires Python 3, Playwright and Chromium. The application requires none of those test tools at runtime. The optional axe scan runs when AXE_JS points to axe.min.js. A missing AXE_JS prints a skip. For the recorded run, Playwright 1.62.0 and axe-core 4.10.3 were installed outside the product dependencies.

```sh
python -m pip install playwright==1.62.0
python -m playwright install chromium
npm install --prefix ../qa --no-audit --no-fund --ignore-scripts axe-core@4.10.3
AXE_JS=../qa/node_modules/axe-core/axe.min.js python tests/browser/phase01.py
AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase02.py
```

Use CHROMIUM_BIN for an existing compatible executable. The script starts a loopback static server, creates isolated profiles, downloads into temporary browser storage and closes the server. Review [scenarios](MANUAL_QA.md), [benchmarks](PERFORMANCE_BENCHMARKS.md) and [actual commands](../release/PHASE_02_REPORT.md). Browser automation is separate from the unchanged Pages workflow.

## Phase 2 checks

Run `node_modules/.bin/vitest run src/test/languages` for the six focused suites. They analyze virtual source projects through the public pipeline. Python, Java and Go include import, declaration, resolver and invalid-source cases. Framework checks cover import provenance and false positives. Symbol and call suites cover deterministic repeated scans, cross-module resolution, callbacks, uncertainty, cancellation, corruption and compatibility. Keep the complete Phase 1 suite as a regression gate. The production browser test uses an eleven-file ZIP, navigates real source evidence, exercises the mobile drawer and verifies downloaded data. It requires the same browser setup as the first suite.

## Phase 3 checks

Run `node_modules/.bin/vitest run src/test/architecture` for cycles, candidates, metrics, policies, syntax indicators, dashboard, signals, migrations and report output. Run `AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase03.py` after the production build using the same Chromium setup. QA_DIR optionally receives screenshots. Both earlier browser suites remain regression gates. Two previous exact version assertions now expect schema 1.2.0. The 1.0.0 fixture is unchanged and the new suite additionally verifies 1.1.0 workspaces, source-free policy snapshots and canonical measurement checks. See the [Phase 3 report](../release/PHASE_03_REPORT.md).

## Phase 4

Run `node_modules/.bin/vitest run src/test/exploration` for layout, graph, search, state, storage and legend cases. Repeat the full checks above. With a built application, run all four browser suites. In the same browser environment, use `AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase04.py`. Set CHROMIUM_BIN when using a custom Chromium path. It serves a local subpath and checks real ZIP imports, five layout geometries, keyboard behavior, nested UI, reduced motion, contrast, storage and a 400-file overview. See [timings](PERFORMANCE_BENCHMARKS.md) and [results](../release/PHASE_04_REPORT.md).

## Phase 5

Run `node_modules/.bin/vitest run src/test/source src/test/insights` and the full checks. Serve the production build through the five Phase 1 through 5 browser suites. The new command is `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase05.py`. Adjust the two paths to a local Chromium executable and axe script. Include the axe file to run accessibility assertions. The new suite uses generated ZIP and snapshot fixtures, a static subpath and simulated worker delay and unavailability. Run `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/source_benchmark.py` for four-mode search and comparison. See [benchmark results](PERFORMANCE_BENCHMARKS.md) and the [release record](../release/PHASE_05_REPORT.md).

## Phase 6

Use `node tests/graph_schema.mjs` and `node_modules/.bin/vitest run src/test/export` alongside the standard checks. Run all six browser suites after building. Keep tools for file verification outside the runtime installation. The release used Chromium 158, Python Playwright 1.62.0, pypdf 6.21.4, jsonschema 4.26.0, axe-core 4.10.3, Mermaid 11.17.2 and Marked 15.0.12.

For example, install the Python test libraries in a separate environment and the JavaScript consumers in a sibling qa directory. Use a matching Chromium executable. Browser scripts start temporary loopback servers. The Phase 6 suite opens local JS files only and denies renderer network requests.

```sh
python -m pip install playwright==1.62.0 pypdf==6.21.4 jsonschema==4.26.0
python -m playwright install chromium
npm install --prefix ../qa --no-audit --ignore-scripts axe-core@4.10.3 mermaid@11.17.2 marked@15.0.12
export AXE_JS=../qa/node_modules/axe-core/axe.min.js
export MERMAID_JS=../qa/node_modules/mermaid/dist/mermaid.min.js
export MARKED_JS=../qa/node_modules/marked/lib/marked.umd.js
python -B tests/browser/phase06.py
python -B tests/browser/export_benchmark.py
```

Set CHROMIUM_BIN if using a custom executable. The suite verifies the native print button separately from PDF generation by Chromium. The browser cannot choose an operating-system print destination on behalf of the user. See the [measurements](PERFORMANCE_BENCHMARKS.md) and [Phase 6 report](../release/PHASE_06_REPORT.md).

## Phase 6.1

Keep the Phase 6 setup. Install Pillow in the Python QA environment with `python -m pip install Pillow==13.0.0`. Use a recent Node 22 or 24 runtime. After building, run the previous suites and these commands.

```sh
npx --no-install vitest run src/test/export/png.test.ts src/test/export/pngEncoding.test.ts
python -B tests/browser/phase061.py
python -B tests/browser/png_benchmark.py
```

Set AXE_JS for all accessibility assertions and CHROMIUM_BIN if needed. Set RG_PNG_EXAMPLE to a new file path to retain the 16K demo. The PNG suite runs offline after page load. Pillow, zlib and CRC checks are independent of the production writer. A separate single-canvas render checks the strip output in the same browser at 4K with a mean error tolerance of 0.1 per channel out of 255. Large exports are verified without allocating a full 16K canvas. See [the report](../release/PHASE_06_1_REPORT.md).

## Phase 7

Keep the Phase 6.1 environment, run all preceding suites and include the two files emitted by npm run build. Use the same CHROMIUM_BIN and AXE_JS environment variables for the checks below.

```sh
npx --no-install vitest run src/test/workspaces
python -B tests/browser/phase07.py
python -B tests/browser/benchmark.py
python -B tests/browser/incremental_benchmark.py
python -B tests/verify_release.py ../RepoGraph_Phase_7_Verified.zip
```

Phase 7 creates isolated contexts and a temporary static subdirectory. It verifies an actual ZIP import, IndexedDB records, download bytes, revision conflicts, quota denial, reload, mobile layout, worker revisions and offline navigation. The release test swaps only temporary copies of the static artifacts and disables HTTP caching to distinguish consecutive deployments within one second. It tests failed integrity, a changed build, damaged cache, repair and scoped cleanup while preserving an unrelated cache. The benchmark compares independent fresh contexts with the warm update and fails if normalized graph contents differ.

## Phase 8

Use the previous browser dependencies. The Phase 8 accessibility check additionally loads Guidepup virtual screen reader 0.33.0 in a test page only. This reproducible setup keeps test tools outside the app. Use the installed esbuild binary from the lockfile.

```sh
npm install --prefix ../qa8 --ignore-scripts --no-audit --save-exact @guidepup/virtual-screen-reader@0.33.0
node_modules/.bin/esbuild ../qa8/node_modules/@guidepup/virtual-screen-reader --bundle --format=iife --platform=browser --global-name=Guidepup --outfile=../qa8/reader.js
export RG_READER=../qa8/reader.js
npx --no-install vitest run src/test/trust
python -B tests/browser/phase08.py
python -B tests/browser/phase08_benchmark.py
python -B tests/verify_release.py ../RepoGraph_Phase_8_Verified.zip
```

Set AXE_JS and RG_READER to run both checks. Without RG_READER the virtual pass is explicitly skipped. Run phase01 through phase08 including phase061 separately on the built app. The privacy suite intercepts public responses and records host, method, headers and body. Other cases require only local document requests. See [manual results](MANUAL_QA.md), [benchmark method](PERFORMANCE_BENCHMARKS.md) and [registry-based dependency review](../dependencies/REVIEW.md).

## Phase 9 contributor and CI checks

Use a clean Node 24, npm 11 and Python 3.12 environment. The [contribution steps](../../CONTRIBUTING.md) install the exact project lock with scripts disabled. The deterministic checks run with npm run verify. For the CI browser gate, install test-only dependencies outside the project.

```sh
python -m pip install playwright==1.62.0
python -m playwright install chromium
npm install --prefix ../qa --ignore-scripts --no-audit --save-exact axe-core@4.10.3
export AXE_JS=../qa/node_modules/axe-core/axe.min.js
npm run ci
```

Set CHROMIUM_BIN to a local executable if needed. The CI wrapper exits with an error if AXE_JS is missing. It copies the production files under a /RepoGraph/ path and launches isolated browser contexts. It checks commands, onboarding, preferences, local-only requests, extensions, profile validation and persistence, decisions, component evidence, keyboard behavior and axe results. Use the earlier QA setup for the complete regression run, including Mermaid, Marked, PDF, PNG and virtual-reader checks.

The lint script parses application, test and Vite sources with TypeScript and checks debugger statements, explicit any, dynamic execution, product console use, raw JSX HTML and loose equality except null checks. A synthetic negative fixture exercises all six rules. The deployment check verifies exactly two regular files, the HTML digest in the generated worker, scope-relative resolution and referenced workflow scripts. A pull request cannot trigger the deployment job. The separate host-side workflow requires a repository with Pages enabled and the relevant permissions. No public publish is needed to run the local gates.

To run the new checks directly after building, use `npx --no-install vitest run src/test/workflows`, `python -B tests/browser/phase09.py` and `python -B tests/verify_release.py ../RepoGraph_Phase_9_Verified.zip`. Set the environment variables above before browser runs. The release procedure also compares rebuilt output bytes and all source entries.
