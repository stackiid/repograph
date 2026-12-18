# 043 - SVG export

Macro-phase 6 | COMPLETE | Priority High | Verified 2026-12-13

Related features and dependencies include 025, 027, 031, 034 and 047. See [ADR 006](../architecture/ADR/006-phase-six.md).

## Problem and user story

The SVG writer could allocate arbitrarily large layouts, underestimate group bounds and emit invalid XML control characters. As a reviewer I want a diagram that scales in a document and preserves evidence labels without loading the repository.

## Scope and expected result

Export scalable graph primitives, labels, edges, and styles safely. Escape special characters and enforce size/resource limits.

The scope is local static output. Source execution, remote rendering and automatic publication are excluded.

## Implementation and algorithm

The standalone SVG uses an accessible title and description, native vector paths, directional markers, file cards, cluster boxes, an optional key and a fixed outer page. It uses the filtered individual files and links before group folding.

Compute positions with the selected layout and spacing. Bound the inner view using cards, cluster extents and loop margins. Direct each edge toward the facing side of its target. Encode text, replace unsafe XML characters, constrain labels and use hard-coded colors and marker fragments. Empty results have a distinct illustration.

## Interaction and accessibility

The preview shows the current file and link count. Image loading and decoding errors have separate states. Invalid dimensions and over-limit graphs disable SVG and print. Other formats remain available. The image has alternative text and keyboard zoom controls.

The dialog uses labeled controls, keyboard focus containment, status messages and Escape to return focus. File jobs can be cancelled. Immediate preview changes and native download actions have no pending worker to cancel.

## Contracts, persistence and privacy

generateStandaloneSvg accepts the prior four arguments and optional typed presentation settings. The same generated text becomes an image Blob for preview and a downloadable SVG. Blob URLs are revoked.

React controls use the existing application and browser file APIs. No new runtime dependency or network request is needed. Presentation choices and consent are transient. There is no IndexedDB schema change. Graph schema 1.2.0 remains supported. No imported code is executed. Treat downloaded metadata as private.

## Performance

At most 1,200 files and 3,600 edges before layout. The output is capped at 6 MiB. Pixel dimensions stay between 640 by 420 and 4096 by 3072. The underlying vector geometry can be zoomed. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/export/svg.ts` (changed)
- `src/core/export/vector/geometry.ts` (added)
- `src/core/export/vector/primitives.ts` (added)
- `src/core/export/vector/xml.ts` (added)
- `src/core/export/limits.ts` (added)
- `src/core/export/presentation.ts` (added)
- `src/features/export/DiagramPreview.tsx` (added)
- `src/features/export/useDiagram.ts` (added)
- `src/features/export/ExportModal.tsx` (changed)
- `src/features/export/useExport.ts` (added)
- `src/test/export/svg.test.ts` (added)
- `tests/browser/phase06.py` (added)
- `tests/browser/export_consumers.py` (added)
- `tests/browser/export_benchmark.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_06.md) for supporting integration and documentation changes.

## Verification

Two SVG tests passed for escaping, cluster labels, cycles, empty scope, absent endpoints, size limits and the 1,200-file boundary. Chromium decoded the image. An XML reader checked the tag set and dimensions, and its downloaded bytes equaled the preview.

- `node_modules/.bin/vitest run src/test/export` passed all 19 Phase 6 tests in eight files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 180 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js MERMAID_JS=../qa6/node_modules/mermaid/dist/mermaid.min.js MARKED_JS=../qa6/node_modules/marked/lib/marked.umd.js python -B tests/browser/phase06.py` exited 0.

## Manual reproduction and acceptance

Open Export, choose a 1024 by 640 canvas, enter a title with angle brackets, then download SVG. Compare the preview and file and inspect the cycle arrows.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] SVG structure, escaping, dimensions, large exports, and browser download tests.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

A dense graph can have tiny labels or crossing paths. Long labels are shortened and full file paths appear in card titles. The artifact draws graph primitives and does not include canvas controls or personal navigation.

Retry after reducing the selection or project size. Preserve the original ZIP. For rollback to Phase 5, export a private JSON snapshot first. The older version can read the graph JSON but cannot open the new container directly.

## Phase 6.1 addition

[High-resolution PNG](PNG_EXPORT.md) reuses the vector graph scene and presentation controls. See the [Phase 6.1 verification](../release/PHASE_06_1_REPORT.md). The original Phase 6 checks above describe that release.
