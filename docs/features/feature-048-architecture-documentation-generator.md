# 048 - Architecture documentation generator

Macro-phase 6 | COMPLETE | Priority High | Verified 2026-12-13

Related features and dependencies include 009 through 024, 040 and 045. See [ADR 006](../architecture/ADR/006-phase-six.md).

## Problem and user story

The report already carried hubs, cycles, references and policy evidence. It lacked a language table, a structured entry and route inventory, kind counts and bounded escaping. As a maintainer I want repeatable documentation of the analysis that cites specific files without guessing design intent.

## Scope and expected result

Generate deterministic Markdown summaries for project overview, languages, entry points, dependency overview, cycles, metrics, findings, and limitations. Include source paths/evidence. Never invent business intent.

The scope is local static output. Source execution, remote rendering and automatic publication are excluded.

## Implementation and algorithm

Architecture Doc includes repository counts, languages, roots, route evidence, dependency kinds, cycles, measured findings, source paths, statements, framework and symbol evidence, calls, flow, policy results and caveats. It omits source bodies and secret previews.

Use the stored analysis timestamp, stable tie breaks, explicit inventory order and sorted language and kind summaries. Quote structural punctuation as numeric entities. Normalize controls and interrupt URL autolinks. Use the recorded coordinates and preserve unsupported or unresolved evidence.

## Interaction and accessibility

The documentation button describes its full-project scope. It supports cancellation during generation. Missing roots, missing links and unavailable reference indexing have explicit wording. The dialog announces export errors and successful download requests.

The dialog uses labeled controls, keyboard focus containment, status messages and Escape to return focus. File jobs can be cancelled. Immediate preview changes and native download actions have no pending worker to cancel.

## Contracts, persistence and privacy

generateArchitectureMarkdownReport produces UTF-8 Markdown from the complete validated graph. Existing architecture and intelligence sections remain in use. The overview module projects route and language records. User-entered diagram notes are separate.

React controls use the existing application and browser file APIs. No new runtime dependency or network request is needed. Presentation choices and consent are transient. There is no IndexedDB schema change. Graph schema 1.2.0 remains supported. No imported code is executed. Treat downloaded metadata as private.

## Performance

The worker enforces a 24 MiB document ceiling and a 262,144-unit maximum for any single escaped input. A running text budget also catches repeated large labels before final assembly. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/export/markdown.ts` (changed)
- `src/core/export/report/overview.ts` (added)
- `src/core/export/report/markdownText.ts` (added)
- `src/core/export/limits.ts` (added)
- `src/features/export/Downloads.tsx` (added)
- `src/workers/fileProtocol.ts` (added)
- `src/test/export/markdown.test.ts` (added)
- `tests/browser/phase06.py` (added)
- `tests/browser/export_consumers.py` (added)
- `tests/browser/export_benchmark.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_06.md) for supporting integration and documentation changes.

## Verification

Two new tests and existing architecture and language checks passed. Two browser downloads were identical. Marked 15.0.12 produced tables and evidence without active markup, links or injected elements in the hostile fixture.

- `node_modules/.bin/vitest run src/test/export` passed all 19 Phase 6 tests in eight files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 180 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js MERMAID_JS=../qa6/node_modules/mermaid/dist/mermaid.min.js MARKED_JS=../qa6/node_modules/marked/lib/marked.umd.js python -B tests/browser/phase06.py` exited 0.

## Manual reproduction and acceptance

Download Architecture Doc twice. Compare the bytes and inspect the entry and language tables, closed path, real main.ts line 2 evidence and caveats. Confirm the private source comment is absent.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] Deterministic output tests, escaping, and verified evidence.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

The same stored graph gives repeatable output. New analysis timestamps and parser settings can alter the document. Unsupported imports can hide relationships. Paths, labels and identifier names still require review before publication.

Retry after reducing the selection or project size. Preserve the original ZIP. For rollback to Phase 5, export a private JSON snapshot first. The older version can read the graph JSON but cannot open the new container directly.
