# Phase 5 implementation plan

2026-12-13. Input SHA-256 8ea1b5a078d14ab2fc24b61703cfc214a128a03754faa90948e2ff00e6f77d65. Phase 4 ZIP matched 330 files. Baseline checks passed for TypeScript, 140 tests, 176 modules, Vite single-file build, the symbol browser suite and nine chain measurements. No lint configuration.

| Feature | Existing behavior and intended modules | Acceptance checks |
|---|---|---|
|035|Replace the 4000-line preview cutoff in features/source-viewer with bounded highlighting, paging and keyboard access. Share core/source guards.|Malformed markup, binary, empty, huge lines, late jumps and focus.|
|036|Reuse the Phase 2 catalog and references in core/symbols and features/symbols. Expose both directions from source.|Alias, ambiguous shadow, no target, no retained text.|
|037|Replace eager substring scanning with a cancellable bounded core/search scanner and features/search controls.|Malformed and expensive regex, scopes, caps, binary and cancellation, timings.|
|038|Use reverse edges and symbols beyond inspector counts. Add core/impact and a project analysis dialog.|Cycles, direct and distant paths, unresolved records, tests.|
|039|Reuse strict snapshot validation in core/comparison. Compare current project with saved or imported data.|Schema, file and link changes, symbol identity, unavailable source, ambiguous renames, cancellation.|
|040|Build on Babel and existing entry rules in core/frameworks. Present supported routes and roots with evidence.|Imported vs shadowed APIs, nested/static/path conventions, overrides and dynamic limits.|
|041|Join framework, symbol and JSX evidence in core/components. Show explicit prop names where supported.|Aliases, hooks, composition, provider, consumers, stores, spreads and absent text.|
|042|Unify test matching in core/testing and metrics. Show reasons and limitations in UI.|Naming, direct imports, ambiguous same stems and nearby non-tests.|

Add unit fixtures per stage and production Chromium regression, axe, keyboard, responsive and performance checks. Preserve public schema 1.2.0, earlier fixtures, package files, CI, archive handling and release history. No new dependency, execution of source, network transfer or persistent fields. Update individual feature files, architecture, registry, changelog, QA and report. Verify the ZIP in a fresh directory and stop after 042.
