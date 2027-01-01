# Testing and verification

## Refine 6

Run `npm run test:packaging` and `npm run check:docs` to verify template aliases, links, path membership and collision rejection. The Contact tests in `tests/browser/contact_delivery.py` run with `phaseui03.py`. Every POST is intercepted. The checks cover all six topics, accessibility, malformed responses, slow delivery, offline and local-only behavior, validation, field selection, spam trapping and duplicate submits. Tests never require filling out the hosted form.

## Refine 5

Run `npm run ci`. For focused checks, run `npx vitest run src/test/exploration/mapPipes.test.ts` and, after building, `python -B tests/browser/phaserefine5.py`. The synthetic project exercises five graph layouts, opening a folder with an even row count, nested expansion, closing, reopening and manual dragging in both views. The test measures SVG paths and captions against rendered card rectangles. It checks collinear spans at 0.01 graph units. Perpendicular crossings and endpoint contact are allowed. Unit tests also cover compact and regular folder maps, 1,500 files with 5,040 dependencies, reverse links and loops.

## Refine 4

Use `npm run ci` with the environment below. The Refine 4 browser test covers older ZIP preferences, one local action per input, a five-second reveal, real 4K page downloads, the path index, cross-page edges and public Home links. The print layout regression covers 788 and 2,500 files. For the optional large archive check run `python -B tests/browser/major41_zip.py` after building, with at least 1 GB of temporary space. This creates synthetic ZIPs on disk.

## Refine 3

Run `python -B tests/browser/phaserefine3.py` after the Standard build with the QA environment below. Requests for the synthetic branch are intercepted. Check the four GETs, explicit submit, folder toggles at 320 and 1440 pixels, a source preview, restoration of the full graph and scrolling over table rows with large and small pixel deltas. For a hardware check repeat this with a laptop touchpad and mouse over the path, counts and status columns.

## Refine 2

Run `npm run ci` with the browser dependencies below. The registered `tests/browser/phaserefine2.py` suite can also run against `npm run build` output with `python -B tests/browser/phaserefine2.py`. It checks desktop and touch layouts, fixed headers, the ZIP preset gap, growing exclusions, Diagnostics review, health returns, view strips and a generated 3,000/3,001-line project. The source index tests cover mixed line endings, fallback breaks and every row across several page boundaries. The inventory counts close controls separately from direct icon buttons.

## Defeat 05 reproducibility

Use the pinned toolchain below. From the repository root, run `npm run ci`. The frozen query runner checks literal labels, change flags, spans and explicit abstentions. The compiler check runs only against bundled test literals, with no module resolution. Its constant-alias oracle stops after eight steps. It is independent of RepoGraph traversal but uses the same known examples. It cannot qualify as independent field evidence.

After collecting the original production shapes log and two chain repeats, run `python -B tests/browser/tail_gate.py shapes.log chain2.log chain3.log`. From a matching evidence extraction use `python -B tests/trust/calculator.py /path/to/evidence ./calculated` to verify row receipts and regenerate the CSVs and totals. Receipt verification detects mismatched files, not dishonest authorship. Independent review is required.

## Defeat 04

Run `npm run ci` after a locked install. It includes local browser and permanent decision regressions. For a repeat use `python -B tests/browser/phasedefeat4.py --repeat 3 --assert-fixed`. Use `npm run benchmark` and run `python -B tests/browser/folder_benchmark.py` with one argument at a time, in order `pairs`, `zip` and `shapes`. Separate analysis from visible time and retain all five pairs. Use fresh output directories outside the project. The evidence kit contains the physical-device, independent labeling and participant protocols. Playwright, emulated touch and a virtual reader alone do not establish actual screen reader or mobile accessibility.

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

## What each command proves

| Command | Check |
|---|---|
| `npm run check:dependencies` | Direct pins, sources, integrity metadata, install script and declared license policy against the lock |
| `npm run typecheck` and `npm run lint` | Application and gallery TypeScript, then the repository's AST lint rules |
| `npm test` | Vitest unit, integration, format, migration, resolver, graph and UI cases |
| `npm run check:schema` | Drift between the graph contract and the structural schema |
| `npm run check:architecture` | Local imports, layering and static cycles |
| `npm run build` and `npm run check:pages` | Actual built routes, asset hashes, color pairs, shared controls, metadata, client screening and agreement with the language reference |
| `npm run test:packaging` and `npm run check:docs` | Source allowlist, asset tests, command inventory, documentation names, local links, anchors, chart count and path membership |
| `npm run verify` | All of the above in dependency order |
| `npm run ci` | Verification, staged review and control gallery, README rendering, browser and automated accessibility checks |
| `npm run benchmark` | Separate synthetic workloads at 20, 200 and 800 files. Run on an idle machine. |

## Browser scope

The [release runner](../tests/browser/release_suite.py) calls 32 phase suites, enforces expected axe scan minimums and checks the virtual screen-reader result. The [README test](../tests/browser/readme.py) uses the installed Marked and Mermaid scripts locally to count and render the flowcharts. Run it alone with `python -B tests/browser/readme.py` after exporting the QA paths.

`npm run build:review` builds the site, stages a nested copy and prepares the component gallery. Use `npm run test:release` after staging to repeat browser checks without reinstalling. To test an upgrade from a real prior release, point `RG_UI_PREVIOUS` at its complete reviewed build directory. Unknown or mismatched digests fail the check. Without this value the suite uses its local compatibility fixture.

Automated results are scoped to the tested environment. Check keyboard navigation, visible focus, contrast in both themes, large text, touch targets, reduced motion, actual screen-reader output and print previews on release devices. Synthetic project timings are regression checks. Capture device-specific results before making performance claims.

## Manual checks

1. Start with an empty browser profile. Visit Home at the root and under a nested prefix. Check the mobile menu, footer, unknown URL and keyboard skip link.
2. Open Coverage. Check 70 ordered profiles and compare `.v`, `.h`, `BUILD`, `Gemfile`, `App.tsx` and `configureStore`. Filter to frameworks, enter an unknown value and reset. Confirm the clear action restores focus and that searching triggers no requests.
3. Open Import. Tab from Home through Coverage to Limits and privacy. Check the independent tab on small and large screens. Verify that Standard offers GitHub, Strict Local-Only disables requests and Private has no importer for remote repositories.
4. Use Pulse Commerce. Select App.tsx, inspect its importer at line 3 and switch between Graph, Folders, Table and Source. Follow **More > Coverage**. Return to the same project and selection.
5. Import a synthetic ZIP with a deliberately unresolved reference. Confirm that Diagnostics describes the uncertainty. Save, reopen, update with a complete new ZIP and recover from a stale save in another tab.
6. Export a source-free JSON file, reopen it and inspect the source availability message. Separately check the one-time opt-in using synthetic files. Compare Entire and Selected part PNG previews. Review the PDF in the browser print dialog.
7. In a supported secure browser, install the offline launch documents, simulate an offline reload, reconnect, repair and clear. Verify unrelated caches remain intact. Use the extracted preview to inspect every reference page offline.
8. Exercise Contact through the intercepted test harness. Inspect requests and storage using synthetic inputs only.

## Maintaining evidence

- Refresh the command map with `python -B tests/ui/coverage.py --write` after changing a reviewed action or destination. Update the corresponding feature entry when ownership changes.
- After a build, use `python -B tests/release/catalog.py --write` for an intentional change to the coverage matrix. Check the resulting diff against the adapter rules.
- Before refreshing the release path digest, review every addition and removal. See [Release](RELEASE.md).
- To compare a clean import against an update, place the previous and current archives beside the source folder and run `python -B tests/browser/archive_parity.py ../RepoGraph_Major_2.2.zip ../RepoGraph_Major_3.zip` after the current build. Use a previous approved archive only.
- If a check fails, keep the failing fixture and the exact assertion. Reproduce the failure in isolation. Update a stale expected result only when the intended behavior has changed and the replacement still proves the original guarantee.

## Refine-1 phone checks

With the browser prerequisites above, run `python -B tests/browser/phaserefine1.py` against the built site. The release suite also runs these checks. They cover the mobile Inspector opt-in, graph taps, Back, keyboard and touch dismissal, independent table filtering, pagination, 14 viewport sizes with two type settings, landscape navigation, both themes and reduced motion.

For device testing, open Jump with the software keyboard visible. Confirm the search input, close control and results stay reachable. Rotate during graph selection and open the selection from Inspect. Check the area above any system navigation bar. Emulated viewports cannot verify a particular device keyboard, browser toolbar or physical screen.

## Major-4.3 acceptance checks

Run `npm run verify` and `npm run build:review`, then `npm run test:release` in the browser environment above. The runner checks 120 distinct icons and mobile and desktop navigation. The detailed round-trip test uses an optional extracted Major-4.2 preview or dist directory to verify an earlier save.

```sh
RG_MAJOR42_DIST=/path/to/previous/dist python -B tests/browser/major43_mixed.py
```

Expect 59 files for the 30 additional profiles. SwiftUI is deliberately tested without a manifest. The combined repository has 294 files, the 70 language fixtures, all 120 technology IDs and exactly 70 directed local edges. The test compares the source paths, scopes and evidence after saving and reopening JSON and .repograph snapshots. The earlier acceptance checks below cover previous maps, real local ZIP limits, cancellation and the 10,000-file stress case.

## Major-4.2 acceptance checks

Run `npm run verify`, then `npm run build:review` and `npm run test:release` with the browser dependencies above. The release suite covers the JS and TS filter, all 90 icons, keyboard and touch, source jumps and theme variations. For cross-version checks use a local extracted copy of the previous preview or its built dist directory.

```sh
RG_MAJOR41_DIST=/path/to/previous/dist python -B tests/browser/major42_mixed.py
```

The first ZIP has 51 files with 50 technologies. The second contains 235 files with 70 language fixtures, 70 exact local edges and 90 technologies. The browser compares each technology, scope, declaration and source location. It tests saved projects, JSON and .repograph. Setting the variable also tests an actual Major-4.1 save. Repeat the ZIP and stress checks below on the extracted release.

## Major-4.1 acceptance checks

After building the production app, run the browser checks with the local test dependencies above. The release runner includes desktop and phone tests for Coverage and Insights. The following checks add detailed mixed-project round trips and high-volume inputs.

```sh
python -B tests/browser/major41_mixed.py
python -B tests/browser/major41_zip.py
RG_MIXED_STRESS=1 python -B tests/browser/phasemajor2.py
```

For a real upgrade check, set `RG_MAJOR3_DIST` to the previous build's `dist` directory before running the mixed test. The browser saves a workspace in that version and reopens it in the current app. Other fixtures exercise source-free JSON and bundle reopening with exact evidence comparison. The mixed archive has 184 files, 70 languages, 70 file links and 40 Python technology IDs.

The ZIP test writes real temporary files one at a time. Reserve at least 1 GB of free temporary disk space plus adequate memory for Chromium, analysis and the OS. The test records the largest sampled renderer RSS on Linux, which can differ from total browser memory. To manually verify a large archive run `python -B tests/browser/large_zip_fixture.py /tmp/example.zip` with an unused path. Add `--heavy` to exercise the preflight budget. Delete the fixture after review.

## Defeat 1 checks

Run `npm run verify` and `npm run ci` with the environment above. The latter also builds Private, runs `npm run test:trust` and executes `tests/browser/phasedefeat1.py`. Before running the browser release suite on its own, build both editions and the review gallery. To keep a machine-readable trace, set `RG_TRAFFIC` to a writable absolute JSON path outside the repository. The script separates offline negative probes from normal traffic and intercepts outbound HTTP during isolated trials.

Run `python -B tests/trust/score.py ../metrics.json held` to score only the pinned held-out set. The generator in tests/trust/corpus.py assigns targets independently. Inspect per-language, per-construct and occurrence counts and all misses. The other partitions support development and reserve runs. `python -B tests/trust/tasks.py ../tasks.json` writes the six review tasks and their expected answers. Never show answer keys during timed trials.

## Defeat 2 folder gates

Run `npm run ci` for the cumulative gates including phasedefeat2.py. The script uses synthetic files, a real directory file list and controlled handles for denial, delays, time collisions and polling. The native OS permission sheet remains a manual check. Try both distributions from disk and a secure static origin. Check keyboard navigation, small and large widths, high contrast and motion preferences. Try disconnecting after load, rapid edits while reading, hiding, pausing, and reopening a saved map without its handle.

For the seeded oracle run `npx --no-install vitest run src/test/trust/revisions.test.ts`. For production timing use the [performance guide](PERFORMANCE.md). Preserve raw results. The browser interaction targets are p95 below 200 ms for selection and below 300 ms for search, with cancel acknowledged within a second. The 800-file target is a median analysis saving of at least 30 percent.

## Defeat 3 review gates

Run `npm test -- src/test/trust/review.test.ts` and `python -B tests/browser/phasedefeat3.py` after building both variants with the browser environment above. The latter tests offline inputs, redaction through PDF extraction, keyboard, focus, accessibility and local matching. The release suite requires four scans.

```sh
python -B tests/trust/review_cases.py > ../queries.json
node_modules/.bin/esbuild tests/trust/review_measure.ts --bundle --platform=node --outfile=../measure.cjs
node ../measure.cjs held < ../queries.json > ../held.json
```

Compare the full expected and observed tuples, including file, line, column, declaration file and name. Repeat with reserve after freezing any fix. Synthetic variations are not an independent field study.
