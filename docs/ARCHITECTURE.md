# Architecture

RepoGraph has two entry paths in one static build. Reference pages answer questions about the product and its capabilities. The Import application analyzes project data and owns the active workspace. They share theme assets and selected preferences. The reference pages can be generated without a user's project.

## Entry points

| Boundary | Owner | Responsibility |
|---|---|---|
| Build and development | [Vite config](../vite.config.ts), [site server](../site/server.ts) | Transform the application HTML, serve development routes and invoke site generation during a production build. |
| Public pages | [Site settings](../site/settings.mjs), [builder](../site/build.mjs), [layout](../site/shared/layout.mjs) | Route titles, navigation, policies, inline styles, optional scripts, icons, metadata and sitemap. |
| Coverage | [Build records](../site/catalog/records.ts), [page](../site/catalog/page.mjs), [filter](../site/catalog/filter.ts) | Read profile data during the build. Publish static rows. Filter existing text in the browser. |
| Application | [React entry](../src/main.tsx), [composition](../src/app/App.tsx) | Set up confirmations, tooltips, active graph, selection, panes and tasks. |
| Navigation | [Workspace route](../src/app/useWorkspaceRoute.ts) | Use fragment changes to move between the importer and an in-memory workspace without serializing a repository into a URL. |
| Offline | [Scoped worker](../src/features/offline/shell.js) | Validate two HTML responses against build digests before replacing the installed launch documents. |

The production build places the single-file React entry at `import/index.html`. Home and the reference pages have their own HTML. Project content never enters the site-generation step. The service worker handles optional offline launch. It is independent of the computation workers.

## Ownership rules

The [architecture check](../tests/architecture.mjs) resolves local imports, including types, and detects import cycles. Core owns formats, algorithms and validation. Core modules cannot import React or UI code. Workers can depend on other workers and core. Features cannot reach back into app composition. Shared UI components own control semantics and interaction patterns.

| Module | Contract with its callers |
|---|---|
| `src/core/archive` | Treat ZIP directory metadata and remote file lists as untrusted. Return a bounded inventory with paths, file contents where available and exclusion reasons. |
| `src/core/languages` and `parsers` | Classify supported files and return declarations, relationships and diagnostics. Unsupported syntax can leave partial evidence. |
| `src/core/resolution` | Resolve selected paths, aliases, workspace package names and local modules against the inventory. |
| `src/core/analysis` | Orchestrate scanning, parsing, linking, indexing, diagnostics and final validation. |
| `src/core/graph` | Compute graph views, layouts, groups, cycles and paths. Keep filters separate from the project graph. |
| `src/core/contracts` | Define graph and workspace shapes. Validate counts, identifiers, versions and cross-record references. |
| `src/core/persistence` | Store revision-aware local workspaces, views and recovery data. |
| `src/core/export` | Produce bounded representations of a graph. Preserve format-specific limits and source policy. |
| `src/features` | Implement import, graph navigation, source inspection, analysis, settings, review and delivery actions. |
| `src/shared` | Share brand geometry, typography, motion, theme and reusable controls. |

## A file through the pipeline

1. [Import orchestration](../src/features/project-import/useProjectImport.ts) starts an operation. GitHub imports first construct an in-memory archive. The demo follows the analysis path with synthetic content. Saved graphs and snapshots are validated separately.
2. [Browser analysis](../src/workers/analyzeInBrowser.ts) coordinates worker execution, cancellation and fallback. The [protocol](../src/workers/analysisProtocol.ts) describes messages across that boundary. Unexpected input must fail before it can replace a valid graph.
3. [Project analysis](../src/core/analysis/analyzeProject.ts) reads the inventory, applies selected scanning and configuration, invokes adapters and resolves local references. A masked analysis copy can differ from retained source.
4. [Linking](../src/core/analysis/linkRelationships.ts) collects evidence for a directed file pair. [Reference indexing](../src/core/symbols/references.ts) and [flow analysis](../src/core/calls/dataFlow.ts) can add further evidence when enabled. Multiple statements can support one edge.
5. [Cycles](../src/core/graph/cycleDetector.ts) and [metrics](../src/core/graph/metricsEngine.ts) operate on the assembled graph. [Validation](../src/core/contracts/validateGraph.ts) checks the result before use.
6. [Graph filtering](../src/core/graph/filterProjectGraphView.ts) produces a presentation. Selection connects the canvas, table, inspector and source. [Large-map rendering](../src/features/graph-explorer/scale/MapLayer.tsx) keeps the view responsive by painting a bounded area.

## Storage, workers and updates

The active project is a browser object. A manual save uses an IndexedDB transaction. The view catalog is validated on read. A stale revision can stop a write. Export unsaved work before resolving a conflict. See [storage behavior](PRIVACY_AND_STORAGE.md).

The analysis worker handles repository processing. The file worker handles file operations, the comparison worker supports project comparisons and the lane worker plans graph connections. Worker transport improves scheduling. The same validation and resource policies apply when a local fallback runs.

Update ZIP can reuse eligible parser output within the current session. [The update operation](../src/core/analysis/incremental/update.ts) retains identity and user-defined rules and validates the replacement. A cached parse of an unchanged importer cannot establish that its dependency target is still present. Resolution and global metrics must reflect the new inventory.

## Extending analysis

Add a reviewed local implementation with a typed input, an explicit evidence rule and testable limits. [Built-ins](../src/core/extensions/builtins.ts) use the [extension registry](../src/core/extensions/registry.ts). Parser, analyzer, overlay and exporter registrations have different responsibilities. Treat additions as privileged application code. The registry has no installer for uploaded scripts.

1. Define a focused example and a counterexample that must stay unresolved.
2. Check adapter registration, the file detector and resolution with standalone and mixed projects.
3. Preserve explainable locations and record uncertainty. Review source-free export and reimport.
4. Add the corresponding coverage notes, update [the reference](LANGUAGES.md), and rerun [verification](TESTING.md).

## Failure boundaries

Archive rejection and malformed snapshots stop the import. A parser failure can instead leave a file with diagnostics. Missing metadata should disable unsupported actions. A stale storage write must preserve an opportunity to recover work. When investigating, identify the first stage with unexpected output and record only a synthetic example. Use the [feature reference](FEATURES.md) to find regression coverage.

## Trust boundaries in Defeat 1

The analysis entry `analyzeExtractedFiles` takes normalized inventories, including output from `extractZipArchive`. Retain this boundary for future input adapters. Workers run bounded parsers and project a masked graph into the display. In a local fallback the same projection is applied in the tab. Incremental parser state is session-local. An imported snapshot never contributes to that cache.

A session WeakMap associates displayed contents with an original-source reader. A source-bearing action can reopen the selected ZIP or snapshot locally and verify the masked text still agrees. Saved source is projected before preview. A mismatched restore aborts. Map-only uses the snapshot projection. Storage uses the existing expected revision check. The privacy dialog resets the app session, drops restorers, terminates analysis and revokes download URLs.

## From a folder to a revision

The import hook owns read permission, a generation counter and a single cancelable job. Directory handles are never sent to a worker. The directory walker and directory-file fallback normalize one root to path and size records. Both apply the archive inventory policy, then clamp retained bodies and read bounded batches. The optional ZIP member cache compares the original compressed bytes, size and CRC before using an already validated body. Only small deflated members of bounded inputs qualify.

Worker protocol 1 accepts an additive local-folder input restricted to validated inventory data. The ordinary ZIP and folder paths converge on analyzeExtractedFiles. One parser session can survive an eligible edit. A canceled worker is terminated. A generation check and a second directory inventory guard commitment. The old graph remains usable after a failed update. A directory read is not an atomic filesystem snapshot. Paths added after the last verification require another refresh.

A refresh retains the workspace ID. It carries forward existing rules and applies the restored view only to surviving targets. The current map retains the prior camera and offsets in a mounted canvas. New files occupy an extra shelf until Reset positions. Cluster boxes are dropped after a membership change to avoid stale geometry. A deliberate layout or filter change recomputes the map. Saved data uses the existing stores.

## Local review pipeline

The change-review feature owns both slots, attachments and session decisions. The comparison worker also serves the review request. Core review indexes each graph independently, compares declarations, evidence and strongly connected sets, then walks reverse paths in the appropriate revision. The optional policy is applied to temporary copies. Keeping revision indexes separate prevents paths across unrelated versions. Reports project a bounded subset into a separate schema. No new persisted graph field is required.
