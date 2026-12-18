# RepoGraph Phase 6.1 verification

13 December 2026 | High-resolution PNG export

## 1. Macro-phase summary

**COMPLETE.** Phase 6.1 adds high-resolution PNG output to the accepted Phase 6 release. It extends 043 and 047. Features 001 through 049 retain their completed status. Features 050 through 070 remain outside this release.

Open Export, choose Export PNG and inspect the dimensions. Choose Download PNG to save. The default is 8,192 pixels on the long edge. The 16K option reaches 16,384 pixels. Zooming beyond native resolution will eventually reveal pixels. SVG remains available for arbitrary scaling.

## 2. Feature-by-feature results

### High-resolution PNG | COMPLETE

The preceding release offered SVG, print and data exports. PNG now provides a ready-to-share branded image without a screenshot or a server. The [PNG guide](../features/PNG_EXPORT.md) describes output, controls and limits.

- Reused the landing mark, vector cards and graph links. The image shows RepoGraph, the project name and optional title and notes, source type, layout, files and links shown, cycle groups, a graphical legend and project-level analysis and language counts. Creation time uses the current download request. Analysis time comes from the graph. Both are labeled in UTC. Repository creation time is unavailable.
- Added a separate PNG preview, controllable graph area, four resolution choices, zoom and exact output size. Shared styling carries over from Export. The default fit mode wraps long layered flows, groups disconnected cards and bounds the diagram. A diagram-ratio option preserves the original placement. The legend defaults on. A warning identifies potentially small labels.
- Rendered vector artwork directly at the target dimensions, streamed lossless strips, added sRGB and 300 ppi metadata, and supported cancellation, error messages and cleanup. All four sizes downloaded and passed independent signature, checksum, decompression, dimension, time and print-density checks. Transparent output preserved both fully transparent and opaque pixels.

### 043 and 047 integration | COMPLETE

The existing [SVG](../features/feature-043-svg-export.md) and [presentation](../features/feature-047-presentation-styling.md) implementations supplied the graph geometry and style inputs. The vector scene is now a shared module. The card text avoids a repeated entry label. Original SVG download bytes still match its live preview. The original print and file consumers passed again. The PNG preview uses a separate page layout and an updated creation time at download.

The [full file inventory](CHANGES_06_1.md) covers all changes. The main sources are `src/core/export/png/`, `src/core/export/vector/scene.ts`, `src/features/export/png/`, `src/features/export/ExportModal.tsx`, `src/features/export/useVectorPreview.ts`, `src/features/export/useExport.ts`, `src/core/contracts/brand.ts` and `src/core/binary/crc32.ts`. Test sources include `src/test/export/png.test.ts`, `src/test/export/pngEncoding.test.ts`, `tests/browser/phase061.py`, `tests/browser/png_consumer.py` and `tests/browser/png_benchmark.py`.

## 3. Engineering quality review

- **Architecture.** The domain plan and PNG encoder operate without React. The browser adapter handles image decode, canvas strips and Blob cleanup. Strict TypeScript and the 244-module dependency check passed. See the [design decision](../architecture/ADR/006-1-png.md).
- **Performance.** Each canvas strip holds at most 1,048,576 pixels. A single PNG is capped at 64 MiB compressed. On three runs per synthetic chain, median 8K download times were 1.62, 2.35 and 2.66 seconds for 20, 200 and 800 files. The production HTML increased by 6.41 kB gzip. See the [benchmark report](../testing/PERFORMANCE_BENCHMARKS.md). Results depend on graph shape, hardware and browser.
- **Fidelity.** The first built-in demo produced 4,096 × 2,442, 8,192 × 4,883 and 12,288 × 7,325 images. The custom dark version with notes produced 16,384 × 10,150. The 4K comparison against a separately rasterized single canvas measured mean absolute channel differences below 0.0011 on a 0 to 255 scale. The independent reader also checked all rows of the larger files. The strip comparison uses the same rendering engine. It does not establish identical rendering across engines.
- **Accessibility.** Keyboard navigation, focus return, live status, zoom, cancellation, 375 and 768 pixel viewports and desktop were exercised. The final seven browser suites reported no violations in 25 axe scans. Table View and Markdown provide structured alternatives to the image. A screen reader, physical printer and additional browser engines were not tested.
- **Privacy.** After page load, PNG tests ran offline. Source bodies, snippets, raw origins and hidden graph payloads are excluded. Private paths, titles, counts, dates and notes can still be visible. The mark is local and the app requests no external service for PNG. No new runtime package, worker protocol, persistence change, deployment change or graph migration was needed.

## 4. Verification table

Linux x86_64, Node 24.24.0, npm 11.21.3, Vite 7.3.2, Vitest 4.1.12, Chromium 158.0.8127.0, Python 3.12.16, Playwright 1.62.0, Pillow 13.0.0 and axe-core 4.10.3. The accepted input digest was `95559acaea2cc793cdfd3cc860f988cef871c783a4e84dc0459134dafc44dece`. Commands below run from RepoGraph. See the [test strategy](../testing/TEST_STRATEGY.md) for local QA paths and setup.

| Command | Executed | Exit and observation |
|---|---|---|
| `python tests/verify_release.py ../RepoGraph_Phase_6_Verified.zip` | Baseline | 0. Verified all 423 input files against the extracted tree. |
| `node tests/graph_schema.mjs` | Baseline and updated | 0. All 22 definitions. |
| `npx --no-install tsc --noEmit` | Baseline and updated | 0. Strict compile passed. |
| `npx --no-install vitest run` | Baseline and updated | 0. 180 baseline tests and 190 final tests in 46 files. |
| `node tests/architecture.mjs` | Baseline and updated | 0. 232 baseline and 244 final modules. No cycles or boundary violations. |
| `npm run build` | Baseline and updated | 0. Updated single-file production HTML measured 2,329.20 kB or 731.79 kB gzip. |
| `npx --no-install vitest run src/test/export` | During integration | 0. All 19 previous export tests. |
| `npx --no-install vitest run src/test/export/png*` | During integration | 0. All 10 new cases. |
| `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/png_benchmark.py` | Updated | 0. Nine independent imports and PNG downloads verified. |
| `export CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js MERMAID_JS=../qa6/node_modules/mermaid/dist/mermaid.min.js MARKED_JS=../qa6/node_modules/marked/lib/marked.umd.js` then `python -B tests/browser/phase06.py` | Baseline and regression | 0. Existing consumers, snapshots and print passed. |
| `for n in 01 02 03 04 05 06 061; do python -B tests/browser/phase$n.py; done` | Updated with the same environment and stop on error | 0. Seven production suites and 25 accessibility scans. |
| `python -B ../package61.py` | Packaging helper outside the repository | 0. Created the inventory, complete ZIP and standalone report, then checked paths and bytes. |

No baseline failure. An early development type check found the PNG preview import before its component was created. The first exploratory dark capture used the wrong label locator. The completed component and a role-based selector resolved these issues. A separate image viewer hit its cache limit on a 183-megapixel test, so Pillow decoded the entire file for native-size inspection. The release checks passed. No lint script is configured. The package manager warned about the environment proxy setting.

## 5. Regression report

Regression checks covered ZIP and snapshot import, archive safety, analysis, worker failure and retry, layout and selection, search, filters, paths, groups, source and references, navigation, rule editing, save and reopen, comparison, deletion and clearing data. Export checks covered SVG, Mermaid, JSON, CSV, Markdown, print to PDF and both snapshot modes. The static application ran on a loopback subpath. The local workflows checked request destinations. No publication or live GitHub import was performed.

## 6. Documentation and registry

Updated the [feature index](../features/FEATURE_INDEX.md), [phase registry](../features/PHASE_STATUS.md), guides for 043 and 047, PNG instructions, [format contracts](../contracts/FORMATS.md), [data flow](../architecture/DATA_FLOW.md), [privacy](../architecture/SECURITY_AND_PRIVACY.md), performance and release notes, [README](../../README.md) and [changelog](../../CHANGELOG.md). The [plan](PHASE_06_1_PLAN.md) preserves the original numbering.

## 7. Artifact

`RepoGraph_Phase_6.1_Verified.zip` contains 446 files under RepoGraph. Compared with Phase 6, 395 were preserved byte for byte, 28 changed, 23 were added and none removed. It includes source, tests, documentation, manifests, lockfile, build configuration and the Pages workflow. CRC checks, unique safe names, exclusions, file membership and byte comparisons passed. Installed dependencies, build output, history, caches, secrets from environment files, temporary QA files and logs are excluded.

## 8. Remaining work

No known open requirement for this addendum. PNG resolution is finite. Large images can exceed a viewer's memory limits. Long labels can be shortened, and crowded maps can have crossings or small text. Very large selections require filtering. The export reflects static analysis and may include estimated relationships. The original SVG option remains available.

## 9. Next macro-phase

Phase 7 covers Features 050 through 054. The existing graph and storage contracts remain available for that work. Phase 7 has not started. Wait for explicit authorization.
