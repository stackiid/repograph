# Integrated acceptance

Use an extracted source tree, Node 24 with npm 11, and Python 3.12 in an isolated environment. Run from RepoGraph on a Linux development host. The commands below match the checks before the Pages deployment job. Browser tools run only in test contexts. Choose a separate directory for their dependencies.

```sh
set -e
npm run check:dependencies
npm ci --legacy-peer-deps --ignore-scripts --no-audit
npm ls --all
python -m pip install playwright==1.62.0 pypdf==6.21.4 jsonschema==4.26.0 Pillow==13.0.0
python -m playwright install --with-deps chromium
qa="$(mktemp -d)"
npm install --prefix "$qa" --ignore-scripts --no-audit --no-fund --save-exact axe-core@4.10.3 mermaid@11.17.2 marked@15.0.12 @guidepup/virtual-screen-reader@0.33.0
node_modules/.bin/esbuild "$qa/node_modules/@guidepup/virtual-screen-reader" --bundle --format=iife --platform=browser --global-name=Guidepup --outfile="$qa/reader.js"
export AXE_JS="$qa/node_modules/axe-core/axe.min.js"
export RG_READER="$qa/reader.js"
export MERMAID_JS="$qa/node_modules/mermaid/dist/mermaid.min.js"
export MARKED_JS="$qa/node_modules/marked/lib/marked.umd.js"
npm run ci
npm run benchmark
```

If a compatible Chromium is available, set `CHROMIUM_BIN` to its absolute path and skip browser installation. The install with system dependencies may require admin rights. For a prepared host the Playwright Chromium install alone is sufficient. Use normal Python assertions. The default runs suites sequentially. Optionally export `RG_QA_JOBS=3` to run three in parallel on a host with sufficient memory. Measure benchmarks separately.

## How to interpret the gates

- `npm run verify` checks dependencies, TypeScript, AST lint, unit and integration tests, schema, architecture, production build, Pages output and workflow, packaging tests and document evidence. It requires no browser or registry after installation.
- `npm run test:browser` runs the workflow and integration smoke tests with axe after a build. `npm run test:release` runs all 16 suites after `npm run build:review`. It requires the four QA bundles above, Python consumers and successful axe results in every suite. It also requires a virtual reader pass. `npm run ci` runs verify and the complete browser gate.
- `npm run benchmark` enforces the previously recorded budgets. For additional workloads run `python -B tests/browser/NAME.py` with NAME set to benchmark, renderer, source_benchmark, export_benchmark, png_benchmark and incremental_benchmark. See [measurements](PERFORMANCE_BENCHMARKS.md).
- Inspect the diff and license inventory, run the [interaction checklist](MANUAL_QA.md) and follow the [release process](../release/RELEASE_PROCESS.md) for real build upgrades, archive comparisons and a clean rebuild. Automated checks can miss confusing labels, visual defects and problems on particular devices.

## Controls comparison

UI 6 adds six scans for a total minimum of 121 across 17 suites. Read [review checks](../ui/REVIEW.md). Test alternative engines with `RG_REVIEW_ENGINES=firefox,webkit python -B tests/browser/phaseui06.py`. The same-origin migration uses `python -B tests/browser/phase10_upgrade.py /path/to/phase10/dist`. Supply the original Phase 10 production directory. Test the last approved UI build separately with `RG_UI_PREVIOUS=/path/to/ui5/dist python -B tests/browser/phaseui01.py`.

UI 5 adds nine scans, bringing the release minimum to 115. Follow [the editor walkthrough](../ui/WORKSPACE.md). Use `RG_EDITOR_ENGINES=firefox,webkit python -B tests/browser/phaseui05.py` for the optional cross-engine pass. The loader check holds a same-origin navigation locally. Set `RG_EDITOR_SHOTS` to an empty folder outside the repository for captures. Use a matched Phase 4 build for the upgrade.

UI 4 adds 10 scans and the [import checks](../ui/GUIDED_IMPORT.md). Set `RG_IMPORT_ENGINES=chromium,firefox,webkit` for the optional cross-engine pass of `python -B tests/browser/phaseui04.py`. UI 3 adds public routes, private data isolation, local contact responses, history, source geometry and 23 axe scans. Use `RG_SITE_ENGINES=chromium,firefox,webkit python -B tests/browser/phaseui03.py` for comparison after installing browsers. Use `python -B tests/browser/home_benchmark.py` for three local cold and warm runs at each of two widths and two network profiles. Event Timing durations describe the demo interaction only. Values below the 16 ms reporting threshold can read zero.

UI 1 adds the journey, contrast and route rehearsal. UI 2 adds a standalone gallery plus production controls. Use `python -m playwright install --with-deps firefox webkit` on a prepared host, then `RG_CONTROL_ENGINES=chromium,firefox,webkit python -B tests/browser/phaseui02.py`. These focused comparison checks supplement the full Chromium gate. Native desktop and phone screen readers still require manual checks.

## Acceptance coverage

The browser column gives the phase script suffix under `tests/browser/phase`. Numbered ranges link back to the [feature records and implementation tests](../features/PHASE_STATUS.md). The [Phase 10 report](../release/PHASE_10_REPORT.md) records this release's results.

| Features | Behavior exercised | Browser |
|---|---|---|
| 001 to 008 | Clean subpath, separate demo, ZIP bounds and failures, cancel and retry, worker or fallback, partial analysis, storage damage | 01, 07, 09 |
| 009 to 013 | Language scope, aliases, framework and symbol evidence, call and data-flow uncertainty, legacy restore | 02 |
| 014 to 024 | Cycle membership, formulas, candidates, risk reasons, architecture rule configuration, invalid rules and saved findings | 03 |
| 025 to 034 | Five layouts, graph and table selection, path directions, focus depth, clusters, contributors, search and filters, palette, history, bookmarks, legend, overview | 01, 04 |
| 035 to 042 | Inert source, bounded project search, definitions, references, impact, comparisons and qualified routes, components and tests | 02, 05 |
| 043 to 049 and 6.1 | Real downloads, XML and image decode, CSV cells, Mermaid render, Markdown, JSON schema, portable snapshot import, PDF reader, PNG pixel rows and metadata | 06, 061, 10 |
| 050 to 054 | Persisted dashboard, notes and views, draft recovery, quota, save, reload, delete, clear, update parity and offline cache recovery | 01, 07, 10 |
| 055 to 060 | Network inventory, strict mode, masks, reviewed diagnostics, keyboard, virtual reader, reduced motion, timing samples and dependency policy | 08, 10 and benchmark |
| 061 to 069 | Onboarding, preferences, commands, bundled extensions, profiles, journal and JSX relationships, contribution templates and Pages automation | 09 and static gates |
| 070 | Competing writes, source-free keys, contradictory evidence, offline migration and round trips, upgrade and ZIP checks | 10 and release checks |

Hostile path, decompression and resource-limit fixtures run with the unit tests. They also cover nested snapshot validation, malformed messages, escaping, CSV formulas, sensitive strings and extension manifests. Network assertions distinguish loading the static app, optional installation or updates and explicitly requested public import. Tests use synthetic repositories, mocked GitHub responses and local servers. Never substitute a private upload for a fixture.

## UI Phase 7

The release suite now includes 18 suites and at least 126 axe scans. Complete the setup above. Set RG_UI_PREVIOUS to the prior verified site directory before running CI for a same-origin UI 6 upgrade. Use the optional commands below with the actual extracted comparison locations.

```sh
python -B tests/browser/phaseui07.py
RG_RELEASE_ENGINES=firefox,webkit python -B tests/browser/phaseui07.py
npm run package:source -- ../RepoGraph_UI_Phase_7_Verified.zip
python -B tests/verify_release.py ../RepoGraph_UI_Phase_7_Verified.zip
python -B tests/release/site_audit.py ../RepoGraph_UI_Phase_7_Verified.zip
python -B tests/browser/archive_parity.py ../RepoGraph_UI_Phase_6_Verified.zip ../RepoGraph_UI_Phase_7_Verified.zip
python -B tests/browser/phase10_upgrade.py "$PHASE10_DIST"
RG_UI_PREVIOUS="$PHASE10_DIST" python -B tests/browser/phaseui01.py
```

Compare the two freshly built directories and repacked archive byte for byte. Keep preparation benchmarks and the five-second introduction separate. See the [deployment checklist](../release/DEPLOY_UI_07.md).
