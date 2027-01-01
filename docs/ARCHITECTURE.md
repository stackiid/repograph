# Application architecture

RepoGraph has two entry points into the same analysis and workspace code. Standard serves a generated website and a browser application. Private packages the application for use without the public site. Neither requires a project analysis server.

## From input to graph

| Boundary | Responsibility | Starting point |
| --- | --- | --- |
| Browser | Select the project, show progress and coordinate the active session | [App](../src/app/App.tsx) |
| File intake | Inspect ZIP structure and read eligible data within limits | [ZIP reader](../src/core/archive/zipReader.ts) |
| Analysis | Build the project inventory, parse files and link the resulting statements | [Project analysis](../src/core/analysis/analyzeProject.ts) |
| Language layer | Choose the reader and collect local facts | [Adapter registry](../src/core/parsers/adapterRegistry.ts) |
| Resolution | Match a reference against project paths and configuration | [Dependency resolver](../src/core/resolution/dependencyResolver.ts) |
| Graph boundary | Check identifiers, membership, ranges and derived totals | [Validator](../src/core/contracts/validateGraph.ts) |

The order matters. A parser can record an import before the target file has been read. Resolution needs an inventory of candidate paths. A duplicate name or a missing alias may change an answer even when the importer itself did not change. Keep file-local facts separate from project-wide conclusions.

The [technology analyzer](../src/core/technologies/analyze.ts) collects evidence for packages and conventions. A match can be useful without being a local file edge. The language tables and technology catalogs have separate checks.

## Workers and presentation

The [analysis worker](../src/workers/analysis.worker.ts) handles expensive project work outside the interface thread. [File tasks](../src/workers/file.worker.ts), [comparisons](../src/workers/comparison.worker.ts) and [routing](../src/workers/lanes.worker.ts) have separate entry points. Preserve the request identity when handling a late response. An earlier job must never replace a later selection.

The full graph is the basis for [metrics](../src/core/graph/metricsEngine.ts) and [cycle detection](../src/core/graph/cycleDetector.ts). The workspace derives visible nodes from that record. The [folder map](../src/core/graph/folderMap.ts) represents collapsed directories, the [layout engine](../src/core/graph/layoutEngine.ts) places cards and the [routing code](../src/core/graph/routing/pipelines.ts) reserves space for connections. Changing the zoom cannot turn an unresolved statement into a resolved one.

## Durable data

Version the graph independently from UI preferences and views. A snapshot reader first checks the structure, then its cross-references. Keep migrations in memory until the user chooses to save. Derived state such as a selected node must refer to the active graph. The [format reference](EXPORT_FORMATS.md) lists the durable boundaries.

## Website and delivery

The [site generator](../site/build.mjs) builds static pages around the compiled app. Public titles, canonical addresses and sharing metadata come from the site manifest. The [Vite configuration](../vite.config.ts) controls the browser build. Test the actual output for each edition whenever a dependency, worker or public integration changes. See [Testing](TESTING.md) for the commands.
