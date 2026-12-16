# RepoGraph Phase 6 verification

13 December 2026 | Exports, reports, snapshots and presentation

## 1. Macro-phase summary

**COMPLETE for Features 043 through 049.** This release builds on the accepted Phase 5 ZIP. Open Export to style the filtered graph, save a diagram, prepare a print report or export project data. Download .repograph creates an analysis-only archive by default. A one-request checkbox enables retained source. Existing JSON import, comparison and local workspaces remain available.

The full ZIP contains 423 files. Clean verification passed 180 tests in 44 files, TypeScript, architecture and schema checks, a single-file production build, all six browser suites and 22 axe scans. Independent readers checked downloaded files. File references in the standalone copy are relative to the RepoGraph directory.

## 2. Feature-by-feature results

### [043 - SVG export](../features/feature-043-svg-export.md) - COMPLETE

The SVG writer could allocate arbitrarily large layouts, underestimate group bounds and emit invalid XML control characters. The standalone SVG uses an accessible title and description, native vector paths, directional markers, file cards, cluster boxes, an optional key and a fixed outer page. It uses the filtered individual files and links before group folding.

As a reviewer I want a diagram that scales in a document and preserves evidence labels without loading the repository. Compute positions with the selected layout and spacing. Bound the inner view using cards, cluster extents and loop margins. Direct each edge toward the facing side of its target. Encode text, replace unsafe XML characters, constrain labels and use hard-coded colors and marker fragments. Empty results have a distinct illustration.

Implementation files include `src/core/export/svg.ts`, `src/core/export/vector/geometry.ts`, `src/core/export/vector/primitives.ts`, `src/core/export/vector/xml.ts`, `src/core/export/limits.ts`, `src/core/export/presentation.ts`, `src/features/export/DiagramPreview.tsx`, `src/features/export/useDiagram.ts`, `src/features/export/ExportModal.tsx`, `src/features/export/useExport.ts`.

Verification passed. Two SVG tests passed for escaping, cluster labels, cycles, empty scope, absent endpoints, size limits and the 1,200-file boundary. Chromium decoded the image. An XML reader checked the tag set and dimensions, and its downloaded bytes equaled the preview. See `src/test/export/svg.test.ts`, `tests/browser/phase06.py`, `tests/browser/export_consumers.py`, `tests/browser/export_benchmark.py`.

A dense graph can have tiny labels or crossing paths. Long labels are shortened and full file paths appear in card titles. The artifact draws graph primitives and does not include canvas controls or personal navigation.

### [044 - Mermaid export](../features/feature-044-mermaid-export.md) - COMPLETE

Mermaid used array positions as IDs and only left-to-right output. Several kinds of syntax punctuation could break the result. The Mermaid panel provides four directions, file download and clipboard copy. Its visible summary is appended to the diagram as a comment. It counts omitted files, edges, clipped labels and encoded labels.

As a developer I want to paste a diagram into documentation with predictable IDs, orientation and explicit omissions. Order canonical file paths, derive two deterministic integer hashes per path and resolve collisions in sorted order. Render quoted labels using visible hexadecimal escapes for punctuation outside a safe alphabet. Render the primary relationship with a recorded line. Keep cycles and distinguish dynamic and re-export connectors. Report lost groups, coordinates and secondary evidence.

Implementation files include `src/core/export/mermaid.ts`, `src/features/export/MermaidPanel.tsx`, `src/features/export/useExport.ts`, `src/features/export/ExportModal.tsx`.

Verification passed. Two unit tests passed across all directions, reordering, cycles, duplicate labels, invalid direction, syntax punctuation and truncation. Mermaid 11.17.2 parsed and rendered the downloaded hostile-label fixture locally. See `src/test/export/mermaid.test.ts`, `tests/browser/phase06.py`, `tests/browser/export_consumers.py`, `tests/browser/export_benchmark.py`.

Special punctuation appears as its hexadecimal code in angle brackets, for example ⟨22⟩ for a double quote. A subset can omit the rest of a cycle. Colors describe the full graph. Consumer layout and fonts can vary.

### [045 - JSON/CSV graph export](../features/feature-045-json-csv-graph-export.md) - COMPLETE

The graph reader validated versioned data but lacked a portable schema file. CSV protected common formula prefixes and the dialog retained an earlier source choice. Download JSON preserves the full validated graph schema. Source and evidence snippets default to excluded. A one-use opt-in clears after a snapshot request or closing Export. CSV retains its original ten columns. The schema generator checks the TypeScript structure for drift.

As a maintainer I need machine-readable graph exports with explicit source handling and a spreadsheet-friendly filtered edge list. Read strict UTF-8. Bound JSON bytes and nesting, reject escaped duplicate keys and validate all graph records and relationships. Validate retained source keys, content and line counts. In CSV prepend an apostrophe before formula-like or control-prefixed fields, double quotes inside quoted cells, and separate records with CRLF.

Implementation files include `src/core/export/csv.ts`, `src/core/export/snapshot.ts`, `src/core/export/json.ts`, `src/core/export/limits.ts`, `src/core/export/sourceValidation.ts`, `src/core/contracts/validateGraph.ts`, `src/workers/file.worker.ts`, `src/workers/fileInBrowser.ts`, `src/workers/fileProtocol.ts`, `src/features/export/Downloads.tsx`, `src/features/export/useExport.ts`, `src/features/export/ExportModal.tsx`, `docs/contracts/graph-1.2.0.schema.json`.

Verification passed. Three interchange cases, a protocol case and existing snapshot fixtures passed. Chromium downloads passed Draft 2020-12 validation and Python CSV parsing. The tests include commas, quotes, newlines, hidden control prefixes, malformed messages and incompatible records. See `src/test/export/interchange.test.ts`, `src/test/export/protocol.test.ts`, `tests/browser/phase06.py`, `tests/browser/export_consumers.py`, `tests/browser/export_benchmark.py`, `tests/graph_schema.mjs`.

Analysis still contains names, import metadata, diagnostics and rules. Source-free exports are not anonymous. CSV consumers differ in how they display the protective apostrophe. Treat repository metadata as untrusted.

### [046 - PDF/report export](../features/feature-046-pdf-report-export.md) - COMPLETE

There was a Markdown report but no print layout or browser PDF workflow. Preview print / PDF displays a report cover with the selected diagram, analysis timestamp, project counts, language summary, analysis scope and caveats. Subsequent pages include centrality, depth, review findings, relevant cycles, rules, unresolved imports and first-site relationship evidence.

As a reviewer I want a portable, paginated architecture review that connects a diagram to concrete findings. Project the current graph through the existing dashboard and risk calculations. Keep the diagram scope separate from full-project metrics. Group rows into sections, combine short sections within the page budget and number sheets. Use print CSS to isolate the report from workspace controls and avoid splitting rows.

Implementation files include `src/core/export/report/printModel.ts`, `src/core/export/report/paginate.ts`, `src/features/export/print/PrintPreview.tsx`, `src/features/export/print/ReportPages.tsx`, `src/features/export/print/ReportSection.tsx`, `src/features/export/print/print.css`, `src/features/export/ExportModal.tsx`, `src/features/export/DiagramPreview.tsx`.

Verification passed. Three report tests passed for content, evidence, privacy, truncation and grouping. Chromium invoked the print action, then generated a seven-page PDF through its print engine. An independent PDF reader confirmed page numbers, key sections and absence of private fixture text and application controls. See `src/test/export/report.test.tsx`, `tests/browser/phase06.py`, `tests/browser/export_consumers.py`, `tests/browser/export_benchmark.py`.

Font substitution, browser page settings and printer margins can affect pagination. Large diagrams are overview images. Filter the diagram first if it exceeds SVG bounds. The full Markdown document carries more records. Static signals can miss dynamic behavior or flag intentional patterns.

### [047 - Presentation styling](../features/feature-047-presentation-styling.md) - COMPLETE

The diagram used one fixed palette and offered no preview before download. The export dialog includes title, notes, spacing, file labels, legend, theme, background, width, height and reset. Fit and three zoom levels help inspect the exact artifact. Print uses the same image. Styling controls apply to diagrams. Data exports retain their contracts.

As a presenter I want to adjust the layout and see the output before sharing it. Validate closed choices and numeric ranges. Recompute SVG only when graph inputs or style change. Create and revoke a Blob URL for each new result. Keep image readiness associated with its own URL. Opening print preview preserves the current selections.

Implementation files include `src/core/export/presentation.ts`, `src/features/export/PresentationControls.tsx`, `src/features/export/ExportModal.tsx`, `src/features/export/DiagramPreview.tsx`, `src/features/export/useDiagram.ts`, `src/features/export/export.css`, `src/features/graph-explorer/panels/ExplorerPanel.tsx`.

Verification passed. Two tests passed for settings and invalid values. The browser compared exact SVG bytes, exercised zoom, reset and focus recovery, and checked desktop, narrow and disabled states with axe. See `src/test/export/presentation.test.ts`, `tests/browser/phase06.py`, `tests/browser/export_consumers.py`, `tests/browser/export_benchmark.py`.

Transparent SVG uses a matching preview backing. A different destination background may reduce contrast. System fonts and print scaling can vary. Diagram settings remain local to this export session.

### [048 - Architecture documentation generator](../features/feature-048-architecture-documentation-generator.md) - COMPLETE

The report already carried hubs, cycles, references and policy evidence. It lacked a language table, a structured entry and route inventory, kind counts and bounded escaping. Architecture Doc includes repository counts, languages, roots, route evidence, dependency kinds, cycles, measured findings, source paths, statements, framework and symbol evidence, calls, flow, policy results and caveats. It omits source bodies and secret previews.

As a maintainer I want repeatable documentation of the analysis that cites specific files without guessing design intent. Use the stored analysis timestamp, stable tie breaks, explicit inventory order and sorted language and kind summaries. Quote structural punctuation as numeric entities. Normalize controls and interrupt URL autolinks. Use the recorded coordinates and preserve unsupported or unresolved evidence.

Implementation files include `src/core/export/markdown.ts`, `src/core/export/report/overview.ts`, `src/core/export/report/markdownText.ts`, `src/core/export/limits.ts`, `src/features/export/Downloads.tsx`, `src/workers/fileProtocol.ts`.

Verification passed. Two new tests and existing architecture and language checks passed. Two browser downloads were identical. Marked 15.0.12 produced tables and evidence without active markup, links or injected elements in the hostile fixture. See `src/test/export/markdown.test.ts`, `tests/browser/phase06.py`, `tests/browser/export_consumers.py`, `tests/browser/export_benchmark.py`.

The same stored graph gives repeatable output. New analysis timestamps and parser settings can alter the document. Unsupported imports can hide relationships. Paths, labels and identifier names still require review before publication.

### [049 - Shareable `.repograph` snapshots](../features/feature-049-shareable-repograph-snapshots.md) - COMPLETE

The application opened versioned graph JSON. It did not have a dedicated .repograph container or a separate source declaration. Download .repograph creates a ZIP with a strict manifest and a graph. The default strips source and evidence snippets. Include source carries all retained text including empty files. Landing import, drop and comparison accept .repograph and JSON. No workspace is automatically saved.

As a teammate I want a validated local handoff with an explicit choice about sharing retained source text. Validate the directory, allowed names, offsets, lengths and expansion. Check each member CRC, decode strict UTF-8, reject duplicate keys and excessive nesting, validate both schemas and verify mode, source count, paths and available line counts. Reject hidden snippet fields in analysis mode. Never write archive members to disk during import.

Implementation files include `src/core/export/bundle/create.ts`, `src/core/export/bundle/manifest.ts`, `src/core/export/bundle/open.ts`, `src/core/export/exporters.ts`, `src/core/export/snapshot.ts`, `src/core/export/sourceValidation.ts`, `src/core/comparison/job.ts`, `src/features/insights/ComparePanel.tsx`, `src/features/project-import/ArchivePicker.tsx`, `src/features/project-import/LandingScreen.tsx`, `src/features/project-import/useProjectImport.ts`, `src/features/export/Downloads.tsx`, `src/workers/file.worker.ts`, `src/workers/fileInBrowser.ts`, `src/workers/fileProtocol.ts`, `docs/contracts/bundle-1.schema.json`.

Verification passed. Four bundle tests passed with comparison, migration, unknown versions, traversal, count mismatch, hidden text, checksum failure, excessive declared expansion, cancellation and invalid UTF-8. Chromium imported and compared the files. Python ZIP and JSON Schema readers verified both modes. See `src/test/export/bundle.test.ts`, `tests/browser/phase06.py`, `tests/browser/export_consumers.py`, `tests/browser/export_benchmark.py`.

Source mode means all available decoded project text. Binary, excluded and skipped files cannot be reconstructed. The archive offers no encryption, authentication or proof that the original analysis was honest. Treat all metadata as untrusted. Older builds require the separate JSON export.

## 3. Engineering quality review

- **Architecture and types.** The file generators are independent of React. Presentation controls, the diagram image lifecycle, print pages, worker jobs and snapshot reading have separate modules. The 232-module check found no cycles or forbidden dependencies. Strict TypeScript and the [format contracts](../contracts/FORMATS.md) passed. The generated graph schema contains 22 definitions. Runtime checks add graph-specific invariants.
- **Performance.** On three 800-file TypeScript projects, median time from Export to a ready diagram was 275.2 ms. The analysis bundle took 142.5 ms and the retained-source bundle 154.0 ms. Compact JSON dropped from 2,483,854 to 1,655,969 median bytes. The browser build grew by 57.89 kB gzip including the new worker. The small-project open time and 800-file heap median increased. See [benchmark results](../testing/PERFORMANCE_BENCHMARKS.md) for scope and variation.
- **Accessibility and UI.** Named controls, labelled output, disabled states, focus restoration, zoom, keyboard navigation, light and dark appearance, mobile and desktop layouts were exercised. Axe reported no violations in the 22 final states. Visual review covered the dialog, mobile screens and rendered PDF. The print fixture uses seven sheets with numbered footers. Combining short sections reduced it from nine. No physical printer, live screen reader or additional browser engine was tested.
- **Privacy and network.** All generation runs locally. Hostile labels were exercised in an XML reader, Mermaid renderer, Markdown parser and CSV reader. Source inclusion resets after a request and on close. The app makes no new network call. Independent consumers are local QA tools and are absent from the runtime. Neither output validation nor masking guarantees that analysis metadata is safe to publish.
- **Persistence.** The graph remains 1.2.0. Legacy 1.0.0 and 1.1.0 migration remains available. The new ZIP manifest has its own version. Existing storage records, deployment workflow, package manifests and lockfile were preserved. Reopen .repograph locally or choose JSON for Phase 5 clients. No deployment or external transmission was performed.

## 4. Verification table

Input SHA-256 `0b6a2ec322ac805b51a2110ea714f5465c6b74a4e8d47d9c13e364d2aa12365e`. Linux x86_64, Node 24.24.0, npm 11.21.3, Vite 7.3.2, Vitest 4.1.12, headless Chromium 158.0.8127.0, Python Playwright 1.62.0, axe-core 4.10.3, Mermaid 11.17.2, Marked 15.0.12, pypdf 6.21.4 and jsonschema 4.26.0. Commands run from RepoGraph unless otherwise indicated. Browser support files and the packaging and self-import helpers live outside the project. See [test setup](../testing/TEST_STRATEGY.md) for equivalent paths.

| Command | Run | Exit and result |
|---|---|---|
| `sha256sum ../RepoGraph_Phase_5_Verified.zip` | Yes | 0. Input digest above. |
| `python tests/verify_release.py ../RepoGraph_Phase_5_Verified.zip` | Before edits | 0. All 376 files matched. |
| `npm install --prefix ../qa6 --ignore-scripts --no-fund --no-audit --fetch-retries=1 mermaid@11 marked@15` | QA only | 0. Local independent readers installed. |
| `npm ci --legacy-peer-deps --no-audit --fetch-retries=1` | Clean extraction | 0. Locked install. |
| `npx --no-install tsc --noEmit` | Before, after and clean | 0. No errors. |
| `npx --no-install vitest run` | Before, after and clean | 0. Baseline 161, final 180. |
| `node_modules/.bin/vitest run src/test/export/svg.test.ts src/test/recovery.test.ts` | Yes | 0. Eleven tests. |
| `node_modules/.bin/vitest run src/test/export/mermaid.test.ts src/test/coreEngine.test.ts` | Yes | 0. Fifteen tests. |
| `node tests/graph_schema.mjs --write` then `node tests/graph_schema.mjs` | Yes | 0. Schema generated and verified. |
| `node_modules/.bin/vitest run src/test/export/interchange.test.ts src/test/snapshotContracts.test.ts` | Yes | 0 after correcting the new CSV fixture. Seventeen tests. |
| `node_modules/.bin/vitest run src/test/export/report.test.tsx` | Yes | 0. Two initial tests and a third pagination check in the full suite. |
| `node_modules/.bin/vitest run src/test/export/presentation.test.ts` | Yes | 0. Two tests. |
| `node_modules/.bin/vitest run src/test/export/markdown.test.ts src/test/architecture/report.test.ts src/test/languages/calls.test.ts src/test/languages/frameworks.test.ts src/test/analysisFoundation.test.ts` | Yes | 0. Thirty-one tests. |
| `node_modules/.bin/vitest run src/test/export/bundle.test.ts src/test/insights/compare.test.ts` | Yes | 0. Eight tests. |
| `node_modules/.bin/vitest run src/test/export/protocol.test.ts` | Yes | 0. Worker validation case. |
| `node_modules/.bin/vitest run src/test/export` | Yes | 0. Nineteen new tests across eight files. |
| `node tests/architecture.mjs` | Before, after and clean | 0. 206 baseline, 232 final modules. |
| `npm run build` | Before, after and clean | 0. 440 final modules, single HTML artifact of 2313.47 kB or 725.38 kB gzip. |
| Lint | NOT RUN | No lint script or configuration. |
| `REPOGRAPH_BENCHMARK=1 node_modules/.bin/vitest run src/test/performance.test.ts src/test/exploration/layouts.test.ts --reporter=verbose --disableConsoleIntercept --no-file-parallelism` | Yes | 0. Eight checks including layout timings. |
| `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/benchmark.py` | Before and after | 0. Nine production sessions per measured version. |
| `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/export_benchmark.py` | Yes | 0. Nine production sessions and 54 completed downloads per run. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase01.py` | Yes | 0. Import, five original downloads, storage and recovery. Also run before edits. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase02.py` | Yes | 0. Language evidence and source exclusion. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase03.py` | Yes | 0. Architecture, policy export and Markdown. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase04.py` | Yes | 0. Layouts, navigation, settings and bookmarks. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase05.py` | Yes | 0. Source, comparison and candidate mapping. |
| `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js MERMAID_JS=../qa6/node_modules/mermaid/dist/mermaid.min.js MARKED_JS=../qa6/node_modules/marked/lib/marked.umd.js RG_CAPTURE=/tmp python -B tests/browser/phase06.py` | Yes | 0. All formats, native print action, PDF output, cancellation, fallback and responsive views. |
| `python -B ../package6.py` | Yes | 0. Generated inventory and release files. |
| `python tests/verify_release.py ../RepoGraph_Phase_6_Verified.zip` | Yes | 0. Documents and byte comparison passed. |
| `python -m zipfile -t ../RepoGraph_Phase_6_Verified.zip` | Yes | 0. No corrupt entries. |
| `python -m zipfile -e RepoGraph_Phase_6_Verified.zip phase6-final` | Parent directory | 0. Extracted into a new directory. |
| `python tests/verify_release.py` | Clean | 0. All 70 registry rows, documents, links and scope. |
| `cmp dist/index.html ../../RepoGraph/dist/index.html` | Clean | 0. Identical production output. |
| `export CHROMIUM_BIN=/tmp/chromium AXE_JS=../../qa/node_modules/axe-core/axe.min.js` and `export MERMAID_JS=../../qa6/node_modules/mermaid/dist/mermaid.min.js MARKED_JS=../../qa6/node_modules/marked/lib/marked.umd.js` then `for n in 01 02 03 04 05 06; do python -B tests/browser/phase$n.py; done` | Clean, stop on error | 0. Six suites, 22 automated accessibility scans. |
| `python tests/verify_release.py ../../RepoGraph_Phase_6_Verified.zip` | Clean after tests | 0. All 423 files matched the ZIP. |
| `python -B ../smoke.py ../RepoGraph_Phase_6_Verified.zip` and `python -B ../secretcheck4.py ../RepoGraph_Phase_6_Verified.zip` | Yes | 0. Loaded this release in RepoGraph and reviewed exported scanner matches. |

**Development failures and fixes.** No baseline gate failed. A new test initially stripped one CSV quote and left the paired closing quote. The corrected assertion checks both quotes and the protective apostrophe. The first accessibility run found low contrast in extension counts, so those labels now inherit the legible button color. A repeat mobile run caught dimmed diagram actions during loading. Disabled actions now use readable text with a dashed border and a dedicated axe check. The browser test also needed a combobox role locator and a wait for applied zoom dimensions. These intermediate runs exited 1. The targeted and complete suites were repeated after corrections. Earlier test files were preserved. npm warned about the environment proxy setting and the existing esbuild install-script policy.

## 5. Regression report

The six production suites exercised local ZIP import and hostile archive rejection, analysis and cancellation, fallback and retry, graph rendering and selection, filters, search, path finding, source viewing, reference navigation, save and reload, exports, snapshot import and comparison, architecture rules, navigation, deletion and clearing data. The local-only flow checked requests and offline use after page load. The test server used a static subpath. Live GitHub import and publication were outside this release.

## 6. Documentation and registry

The [plan](PHASE_06_PLAN.md), [inventory](CHANGES_06.md), [feature index](../features/FEATURE_INDEX.md), [status registry](../features/PHASE_STATUS.md), seven feature guides, [decision record](../architecture/ADR/006-phase-six.md), contracts, data flow, security notes, benchmarks, [QA record](../testing/MANUAL_QA.md), README, release steps and [changelog](../../CHANGELOG.md) reflect Phase 6. Features 001 through 049 are complete for their documented scope. Later records remain baseline assessments.

## 7. Artifact

`RepoGraph_Phase_6_Verified.zip` contains 423 files. Compared with Phase 5, 342 files are identical, 34 changed and 47 were added. No supplied file was removed. The package includes source, tests, release records, schemas, configuration, Pages workflow, manifests and lockfile. CRCs, unique safe paths, file membership and byte equality were verified. Dependency trees, caches, build output, history, environment files, logs, local QA libraries and temporary artifacts were excluded.

## 8. Remaining work

No outstanding acceptance criterion or known blocker for Features 043 through 049. Print settings and fonts affect PDF appearance. Diagram and report limits are explicit. Oversized diagrams require filtering. Mermaid uses a subset and visible escapes. Analysis-only snapshots still reveal metadata. Source bundles include retained text only, with no encryption. Without workers, synchronous fallback work can delay interaction.

## 9. Next macro-phase

Phase 7 covers workspaces, persistence, incremental analysis and offline support, Features 050 through 054. It can build on the existing graph contracts, validated imports and explicit save flow. Work stops here until authorized.
