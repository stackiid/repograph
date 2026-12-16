# 046 - PDF/report export

Macro-phase 6 | COMPLETE | Priority High | Verified 2026-12-13

Related features and dependencies include 014 through 024, 043 and 047. See [ADR 006](../architecture/ADR/006-phase-six.md).

## Problem and user story

There was a Markdown report but no print layout or browser PDF workflow. As a reviewer I want a portable, paginated architecture review that connects a diagram to concrete findings.

## Scope and expected result

Provide a professional report through browser print or a justified client-side PDF library. Include graph, findings, metrics, evidence, caveats, and timestamp. Handle pagination and memory limits.

The scope is local static output. Source execution, remote rendering and automatic publication are excluded.

## Implementation and algorithm

Preview print / PDF displays a report cover with the selected diagram, analysis timestamp, project counts, language summary, analysis scope and caveats. Subsequent pages include centrality, depth, review findings, relevant cycles, rules, unresolved imports and first-site relationship evidence.

Project the current graph through the existing dashboard and risk calculations. Keep the diagram scope separate from full-project metrics. Group rows into sections, combine short sections within the page budget and number sheets. Use print CSS to isolate the report from workspace controls and avoid splitting rows.

## Interaction and accessibility

Wait for the diagram to decode, then use Print / Save PDF. The dialog explains page setup. Escape or Back returns focus to preview controls. Missing sections are described or omitted when inapplicable. No success claim follows print because cancellation and destination belong to the browser.

The dialog uses labeled controls, keyboard focus containment, status messages and Escape to return focus. File jobs can be cancelled. Immediate preview changes and native download actions have no pending worker to cancel.

## Contracts, persistence and privacy

printModel produces text rows. paginate groups sections. ReportPages uses escaped React text and the same local SVG resource. Only the native print action opens window.print. The app does not read or store the resulting PDF.

React controls use the existing application and browser file APIs. No new runtime dependency or network request is needed. Presentation choices and consent are transient. There is no IndexedDB schema change. Graph schema 1.2.0 remains supported. No imported code is executed. Treat downloaded metadata as private.

## Performance

A4 portrait. Each of six possible sections has at most 24 entries and six per block, with at most 25 sheets including the cover. Truncation counts, short labels and bounded diagram output limit the print workload. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/export/report/printModel.ts` (added)
- `src/core/export/report/paginate.ts` (added)
- `src/features/export/print/PrintPreview.tsx` (added)
- `src/features/export/print/ReportPages.tsx` (added)
- `src/features/export/print/ReportSection.tsx` (added)
- `src/features/export/print/print.css` (added)
- `src/features/export/ExportModal.tsx` (changed)
- `src/features/export/DiagramPreview.tsx` (added)
- `src/test/export/report.test.tsx` (added)
- `tests/browser/phase06.py` (added)
- `tests/browser/export_consumers.py` (added)
- `tests/browser/export_benchmark.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_06.md) for supporting integration and documentation changes.

## Verification

Three report tests passed for content, evidence, privacy, truncation and grouping. Chromium invoked the print action, then generated a seven-page PDF through its print engine. An independent PDF reader confirmed page numbers, key sections and absence of private fixture text and application controls.

- `node_modules/.bin/vitest run src/test/export` passed all 19 Phase 6 tests in eight files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 180 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js MERMAID_JS=../qa6/node_modules/mermaid/dist/mermaid.min.js MARKED_JS=../qa6/node_modules/marked/lib/marked.umd.js python -B tests/browser/phase06.py` exited 0.

## Manual reproduction and acceptance

Open the fixture and preview the report. Confirm the graph, review signals, cycle and L2:1 relationship site. Choose Print / Save PDF with A4, 100 percent scale and headers disabled. Inspect page numbers and source exclusion.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Printable output, page-break tests, content completeness, and no hidden source disclosure.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

Font substitution, browser page settings and printer margins can affect pagination. Large diagrams are overview images. Filter the diagram first if it exceeds SVG bounds. The full Markdown document carries more records. Static signals can miss dynamic behavior or flag intentional patterns.

Retry after reducing the selection or project size. Preserve the original ZIP. For rollback to Phase 5, export a private JSON snapshot first. The older version can read the graph JSON but cannot open the new container directly.
