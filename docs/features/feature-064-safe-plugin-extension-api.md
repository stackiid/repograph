# 064 - Safe plugin/extension API

Macro-phase 9 | COMPLETE | Required | Completed 2026-12-14

Related features and dependencies include 009-024, 025-034, 043-049, 055-060. See [ADR 009](../architecture/ADR/009-phase-nine.md).

## Problem and user story

Parser adapters existed. Project analyzers, overlays and exporters lacked a shared versioned registration boundary.

As a maintainer I need to add reviewed local functionality while keeping imported projects inert and bad results isolated.

## Scope, behavior and states

Added API 1 for parser adapters, analyzers, overlays and count exporters. Registration is by static TypeScript import and rebuild. Insights exposes installed capabilities, results, graph highlighting and explicit JSON download.

The registry rejects conflicting IDs or languages and incompatible declarations. Parser failures yield file diagnostics and cancellation propagates. Project adapters receive frozen file facts. The host validates text, overlay IDs and numeric results before rendering. Failures stay visible and other callbacks can run.

## Interfaces, storage and privacy

Parsers require source. Other built-ins use file IDs, incoming and outgoing link counts, lines and cycle membership. No uploaded code, remote plugin loader, extension permissions or persistent installation exists. Download uses the browser only on request.

## Accessibility and performance

Textual badges appear in the graph and table with a clear action. Bounded text and count outputs prevent excessive presentation. The example overlay is transient and optional. See the [measured baseline and regression results](../testing/PERFORMANCE_BENCHMARKS.md) for project-level costs.

## Implementation files

- `src/core/extensions/contracts.ts` (Added)
- `src/core/extensions/registry.ts` (Added)
- `src/core/extensions/builtins.ts` (Added)
- `src/core/extensions/run.ts` (Added)
- `src/core/parsers/adapterRegistry.ts` (Changed)
- `src/features/extensions/ExtensionsPanel.tsx` (Added)
- `src/features/graph-explorer/FileGraphNode.tsx` (Changed)
- `src/features/graph-explorer/GraphCanvas.tsx` (Changed)
- `src/features/graph-explorer/GraphTable.tsx` (Changed)
- `docs/architecture/EXTENSIONS.md` (Added)

No files removed. See the [full inventory](../release/CHANGES_09.md) for shared changes.

## Tests and verification

- `src/test/workflows/extensions.test.ts` (Added)
- `tests/browser/welcome_checks.py` (Added)

`npm run verify` passed with 227 tests across 60 files. `python -B tests/browser/phase09.py` passed four workflows with eight axe scans. Both the setup and command results are in the [phase report](../release/PHASE_09_REPORT.md).

### Reproduction and observed result

Open Insights and Extensions. Download the size report for the three-file fixture. Highlight direct consumers, switch to Table View and clear the overlay. Exercise malformed and failing adapters in Vitest.

Counts matched the three files. One direct consumer appeared in both views and clearing removed it. Contract, registration and failure checks passed.

### Acceptance

- [x] Version and duplicate policies passed.
- [x] Failure handling and frozen input checks passed.
- [x] Counts, graph and table overlays passed.

## Limitations and recovery

Reviewed extensions have the privileges of application code. Synchronous error handling cannot contain hostile code or infinite loops. Static link counts can miss runtime imports. Remove a registration and rebuild to roll back. See the [release procedure](../release/RELEASE_PROCESS.md) for build rollback.
