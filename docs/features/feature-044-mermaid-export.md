# 044 - Mermaid export

Macro-phase 6 | COMPLETE | Priority High | Verified 2026-12-13

Related features and dependencies include 025, 027, 029 and 034. See [ADR 006](../architecture/ADR/006-phase-six.md).

## Problem and user story

Mermaid used array positions as IDs and only left-to-right output. Several kinds of syntax punctuation could break the result. As a developer I want to paste a diagram into documentation with predictable IDs, orientation and explicit omissions.

## Scope and expected result

Export supported graph subsets with escaped labels, stable IDs, direction options, and size limits. Clearly report omitted/unsupported graph elements.

The scope is local static output. Source execution, remote rendering and automatic publication are excluded.

## Implementation and algorithm

The Mermaid panel provides four directions, file download and clipboard copy. Its visible summary is appended to the diagram as a comment. It counts omitted files, edges, clipped labels and encoded labels.

Order canonical file paths, derive two deterministic integer hashes per path and resolve collisions in sorted order. Render quoted labels using visible hexadecimal escapes for punctuation outside a safe alphabet. Render the primary relationship with a recorded line. Keep cycles and distinguish dynamic and re-export connectors. Report lost groups, coordinates and secondary evidence.

## Interaction and accessibility

A named direction selector controls both actions. Empty selections show zero counts. Clipboard failures leave download available. Oversized inputs report omissions beside the controls and in a Mermaid comment.

The dialog uses labeled controls, keyboard focus containment, status messages and Escape to return focus. File jobs can be cancelled. Immediate preview changes and native download actions have no pending worker to cancel.

## Contracts, persistence and privacy

mermaidDocument returns the text, notice and counts. generateMermaidFlowchart remains a string wrapper. Direction is restricted to LR, RL, TB or BT. The Clipboard API is used only on Copy. The app never invokes a remote diagram service.

React controls use the existing application and browser file APIs. No new runtime dependency or network request is needed. Presentation choices and consent are transient. There is no IndexedDB schema change. Graph schema 1.2.0 remains supported. No imported code is executed. Treat downloaded metadata as private.

## Performance

At most 120 paths, 320 links and 112 label units before the shortening mark. The generator stops adding links before 46,800 code units to leave room for the summary. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/export/mermaid.ts` (changed)
- `src/features/export/MermaidPanel.tsx` (added)
- `src/features/export/useExport.ts` (added)
- `src/features/export/ExportModal.tsx` (changed)
- `src/test/export/mermaid.test.ts` (added)
- `tests/browser/phase06.py` (added)
- `tests/browser/export_consumers.py` (added)
- `tests/browser/export_benchmark.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_06.md) for supporting integration and documentation changes.

## Verification

Two unit tests passed across all directions, reordering, cycles, duplicate labels, invalid direction, syntax punctuation and truncation. Mermaid 11.17.2 parsed and rendered the downloaded hostile-label fixture locally.

- `node_modules/.bin/vitest run src/test/export` passed all 19 Phase 6 tests in eight files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 180 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js MERMAID_JS=../qa6/node_modules/mermaid/dist/mermaid.min.js MARKED_JS=../qa6/node_modules/marked/lib/marked.umd.js python -B tests/browser/phase06.py` exited 0.

## Manual reproduction and acceptance

Choose Bottom to top, download the .mmd and open it in a Mermaid consumer. Check arrows for cyclic imports, independent nodes for duplicate display names and the counts in the final comment.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Syntax fixtures for special characters, duplicate labels, cycles, and truncation.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

Special punctuation appears as its hexadecimal code in angle brackets, for example ⟨22⟩ for a double quote. A subset can omit the rest of a cycle. Colors describe the full graph. Consumer layout and fonts can vary.

Retry after reducing the selection or project size. Preserve the original ZIP. For rollback to Phase 5, export a private JSON snapshot first. The older version can read the graph JSON but cannot open the new container directly.
