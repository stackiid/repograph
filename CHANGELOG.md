# Changelog

All notable changes to RepoGraph are documented in this file.

## 2026-12-12 - Macro-phase 1, Features 001 through 008

- Replaced the starter audit with a 49-file baseline inventory and 70 individual feature assessments.
- Divided ingestion, graph navigation, inspectors, dialogs, exports and analysis into owned modules. Kept compatibility entry points.
- Added schema checks and v1 regression fixtures, explicit storage failures, cancellable worker imports and bounded ZIP extraction.
- Added evidence filters, state and location details, scoped aliases, local package resolution and a typed parser registry.
- Removed external font loading. Added keyboard, browser, accessibility, architecture and release checks.

The entry below records the original release history. Current acceptance evidence is in the [Phase 1 report](docs/release/PHASE_01_REPORT.md).

## [0.3.0] - 2026-10-20

### Added
- **Phase 001 Baseline Audit:** Documented starter template audit, network inventory, and storage footprint in `docs/architecture/BASELINE_AUDIT.md`.
- **Safe ZIP Ingestion Engine:** Added binary PKZIP header traversal rejection, null-byte filtering, byte/file count caps, and configurable ignore directories (`src/core/archive/`).
- **Syntax-Aware Parsers & Resolver:** Integrated `@babel/parser` AST adapter for JS/JSX/TS/TSX (imports, barrel re-exports, literal dynamic imports, symbols, JSX renders, custom hooks, routes) plus Python static module adapter and `tsconfig.json` alias resolver.
- **Graph Intelligence:** Added Tarjan Strongly Connected Components circular dependency detection, BFS shortest path tracer (`Directed`, `Reverse Impact`, `Undirected`), coupling/instability metrics, blast-radius estimation, and test file candidate mapping.
- **Interactive Workspace & Accessibility:** Implemented dark/light design tokens, `@xyflow/react` canvas with `Flow`, `Folders`, and `Radial` layouts, collapsible folder clusters, safe line-highlighted source viewer, `Ctrl/Cmd + K` command palette, and full accessible HTML table view.
- **Local Persistence & Exports:** Added opt-in IndexedDB workspace snapshots, `Clear Local Data`, and `.repograph.json`, `.svg`, `.mmd` (Mermaid), `.csv`, and `.md` exporters.
