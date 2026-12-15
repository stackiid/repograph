# ADR 004 - Project data and graph exploration

Accepted 2026-12-12 for Features 025 through 034.

## Decision

Keep the canonical ProjectGraph at schema 1.2.0. A view owns transient search, focus, grouping and path state. A small optional navigation record belongs to a saved IndexedDB workspace. Browser display preferences have no repository identifiers. Keep the installed graph renderer and implement deterministic layout as TypeScript functions, also reusable by SVG export.

## Reasons and consequences

1. File IDs and statement locations must survive folding. Projected groups retain original files and folded links retain all contributors. Internal relationships stay in the group detail. Directed counts refer to file pairs. An evidence count refers to statements, which may be higher.
2. Computing neighborhoods before intersecting file filters keeps hop meaning stable. Search and trace resolve original IDs. Path kind filters also change the canvas. Expanding a trace can clear file restrictions. Table and file exports always have individual matching records.
3. Adaptive folding is derived from measured counts. Searching or tracing suspends automatic groups. Users can expand them, choose a different grouping or force full detail. A flat repository may have no useful grouping. See [benchmarks](../../testing/PERFORMANCE_BENCHMARKS.md).
4. Explicit Save captures navigation with the workspace so unsaved project paths do not enter persistent preferences. Missing visits are discarded. Missing named targets remain disabled and removable. Imported snapshots do not inherit private navigation. A name or path may be sensitive.
5. Old workspace records can be read without rewriting them. An earlier strict validator may reject a record with the new optional navigation field. Before reverting, export the graph and retain the current build for access to navigation. No storage-version upgrade or new remote service is needed.

## Verification

Run the [strategy](../../testing/TEST_STRATEGY.md). The [inventory](../../release/CHANGES_04.md) tracks file-level differences from Phase 3. The [report](../../release/PHASE_04_REPORT.md) records outcomes.
