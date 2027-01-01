# Feature reference

Find the task you want to perform, then follow the source link to its implementation or validation check. The numbers identify stable entries in the [capability registry](../tests/release/capabilities.json). They do not indicate menu positions. For key bindings, see [Jump commands](COMMANDS_AND_COVERAGE.md).

## Project intake and contracts

| ID | Capability | Review task | Entry point |
| --- | --- | --- | --- |
| 001 | Baseline audit and feature inventory | Locate the original implementation and the checks that protect it. | [ARCHITECTURE.md](../docs/ARCHITECTURE.md) |
| 002 | Feature-based architecture | Find the module responsible for a workspace action before editing it. | [App.tsx](../src/app/App.tsx) |
| 003 | Canonical graph contracts and schema | Check graph identities and references at the reader boundary. | [types.ts](../src/core/contracts/types.ts) |
| 004 | Diagnostics and error recovery | Read the first actionable error and retry without discarding a valid map. | [operationError.ts](../src/core/diagnostics/operationError.ts) |
| 005 | ZIP safety and resource limits | Check archive paths and resource budgets before retaining text. | [pathUtils.ts](../src/core/archive/pathUtils.ts) |
| 006 | Evidence and confidence | Distinguish an observed statement from an inferred connection. | [evidence.ts](../src/core/analysis/evidence.ts) |
| 007 | Dependency resolution | Follow a local path to its target or read why it remains unresolved. | [dependencyResolver.ts](../src/core/resolution/dependencyResolver.ts) |
| 008 | Parser adapter foundation | Choose a language reader for each eligible file independently. | [adapterContract.ts](../src/core/parsers/adapterContract.ts) |

## Language and symbol evidence

| ID | Capability | Review task | Entry point |
| --- | --- | --- | --- |
| 009 | Python support | Trace a relative import across Python package boundaries. | [pythonAdapter.ts](../src/core/parsers/pythonAdapter.ts) |
| 010 | Additional language adapters | Compare how Go packages and Java imports map to local files. | [javaAdapter.ts](../src/core/parsers/javaAdapter.ts) |
| 011 | Framework-aware analysis | Check the convention behind a route or component suggestion. | [detect.ts](../src/core/frameworks/detect.ts) |
| 012 | Symbol index | Locate declarations by name and inspect their source positions. | [catalog.ts](../src/core/symbols/catalog.ts) |
| 013 | Call graph and static data flow | Follow supported call sites and inspect the inferred value path. | [paths.ts](../src/core/calls/paths.ts) |

## Architecture checks

| ID | Capability | Review task | Entry point |
| --- | --- | --- | --- |
| 014 | Circular dependency detector | Find a closed chain and read the statements on each hop. | [cycleDetector.ts](../src/core/graph/cycleDetector.ts) |
| 015 | Dead-code and orphan candidates | Check unreferenced candidates against tests and external entry points. | [candidates.ts](../src/core/architecture/candidates.ts) |
| 016 | Dependency depth | Count the shortest route from an active entry to a selected file. | [depth.ts](../src/core/architecture/depth.ts) |
| 017 | Coupling and cohesion metrics | Compare incoming and outgoing dependencies across modules. | [coupling.ts](../src/core/architecture/coupling.ts) |
| 018 | Centrality and critical modules | Identify heavily connected files that warrant closer review. | [centrality.ts](../src/core/architecture/centrality.ts) |
| 019 | Architecture layer validation | Compare an import with the permitted direction between layers. | [layers.ts](../src/core/rules/layers.ts) |
| 020 | Module boundary violations | Find a concrete statement that crosses a configured boundary. | [boundaries.ts](../src/core/rules/boundaries.ts) |
| 021 | Complexity indicators | Open the controls contributing to a file's complexity signal. | [complexity.ts](../src/core/architecture/complexity.ts) |
| 022 | Architecture health dashboard | Read project-wide measurements before narrowing the visible graph. | [dashboard.ts](../src/core/architecture/dashboard.ts) |
| 023 | Dependency risk map | Rank files by distinct review signals and check each reason. | [risk.ts](../src/core/architecture/risk.ts) |
| 024 | Architecture rule editor | Choose entry files and express permitted relationships. | [RuleEditor.tsx](../src/features/architecture/RuleEditor.tsx) |

## Map navigation

| ID | Capability | Review task | Entry point |
| --- | --- | --- | --- |
| 025 | Advanced layouts | Switch layouts to make long dependency paths easier to follow. | [layoutEngine.ts](../src/core/graph/layoutEngine.ts) |
| 026 | Focus/neighborhood mode | Limit the visible map to the selected file and nearby connections. | [pathFinder.ts](../src/core/graph/pathFinder.ts) |
| 027 | Collapsible groups/clusters | Collapse related nodes and reopen them for individual evidence. | [grouping.ts](../src/core/graph/grouping.ts) |
| 028 | Dependency path finder | Find an ordered path between two files and verify each edge. | [pathFinder.ts](../src/core/graph/pathFinder.ts) |
| 029 | Advanced search and filters | Combine evidence and file filters to reduce visual noise. | [search.ts](../src/core/graph/search.ts) |
| 030 | Smart navigation and command palette | Jump to a file or run a command without leaving the keyboard. | [CommandPaletteModal.tsx](../src/features/navigation/CommandPaletteModal.tsx) |
| 031 | Visual customization | Change the label density and appearance of the active map. | [appearance.ts](../src/features/settings/appearance.ts) |
| 032 | Adaptive rendering and large-graph mode | Inspect a dense project at a useful zoom level. | [renderPolicy.ts](../src/features/graph-explorer/renderPolicy.ts) |
| 033 | Navigation history and bookmarks | Return to an earlier selection after following a chain of imports. | [history.ts](../src/features/navigation/history.ts) |
| 034 | Legend and relationship semantics | Compare line styles and direction with the relationship key. | [GraphLegend.tsx](../src/features/graph-explorer/GraphLegend.tsx) |

## Source and change review

| ID | Capability | Review task | Entry point |
| --- | --- | --- | --- |
| 035 | Source viewer | Read a file at an absolute line without changing the project. | [document.ts](../src/core/source/document.ts) |
| 036 | Definition and references | Check which declaration a selected identifier refers to. | [navigation.ts](../src/core/symbols/navigation.ts) |
| 037 | Full-project search | Find a phrase in the source retained by the workspace. | [pattern.ts](../src/core/search/pattern.ts) |
| 038 | Change impact analysis | Review immediate dependents before expanding to indirect impact. | [changeImpact.ts](../src/core/impact/changeImpact.ts) |
| 039 | Graph comparison | Compare two graph versions and examine changed dependencies. | [compare.ts](../src/core/comparison/compare.ts) |
| 040 | Routes and entry points | Check the evidence for a suggested application entry. | [detect.ts](../src/core/frameworks/detect.ts) |
| 041 | Component relationship explorer | Follow a component to the files that render it. | [componentMap.ts](../src/core/components/componentMap.ts) |
| 042 | Test relationship mapping | Look for related test files and verify what they actually cover. | [conventions.ts](../src/core/testing/conventions.ts) |

## Diagrams and portable records

| ID | Capability | Review task | Entry point |
| --- | --- | --- | --- |
| 043 | SVG export | Export scalable artwork for a focused architecture discussion. | [svg.ts](../src/core/export/svg.ts) |
| 044 | Mermaid export | Copy a small diagram into a Markdown review. | [mermaid.ts](../src/core/export/mermaid.ts) |
| 045 | JSON/CSV graph export | Choose a reusable graph record or a spreadsheet of relationships. | [csv.ts](../src/core/export/csv.ts) |
| 046 | PDF/report export | Prepare a report and check page breaks in print preview. | [printModel.ts](../src/core/export/report/printModel.ts) |
| 047 | Presentation styling | Set a title and notes appropriate to the audience. | [presentation.ts](../src/core/export/presentation.ts) |
| 048 | Architecture documentation generator | Generate a readable account of the measured architecture. | [markdown.ts](../src/core/export/markdown.ts) |
| 049 | Shareable `.repograph` snapshots | Move a graph between profiles with optional source inclusion. | [create.ts](../src/core/export/bundle/create.ts) |

## Persistence and refresh

| ID | Capability | Review task | Entry point |
| --- | --- | --- | --- |
| 050 | Project dashboard | Reopen a local project and check the saved source state. | [projectSummary.ts](../src/core/persistence/projectSummary.ts) |
| 051 | Saved views and annotations | Store a useful perspective with context for the next reviewer. | [schema.ts](../src/core/persistence/views/schema.ts) |
| 052 | Storage manager and recovery | Check available browser storage and remove obsolete records. | [database.ts](../src/core/persistence/database.ts) |
| 053 | Incremental analysis | Refresh a project and check which records could be reused. | [parserSession.ts](../src/core/analysis/incremental/parserSession.ts) |
| 054 | Offline-first app shell | Prepare a browser to open the workspace without connectivity. | [registration.ts](../src/features/offline/registration.ts) |

## Privacy and diagnostics

| ID | Capability | Review task | Entry point |
| --- | --- | --- | --- |
| 055 | Privacy and network transparency | Identify which controls can initiate a network request. | [network.ts](../src/core/privacy/network.ts) |
| 056 | Local secret-pattern scanner | Check likely secret patterns before sharing project information. | [secretScanner.ts](../src/core/security/secretScanner.ts) |
| 057 | Dependency and supply-chain hygiene | Check locked dependency origins and declared licences. | [dependencies.mjs](../tests/dependencies.mjs) |
| 058 | Accessibility and keyboard support | Navigate results and dialogs without pointer input. | [WorkspaceDrawer.tsx](../src/features/accessibility/WorkspaceDrawer.tsx) |
| 059 | Performance diagnostics and benchmarks | Separate parsing time from graph layout and drawing costs. | [session.ts](../src/core/performance/session.ts) |
| 060 | Sanitized diagnostics export | Review a support file before sending it to the maintainer. | [report.ts](../src/core/diagnostics/report.ts) |

## Workspace preferences and maintenance

| ID | Capability | Review task | Entry point |
| --- | --- | --- | --- |
| 061 | Unified command and shortcut manager | Find the keyboard action corresponding to a visible control. | [registry.ts](../src/features/commands/registry.ts) |
| 062 | Onboarding and isolated demo | Practice a change review without opening private source. | [FirstUse.tsx](../src/features/onboarding/FirstUse.tsx) |
| 063 | Personalization settings | Adjust motion, contrast and analysis limits for the device. | [Personalization.tsx](../src/features/settings/Personalization.tsx) |
| 064 | Safe plugin/extension API | Review declarative overlays before applying them locally. | [contracts.ts](../src/core/extensions/contracts.ts) |
| 065 | Contribution and governance docs | Identify who can authorize a change and how to propose it. | [CONTRIBUTING.md](../CONTRIBUTING.md) |
| 066 | CI and release quality gates | Check the archive and build before approving publication. | [deploy.yml](../.github/workflows/deploy.yml) |

## Profiles and decisions

| ID | Capability | Review task | Entry point |
| --- | --- | --- | --- |
| 067 | User-defined analysis profiles | Apply repeatable settings to a particular analysis task. | [schema.ts](../src/core/profiles/schema.ts) |
| 068 | Architecture decision records | Record why a dependency exists and what would justify changing it. | [records.ts](../src/core/decisions/records.ts) |
| 069 | Design-system relationship map | Trace a shared component across the screens that use it. | [reuseMap.ts](../src/core/design/reuseMap.ts) |
| 070 | Integrated acceptance and release hardening | Recheck graph integrity and the delivered application together. | [relationshipIntegrity.ts](../src/core/contracts/relationshipIntegrity.ts) |

## Choosing an image

Use [PNG artwork](EXPORT_FORMATS.md#png-artwork) for a fixed-size overview or readable detail pages. Choose SVG for a scalable selection and a graph snapshot when another reviewer needs the underlying evidence.
