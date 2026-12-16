# Phase 6 implementation plan

13 December 2026. Accepted input SHA-256 0b6a2ec322ac805b51a2110ea714f5465c6b74a4e8d47d9c13e364d2aa12365e. All 376 files matched. Baseline passed 161 tests, TypeScript, 206 module checks, single-file build, Phase 1 production browser flow with five downloads and nine timing runs. There is no lint script.

| Feature | Existing behavior and planned work | Checks |
|---|---|---|
|043|Replace unrestricted SVG extent calculations with bounded geometry and escaped primitives in core/export. Keep the five layout algorithms.|Empty, loops, hostile labels, folders, dimensions, large graphs and real download.|
|044|Replace ordinal Mermaid IDs with deterministic path IDs. Add direction and omission counts.|Reordered files, duplicates, cycles, hostile syntax, truncation and local Mermaid consumer.|
|045|Retain graph 1.2.0 and legacy migrations. Harden source opt-in, JSON validation and edge CSV. Document the contracts.|Round trips, invalid records, controls, formulas, quotes and CSV reader.|
|046|Add print model and printable pages in features/export. Use native browser print and PDF.|Page breaks, capped content, no source, real PDF extraction and visible evidence.|
|047|Split the old export dialog into controls and preview. Share one SVG for preview, download and print.|Updated settings, invalid values, exact bytes, keyboard, focus, contrast and desktop/mobile.|
|048|Complete Markdown with deterministic language, entry and dependency evidence while preserving existing analysis sections.|Repeated generation, hostile labels, local Markdown parser, limits and source exclusion.|
|049|Use the existing ZIP writer and guarded reader for a versioned .repograph container. Reuse snapshot validation in import and comparison. Perform large jobs in a worker.|Analysis and full retained text, legacy JSON, invalid manifests, traversal, expansion, cancellation and round trips.|

Keep the lockfile, application dependencies, stored workspace format, canonical analysis schema, graph algorithms, earlier tests, release history and Pages workflow intact. No network or remote rendering. Review changed modules, document all eight features and measure before and after. Repeat the suite in an extracted release, verify archive contents, and stop after 049.
