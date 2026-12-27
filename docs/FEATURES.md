# Feature reference

Use this index to trace a capability to its acceptance criteria, implementation and regression tests. Each number refers to one of the original 70 product features. Language numbers in the [language catalog](LANGUAGES.md) are independent. [Commands and destinations](COMMANDS_AND_COVERAGE.md) maps these records to the current interface.

The phase and artifact columns identify the original acceptance run. A check mark records an accepted criterion. Run the [verification suite](TESTING.md) to evaluate a new build. The separate documentation archive preserves the historical plans, measurements and reports.

| ID | Capability | Phase | Original status | Implementation | Tests | Evidence | Gap at acceptance | Archive |
|---|---|---|---|---|---|---|---|---|
| 001 | [Baseline audit and feature inventory](#feature-001) | 1 | COMPLETE | docs/ARCHITECTURE.md, docs/FEATURES.md | tests/verify_release.py | Verified 2026-12-12 | None for Phase 1 | RepoGraph_Phase_1_Verified.zip |
| 002 | [Feature-based architecture](#feature-002) | 1 | COMPLETE | src/app/App.tsx, src/app/WorkspaceToolbar.tsx | tests/architecture.mjs and tests/browser/phase01.py | Verified 2026-12-12 | None for Phase 1 | RepoGraph_Phase_1_Verified.zip |
| 003 | [Canonical graph contracts and schema](#feature-003) | 1 | COMPLETE | src/core/contracts/types.ts, src/core/contracts/files.ts | src/test/snapshotContracts.test.ts and src/test/fixtures/legacy-v1.json | Verified 2026-12-12 | None for Phase 1 | RepoGraph_Phase_1_Verified.zip |
| 004 | [Diagnostics and error recovery](#feature-004) | 1 | COMPLETE | src/core/diagnostics/operationError.ts, src/workers/analysisProtocol.ts | src/test/recovery.test.ts, src/test/analysisFoundation.test.ts and tests/browser/phase01.py | Verified 2026-12-12 | None for Phase 1 | RepoGraph_Phase_1_Verified.zip |
| 005 | [ZIP safety and resource limits](#feature-005) | 1 | COMPLETE | src/core/archive/pathUtils.ts, src/core/archive/zipDirectory.ts | src/test/archiveLimits.test.ts and src/test/recovery.test.ts | Verified 2026-12-12 | None for Phase 1 | RepoGraph_Phase_1_Verified.zip |
| 006 | [Evidence and confidence](#feature-006) | 1 | COMPLETE | src/core/analysis/evidence.ts, src/core/analysis/linkRelationships.ts | src/test/analysisFoundation.test.ts and tests/browser/phase01.py | Verified 2026-12-12 | None for Phase 1 | RepoGraph_Phase_1_Verified.zip |
| 007 | [Dependency resolution](#feature-007) | 1 | COMPLETE | src/core/resolution/dependencyResolver.ts, src/core/resolution/scopedConfigs.ts | src/test/analysisFoundation.test.ts and src/test/coreEngine.test.ts | Verified 2026-12-12 | None for Phase 1 | RepoGraph_Phase_1_Verified.zip |
| 008 | [Parser adapter foundation](#feature-008) | 1 | COMPLETE | src/core/parsers/adapterContract.ts, src/core/parsers/adapterRegistry.ts | src/test/analysisFoundation.test.ts, src/test/coreEngine.test.ts and src/test/recovery.test.ts | Verified 2026-12-12 | None for Phase 1 | RepoGraph_Phase_1_Verified.zip |
| 009 | [Python support](#feature-009) | 2 | COMPLETE | src/core/parsers/pythonAdapter.ts, src/core/parsers/python/imports.ts | src/test/languages/python.test.ts and tests/browser/phase02.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_2_Verified.zip |
| 010 | [Additional language adapters](#feature-010) | 2 | COMPLETE | src/core/parsers/javaAdapter.ts, src/core/parsers/goAdapter.ts | src/test/languages/java.test.ts, src/test/languages/go.test.ts and tests/browser/phase02.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_2_Verified.zip |
| 011 | [Framework-aware analysis](#feature-011) | 2 | COMPLETE | src/core/frameworks/detect.ts, src/features/frameworks/FrameworkFindings.tsx | src/test/languages/frameworks.test.ts and tests/browser/phase02.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_2_Verified.zip |
| 012 | [Symbol index](#feature-012) | 2 | COMPLETE | src/core/symbols/catalog.ts, src/features/symbols/SymbolPanel.tsx | src/test/languages/symbols.test.ts and tests/browser/phase02.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_2_Verified.zip |
| 013 | [Call graph and static data flow](#feature-013) | 2 | COMPLETE | src/core/calls/paths.ts, src/core/calls/dataFlow.ts | src/test/languages/calls.test.ts and tests/browser/phase02.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_2_Verified.zip |
| 014 | [Circular dependency detector](#feature-014) | 3 | COMPLETE | src/core/graph/cycleDetector.ts, src/core/graph/cycleWitness.ts | src/test/architecture/cycles.test.ts, src/test/architecture/report.test.ts and tests/browser/phase03.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_3_Verified.zip |
| 015 | [Dead-code and orphan candidates](#feature-015) | 3 | COMPLETE | src/core/architecture/candidates.ts, src/core/architecture/entries.ts | src/test/architecture/metrics.test.ts, src/test/architecture/rules.test.ts and tests/browser/phase03.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_3_Verified.zip |
| 016 | [Dependency depth](#feature-016) | 3 | COMPLETE | src/core/architecture/depth.ts, src/core/architecture/entries.ts | src/test/architecture/metrics.test.ts, src/test/architecture/rules.test.ts and tests/browser/phase03.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_3_Verified.zip |
| 017 | [Coupling and cohesion metrics](#feature-017) | 3 | COMPLETE | src/core/architecture/coupling.ts, src/core/graph/metricsEngine.ts | src/test/architecture/metrics.test.ts, src/test/architecture/report.test.ts and tests/browser/phase03.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_3_Verified.zip |
| 018 | [Centrality and critical modules](#feature-018) | 3 | COMPLETE | src/core/architecture/centrality.ts, src/core/architecture/dashboard.ts | src/test/architecture/metrics.test.ts, src/test/architecture/dashboard.test.ts and tests/browser/phase03.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_3_Verified.zip |
| 019 | [Architecture layer validation](#feature-019) | 3 | COMPLETE | src/core/rules/layers.ts, src/core/rules/evaluate.ts | src/test/architecture/rules.test.ts, src/test/architecture/report.test.ts and tests/browser/phase03.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_3_Verified.zip |
| 020 | [Module boundary violations](#feature-020) | 3 | COMPLETE | src/core/rules/boundaries.ts, src/core/rules/selectors.ts | src/test/architecture/rules.test.ts, src/test/architecture/dashboard.test.ts and tests/browser/phase03.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_3_Verified.zip |
| 021 | [Complexity indicators](#feature-021) | 3 | COMPLETE | src/core/architecture/complexity.ts, src/core/contracts/files.ts | src/test/architecture/complexity.test.ts, src/test/architecture/dashboard.test.ts and tests/browser/phase03.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_3_Verified.zip |
| 022 | [Architecture health dashboard](#feature-022) | 3 | COMPLETE | src/core/architecture/dashboard.ts, src/features/architecture/ArchitectureDialog.tsx | src/test/architecture/dashboard.test.ts, src/test/architecture/rules.test.ts and tests/browser/phase03.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_3_Verified.zip |
| 023 | [Dependency risk map](#feature-023) | 3 | COMPLETE | src/core/architecture/risk.ts, src/features/architecture/RiskMap.tsx | src/test/architecture/dashboard.test.ts, src/test/architecture/report.test.ts and tests/browser/phase03.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_3_Verified.zip |
| 024 | [Architecture rule editor](#feature-024) | 3 | COMPLETE | src/features/architecture/RuleEditor.tsx, src/features/architecture/EntryPicker.tsx | src/test/architecture/rules.test.ts, src/test/architecture/report.test.ts and tests/browser/phase03.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_3_Verified.zip |
| 025 | [Advanced layouts](#feature-025) | 4 | COMPLETE | src/core/graph/layoutEngine.ts, src/core/graph/layouts/circular.ts | src/test/exploration/layouts.test.ts, tests/browser/phase04.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_4_Verified.zip |
| 026 | [Focus/neighborhood mode](#feature-026) | 4 | COMPLETE | src/core/graph/pathFinder.ts, src/core/graph/filterProjectGraphView.ts | src/test/exploration/focus.test.ts, tests/browser/phase04.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_4_Verified.zip |
| 027 | [Collapsible groups/clusters](#feature-027) | 4 | COMPLETE | src/core/graph/grouping.ts, src/core/graph/filterProjectGraphView.ts | src/test/exploration/groups.test.ts, tests/browser/phase04.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_4_Verified.zip |
| 028 | [Dependency path finder](#feature-028) | 4 | COMPLETE | src/core/graph/pathFinder.ts, src/features/path-finder/PathFinderPanel.tsx | src/test/exploration/paths.test.ts, tests/browser/phase04.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_4_Verified.zip |
| 029 | [Advanced search and filters](#feature-029) | 4 | COMPLETE | src/core/graph/search.ts, src/core/graph/groupFiles.ts | src/test/exploration/search.test.ts, tests/browser/phase04.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_4_Verified.zip |
| 030 | [Smart navigation and command palette](#feature-030) | 4 | COMPLETE | src/features/navigation/CommandPaletteModal.tsx, src/features/navigation/ExplorationBar.tsx | src/test/exploration/history.test.ts, tests/browser/phase04.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_4_Verified.zip |
| 031 | [Visual customization](#feature-031) | 4 | COMPLETE | src/features/settings/appearance.ts, src/features/settings/AppearancePanel.tsx | src/test/exploration/render.test.ts, tests/browser/phase04.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_4_Verified.zip |
| 032 | [Adaptive rendering and large-graph mode](#feature-032) | 4 | COMPLETE | src/features/graph-explorer/renderPolicy.ts, src/features/graph-explorer/GraphCanvas.tsx | src/test/exploration/render.test.ts, tests/browser/phase04.py, tests/browser/renderer.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_4_Verified.zip |
| 033 | [Navigation history and bookmarks](#feature-033) | 4 | COMPLETE | src/features/navigation/history.ts, src/features/navigation/NavigationPanel.tsx | src/test/exploration/history.test.ts, src/test/exploration/persistence.test.ts, tests/browser/phase04.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_4_Verified.zip |
| 034 | [Legend and relationship semantics](#feature-034) | 4 | COMPLETE | src/features/graph-explorer/GraphLegend.tsx, src/features/graph-explorer/buildEdges.ts | src/test/exploration/legend.test.tsx, tests/browser/phase04.py | Verified 2026-12-12 | None for documented scope | RepoGraph_Phase_4_Verified.zip |
| 035 | [Source viewer](#feature-035) | 5 | COMPLETE | src/core/source/document.ts, src/features/source-viewer/SourceViewerModal.tsx | src/test/source/document.test.tsx, tests/browser/phase05.py | Verified 2026-12-13 | None for documented scope | RepoGraph_Phase_5_Verified.zip |
| 036 | [Definition and references](#feature-036) | 5 | COMPLETE | src/core/symbols/navigation.ts, src/features/source-viewer/LineSymbols.tsx | src/test/source/navigation.test.ts, tests/browser/phase05.py | Verified 2026-12-13 | None for documented scope | RepoGraph_Phase_5_Verified.zip |
| 037 | [Full-project search](#feature-037) | 5 | COMPLETE | src/core/search/pattern.ts, src/core/search/projectSearch.ts | src/test/source/search.test.ts, tests/browser/phase05.py, tests/browser/source_benchmark.py | Verified 2026-12-13 | None for documented scope | RepoGraph_Phase_5_Verified.zip |
| 038 | [Change impact analysis](#feature-038) | 5 | COMPLETE | src/core/impact/changeImpact.ts, src/features/insights/ImpactPanel.tsx | src/test/insights/impact.test.ts, tests/browser/phase05.py | Verified 2026-12-13 | None for documented scope | RepoGraph_Phase_5_Verified.zip |
| 039 | [Graph comparison](#feature-039) | 5 | COMPLETE | src/core/comparison/compare.ts, src/core/comparison/job.ts | src/test/insights/compare.test.ts, tests/browser/phase05.py, tests/browser/source_benchmark.py | Verified 2026-12-13 | None for documented scope | RepoGraph_Phase_5_Verified.zip |
| 040 | [Routes and entry points](#feature-040) | 5 | COMPLETE | src/core/frameworks/detect.ts, src/core/frameworks/react.ts | src/test/insights/routes.test.ts, tests/browser/phase05.py | Verified 2026-12-13 | None for documented scope | RepoGraph_Phase_5_Verified.zip |
| 041 | [Component relationship explorer](#feature-041) | 5 | COMPLETE | src/core/components/componentMap.ts, src/core/components/inspectSyntax.ts | src/test/insights/components.test.ts, tests/browser/phase05.py | Verified 2026-12-13 | None for documented scope | RepoGraph_Phase_5_Verified.zip |
| 042 | [Test relationship mapping](#feature-042) | 5 | COMPLETE | src/core/testing/conventions.ts, src/core/testing/relationships.ts | src/test/insights/tests.test.ts, tests/browser/phase05.py | Verified 2026-12-13 | None for documented scope | RepoGraph_Phase_5_Verified.zip |
| 043 | [SVG export](#feature-043) | 6 | COMPLETE | src/core/export/svg.ts, src/core/export/vector/geometry.ts | src/test/export/svg.test.ts, tests/browser/phase06.py, tests/browser/export_consumers.py, tests/browser/export_benchmark.py | Verified 2026-12-13 | None for documented scope | RepoGraph_Phase_6_Verified.zip |
| 044 | [Mermaid export](#feature-044) | 6 | COMPLETE | src/core/export/mermaid.ts, src/features/export/MermaidPanel.tsx | src/test/export/mermaid.test.ts, tests/browser/phase06.py, tests/browser/export_consumers.py, tests/browser/export_benchmark.py | Verified 2026-12-13 | None for documented scope | RepoGraph_Phase_6_Verified.zip |
| 045 | [JSON/CSV graph export](#feature-045) | 6 | COMPLETE | src/core/export/csv.ts, src/core/export/snapshot.ts | src/test/export/interchange.test.ts, src/test/export/protocol.test.ts, tests/browser/phase06.py, tests/browser/export_consumers.py, tests/browser/export_benchmark.py, tests/graph_schema.mjs | Verified 2026-12-13 | None for documented scope | RepoGraph_Phase_6_Verified.zip |
| 046 | [PDF/report export](#feature-046) | 6 | COMPLETE | src/core/export/report/printModel.ts, src/core/export/report/paginate.ts | src/test/export/report.test.tsx, tests/browser/phase06.py, tests/browser/export_consumers.py, tests/browser/export_benchmark.py | Verified 2026-12-13 | None for documented scope | RepoGraph_Phase_6_Verified.zip |
| 047 | [Presentation styling](#feature-047) | 6 | COMPLETE | src/core/export/presentation.ts, src/features/export/PresentationControls.tsx | src/test/export/presentation.test.ts, tests/browser/phase06.py, tests/browser/export_consumers.py, tests/browser/export_benchmark.py | Verified 2026-12-13 | None for documented scope | RepoGraph_Phase_6_Verified.zip |
| 048 | [Architecture documentation generator](#feature-048) | 6 | COMPLETE | src/core/export/markdown.ts, src/core/export/report/overview.ts | src/test/export/markdown.test.ts, tests/browser/phase06.py, tests/browser/export_consumers.py, tests/browser/export_benchmark.py | Verified 2026-12-13 | None for documented scope | RepoGraph_Phase_6_Verified.zip |
| 049 | [Shareable `.repograph` snapshots](#feature-049) | 6 | COMPLETE | src/core/export/bundle/create.ts, src/core/export/bundle/manifest.ts | src/test/export/bundle.test.ts, tests/browser/phase06.py, tests/browser/export_consumers.py, tests/browser/export_benchmark.py | Verified 2026-12-13 | None for documented scope | RepoGraph_Phase_6_Verified.zip |
| 050 | [Project dashboard](#feature-050) | 7 | COMPLETE | src/core/persistence/projectSummary.ts, src/features/workspaces/ProjectCard.tsx | src/test/workspaces/dashboard.test.ts and tests/browser/workspace_checks.py | Verified 2026-12-13 | None for Phase 7 | RepoGraph_Phase_7_Verified.zip |
| 051 | [Saved views and annotations](#feature-051) | 7 | COMPLETE | src/core/persistence/views/schema.ts, src/core/persistence/views/actions.ts | src/test/workspaces/views.test.ts and tests/browser/workspace_checks.py | Verified 2026-12-13 | None for Phase 7 | RepoGraph_Phase_7_Verified.zip |
| 052 | [Storage manager and recovery](#feature-052) | 7 | COMPLETE | src/core/persistence/database.ts, src/core/persistence/catalog.ts | src/test/workspaces/storage.test.ts and tests/browser/workspace_checks.py | Verified 2026-12-13 | None for Phase 7 | RepoGraph_Phase_7_Verified.zip |
| 053 | [Incremental analysis](#feature-053) | 7 | COMPLETE | src/core/analysis/incremental/parserSession.ts, src/core/analysis/incremental/update.ts | src/test/workspaces/incremental.test.ts and tests/browser/incremental_checks.py | Verified 2026-12-13 | None for Phase 7 | RepoGraph_Phase_7_Verified.zip |
| 054 | [Offline-first app shell](#feature-054) | 7 | COMPLETE | src/features/offline/registration.ts, src/features/offline/shell.js | tests/browser/offline_checks.py and tests/browser/phase07.py | Verified 2026-12-13 | None for Phase 7 | RepoGraph_Phase_7_Verified.zip |
| 055 | [Privacy and network transparency](#feature-055) | 8 | COMPLETE | src/core/privacy/network.ts, src/features/privacy/NetworkSettings.tsx | src/test/trust/privacy.test.ts and tests/browser/privacy_checks.py | Verified 2026-12-13 | None for Phase 8 | RepoGraph_Phase_8_Verified.zip |
| 056 | [Local secret-pattern scanner](#feature-056) | 8 | COMPLETE | src/core/security/secretScanner.ts, src/core/security/scanInventory.ts | src/test/trust/scanner.test.ts and tests/browser/scanner_checks.py | Verified 2026-12-13 | None for Phase 8 | RepoGraph_Phase_8_Verified.zip |
| 057 | [Dependency and supply-chain hygiene](#feature-057) | 8 | COMPLETE | tests/dependencies.mjs, package-lock.json | tests/dependencies.mjs | Verified 2026-12-13 | None for Phase 8 | RepoGraph_Phase_8_Verified.zip |
| 058 | [Accessibility and keyboard support](#feature-058) | 8 | COMPLETE | src/features/accessibility/WorkspaceDrawer.tsx, src/features/accessibility/GraphStatus.tsx | src/test/trust/keyboard.test.ts and tests/browser/accessibility_checks.py | Verified 2026-12-13 | None for Phase 8 | RepoGraph_Phase_8_Verified.zip |
| 059 | [Performance diagnostics and benchmarks](#feature-059) | 8 | COMPLETE | src/core/performance/session.ts, src/features/performance/TimingPanel.tsx | src/test/trust/performance.test.ts and tests/browser/phase08_benchmark.py | Verified 2026-12-13 | None for Phase 8 | RepoGraph_Phase_8_Verified.zip |
| 060 | [Sanitized diagnostics export](#feature-060) | 8 | COMPLETE | src/core/diagnostics/report.ts, src/features/diagnostics/ReportReview.tsx | src/test/trust/diagnostics.test.ts and tests/browser/diagnostics_checks.py | Verified 2026-12-13 | None for Phase 8 | RepoGraph_Phase_8_Verified.zip |
| 061 | [Unified command and shortcut manager](#feature-061) | 9 | COMPLETE | src/features/commands/registry.ts, src/features/commands/useShortcuts.ts | src/test/workflows/commands.test.ts and tests/browser/welcome_checks.py | Verified 2026-12-14 | None for Phase 9 | RepoGraph_Phase_9_Verified.zip |
| 062 | [Onboarding and isolated demo](#feature-062) | 9 | COMPLETE | src/features/onboarding/FirstUse.tsx, src/features/project-import/LandingScreen.tsx | src/test/workflows/commands.test.ts and tests/browser/welcome_checks.py | Verified 2026-12-14 | None for Phase 9 | RepoGraph_Phase_9_Verified.zip |
| 063 | [Personalization settings](#feature-063) | 9 | COMPLETE | src/features/settings/Personalization.tsx, src/features/settings/display.ts | src/test/workflows/commands.test.ts and tests/browser/welcome_checks.py | Verified 2026-12-14 | None for Phase 9 | RepoGraph_Phase_9_Verified.zip |
| 064 | [Safe plugin/extension API](#feature-064) | 9 | COMPLETE | src/core/extensions/contracts.ts, src/core/extensions/registry.ts | src/test/workflows/extensions.test.ts and tests/browser/welcome_checks.py | Verified 2026-12-14 | None for Phase 9 | RepoGraph_Phase_9_Verified.zip |
| 065 | [Contribution and governance docs](#feature-065) | 9 | COMPLETE | CONTRIBUTING.md, GOVERNANCE.md | tests/verify_release.py and tests/pages.mjs | Verified 2026-12-14 | None for Phase 9 | RepoGraph_Phase_9_Verified.zip |
| 066 | [CI and release quality gates](#feature-066) | 9 | COMPLETE | .github/workflows/deploy.yml, package.json | tests/browser/ci.py and tests/browser/phase09.py | Verified 2026-12-14 | None for Phase 9 | RepoGraph_Phase_9_Verified.zip |
| 067 | [User-defined analysis profiles](#feature-067) | 9 | COMPLETE | src/core/profiles/schema.ts, src/core/profiles/evaluate.ts | src/test/workflows/profiles.test.ts and tests/browser/profile_checks.py | Verified 2026-12-14 | None for Phase 9 | RepoGraph_Phase_9_Verified.zip |
| 068 | [Architecture decision records](#feature-068) | 9 | COMPLETE | src/core/decisions/records.ts, src/core/decisions/markdown.ts | src/test/workflows/decisions.test.ts and tests/browser/decision_checks.py | Verified 2026-12-14 | None for Phase 9 | RepoGraph_Phase_9_Verified.zip |
| 069 | [Design-system relationship map](#feature-069) | 9 | COMPLETE | src/core/design/reuseMap.ts, src/core/design/propEvidence.ts | src/test/workflows/design.test.ts and tests/browser/design_checks.py | Verified 2026-12-14 | None for Phase 9 | RepoGraph_Phase_9_Verified.zip |
| 070 | [Integrated acceptance and release hardening](#feature-070) | 10 | COMPLETE | src/core/contracts/relationshipIntegrity.ts, src/core/persistence/workspaceCommit.ts | src/test/release/integrity.test.ts and tests/browser/phase10.py | Verified 2026-12-14 | None for Phase 10 | RepoGraph_Phase_10_Verified.zip |

[High-resolution PNG](#png-export) was accepted separately in Phase 6.1.

## Feature 001

**Baseline audit and feature inventory** · Phase 1 · COMPLETE

- [x] Original inputs and baseline commands recorded
- [x] 70 unique IDs with matching documents
- [x] Observed facts separated from later acceptance work

Implementation and regression evidence

[docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md) · [docs/FEATURES.md](../docs/FEATURES.md) · [tests/verify_release.py](../tests/verify_release.py)

[Return to index](#feature-reference)

## Feature 002

**Feature-based architecture** · Phase 1 · COMPLETE

- [x] Feature-specific components and pure domain stages
- [x] Preserved public entry points and dependency direction
- [x] Strict build, browser workflows and original tests pass

Implementation and regression evidence

[src/app/App.tsx](../src/app/App.tsx) · [src/app/WorkspaceToolbar.tsx](../src/app/WorkspaceToolbar.tsx) · [src/app/WorkspaceStatusBar.tsx](../src/app/WorkspaceStatusBar.tsx) · [src/features/project-import/useProjectImport.ts](../src/features/project-import/useProjectImport.ts) · [src/features/graph-explorer/LeftSidebar.tsx](../src/features/graph-explorer/LeftSidebar.tsx) · [src/features/inspector/RightInspector.tsx](../src/features/inspector/RightInspector.tsx) · [src/features/modals/WorkspaceModals.tsx](../src/features/modals/WorkspaceModals.tsx) · [src/shared/hooks/useDialogFocus.ts](../src/shared/hooks/useDialogFocus.ts) · [tests/architecture.mjs](../tests/architecture.mjs) · [tests/browser/phase01.py](../tests/browser/phase01.py)

[Return to index](#feature-reference)

## Feature 003

**Canonical graph contracts and schema** · Phase 1 · COMPLETE

- [x] Canonical data types and stable file and edge identities
- [x] Legacy v1 and round-trip fixtures pass
- [x] Malformed nested records rejected with recovery

Implementation and regression evidence

[src/core/contracts/types.ts](../src/core/contracts/types.ts) · [src/core/contracts/files.ts](../src/core/contracts/files.ts) · [src/core/contracts/relationships.ts](../src/core/contracts/relationships.ts) · [src/core/contracts/project.ts](../src/core/contracts/project.ts) · [src/core/contracts/guards.ts](../src/core/contracts/guards.ts) · [src/core/contracts/validateGraph.ts](../src/core/contracts/validateGraph.ts) · [src/core/graph/groupFiles.ts](../src/core/graph/groupFiles.ts) · [src/core/export/snapshot.ts](../src/core/export/snapshot.ts) · [src/core/persistence/indexedDbStore.ts](../src/core/persistence/indexedDbStore.ts) · [src/test/snapshotContracts.test.ts](../src/test/snapshotContracts.test.ts) · [src/test/fixtures/legacy-v1.json](../src/test/fixtures/legacy-v1.json)

[Return to index](#feature-reference)

## Feature 004

**Diagnostics and error recovery** · Phase 1 · COMPLETE

- [x] Versioned worker replies and recoverable stage errors
- [x] Cancellation, partial analysis and retry
- [x] Storage failure never reported as a successful save in tested paths

Implementation and regression evidence

[src/core/diagnostics/operationError.ts](../src/core/diagnostics/operationError.ts) · [src/workers/analysisProtocol.ts](../src/workers/analysisProtocol.ts) · [src/workers/analysis.worker.ts](../src/workers/analysis.worker.ts) · [src/workers/analyzeInBrowser.ts](../src/workers/analyzeInBrowser.ts) · [src/core/persistence/indexedDbStore.ts](../src/core/persistence/indexedDbStore.ts) · [src/features/project-import/useProjectImport.ts](../src/features/project-import/useProjectImport.ts) · [src/features/health/AnalysisDiagnostics.tsx](../src/features/health/AnalysisDiagnostics.tsx) · [src/features/export/ExportModal.tsx](../src/features/export/ExportModal.tsx) · [src/test/recovery.test.ts](../src/test/recovery.test.ts) · [src/test/analysisFoundation.test.ts](../src/test/analysisFoundation.test.ts) · [tests/browser/phase01.py](../tests/browser/phase01.py)

[Return to index](#feature-reference)

## Feature 005

**ZIP safety and resource limits** · Phase 1 · COMPLETE

- [x] Preflight names, sizes, offsets and modes
- [x] Bound actual output and check read-member CRC
- [x] Safe failures, exclusions and cancellation tested

Implementation and regression evidence

[src/core/archive/pathUtils.ts](../src/core/archive/pathUtils.ts) · [src/core/archive/zipDirectory.ts](../src/core/archive/zipDirectory.ts) · [src/core/archive/readZipMember.ts](../src/core/archive/readZipMember.ts) · [src/core/archive/zipReader.ts](../src/core/archive/zipReader.ts) · [src/core/archive/githubFetcher.ts](../src/core/archive/githubFetcher.ts) · [src/features/settings/SettingsPrivacyModal.tsx](../src/features/settings/SettingsPrivacyModal.tsx) · [src/test/archiveLimits.test.ts](../src/test/archiveLimits.test.ts) · [src/test/recovery.test.ts](../src/test/recovery.test.ts)

[Return to index](#feature-reference)

## Feature 006

**Evidence and confidence** · Phase 1 · COMPLETE

- [x] All four evidence states available
- [x] Locations, methods and explanations inspectable
- [x] State filtering, folded views and report tests pass

Implementation and regression evidence

[src/core/analysis/evidence.ts](../src/core/analysis/evidence.ts) · [src/core/analysis/linkRelationships.ts](../src/core/analysis/linkRelationships.ts) · [src/core/graph/filterProjectGraphView.ts](../src/core/graph/filterProjectGraphView.ts) · [src/features/inspector/EdgeInspector.tsx](../src/features/inspector/EdgeInspector.tsx) · [src/features/inspector/RightInspector.tsx](../src/features/inspector/RightInspector.tsx) · [src/features/health/HealthPanel.tsx](../src/features/health/HealthPanel.tsx) · [src/features/graph-explorer/panels/ExplorerPanel.tsx](../src/features/graph-explorer/panels/ExplorerPanel.tsx) · [src/core/export/markdown.ts](../src/core/export/markdown.ts) · [src/test/analysisFoundation.test.ts](../src/test/analysisFoundation.test.ts) · [tests/browser/phase01.py](../tests/browser/phase01.py)

[Return to index](#feature-reference)

## Feature 007

**Dependency resolution** · Phase 1 · COMPLETE

- [x] Relative, alias, barrel, workspace and package fixtures pass
- [x] Missing, ambiguous, external and unsupported cases remain explicit
- [x] Python relative and absolute regressions pass

Implementation and regression evidence

[src/core/contracts/relationships.ts](../src/core/contracts/relationships.ts) · [src/core/resolution/dependencyResolver.ts](../src/core/resolution/dependencyResolver.ts) · [src/core/resolution/scopedConfigs.ts](../src/core/resolution/scopedConfigs.ts) · [src/core/resolution/tsconfig.ts](../src/core/resolution/tsconfig.ts) · [src/core/resolution/workspacePackages.ts](../src/core/resolution/workspacePackages.ts) · [src/core/analysis/linkRelationships.ts](../src/core/analysis/linkRelationships.ts) · [src/test/analysisFoundation.test.ts](../src/test/analysisFoundation.test.ts) · [src/test/coreEngine.test.ts](../src/test/coreEngine.test.ts)

[Return to index](#feature-reference)

## Feature 008

**Parser adapter foundation** · Phase 1 · COMPLETE

- [x] Typed adapter contract and registry
- [x] Normalized evidence, diagnostics and capability display
- [x] UI-independent regression fixtures for JS, TS and Python

Implementation and regression evidence

[src/core/parsers/adapterContract.ts](../src/core/parsers/adapterContract.ts) · [src/core/parsers/adapterRegistry.ts](../src/core/parsers/adapterRegistry.ts) · [src/core/parsers/babelJsTsAdapter.ts](../src/core/parsers/babelJsTsAdapter.ts) · [src/core/parsers/pythonAdapter.ts](../src/core/parsers/pythonAdapter.ts) · [src/core/analysis/parseInventory.ts](../src/core/analysis/parseInventory.ts) · [src/features/inspector/ParserCoverage.tsx](../src/features/inspector/ParserCoverage.tsx) · [src/test/analysisFoundation.test.ts](../src/test/analysisFoundation.test.ts) · [src/test/coreEngine.test.ts](../src/test/coreEngine.test.ts) · [src/test/recovery.test.ts](../src/test/recovery.test.ts)

[Return to index](#feature-reference)

## Feature 009

**Python support** · Phase 2 · COMPLETE

- [x] Absolute and relative packages, multiline aliases, re-exports and cycles resolve in fixtures.
- [x] Comments and docstrings supply no fake bindings. Computed imports and missing modules stay explicit.
- [x] Grammar errors remain local and shadowing does not create a direct callback target.

Implementation and regression evidence

[src/core/parsers/pythonAdapter.ts](../src/core/parsers/pythonAdapter.ts) · [src/core/parsers/python/imports.ts](../src/core/parsers/python/imports.ts) · [src/core/parsers/tree/source.ts](../src/core/parsers/tree/source.ts) · [src/core/resolution/python.ts](../src/core/resolution/python.ts) · [src/core/resolution/dependencyResolver.ts](../src/core/resolution/dependencyResolver.ts) · [src/core/analysis/linkRelationships.ts](../src/core/analysis/linkRelationships.ts) · [src/core/graph/metricsEngine.ts](../src/core/graph/metricsEngine.ts) · [src/features/graph-explorer/GraphTable.tsx](../src/features/graph-explorer/GraphTable.tsx) · [src/test/languages/python.test.ts](../src/test/languages/python.test.ts) · [tests/browser/phase02.py](../tests/browser/phase02.py)

[Return to index](#feature-reference)

## Feature 010

**Additional language adapters** · Phase 2 · COMPLETE

- [x] Java and Go have separate declarations, fixtures, resolvers and error behavior.
- [x] Positive fixtures include an atypical Java directory and Go package name. Missing, wildcard, dot, duplicate and malformed cases are distinguished.
- [x] Both increments have a documented parser, license, bundle cost and supported subset.

Implementation and regression evidence

[src/core/parsers/javaAdapter.ts](../src/core/parsers/javaAdapter.ts) · [src/core/parsers/goAdapter.ts](../src/core/parsers/goAdapter.ts) · [src/core/resolution/java.ts](../src/core/resolution/java.ts) · [src/core/resolution/go.ts](../src/core/resolution/go.ts) · [src/core/parsers/adapterRegistry.ts](../src/core/parsers/adapterRegistry.ts) · [src/core/archive/pathUtils.ts](../src/core/archive/pathUtils.ts) · [src/core/contracts/classification.ts](../src/core/contracts/classification.ts) · [src/core/analysis/linkRelationships.ts](../src/core/analysis/linkRelationships.ts) · [src/test/languages/java.test.ts](../src/test/languages/java.test.ts) · [src/test/languages/go.test.ts](../src/test/languages/go.test.ts) · [tests/browser/phase02.py](../tests/browser/phase02.py)

[Return to index](#feature-reference)

## Feature 011

**Framework-aware analysis** · Phase 2 · COMPLETE

- [x] React hooks, context provider, JSX role and literal route detection have source evidence.
- [x] Every listed additional API family has positive fixtures and decoys are rejected.
- [x] Findings persist in source-free JSON and out-of-range evidence is rejected.

Implementation and regression evidence

[src/core/frameworks/detect.ts](../src/core/frameworks/detect.ts) · [src/features/frameworks/FrameworkFindings.tsx](../src/features/frameworks/FrameworkFindings.tsx) · [src/core/frameworks/context.ts](../src/core/frameworks/context.ts) · [src/core/frameworks/react.ts](../src/core/frameworks/react.ts) · [src/core/frameworks/importedApis.ts](../src/core/frameworks/importedApis.ts) · [src/core/contracts/frameworks.ts](../src/core/contracts/frameworks.ts) · [src/core/parsers/javascript/visit.ts](../src/core/parsers/javascript/visit.ts) · [src/features/inspector/RightInspector.tsx](../src/features/inspector/RightInspector.tsx) · [src/core/export/markdown.ts](../src/core/export/markdown.ts) · [src/test/languages/frameworks.test.ts](../src/test/languages/frameworks.test.ts) · [tests/browser/phase02.py](../tests/browser/phase02.py)

[Return to index](#feature-reference)

## Feature 012

**Symbol index** · Phase 2 · COMPLETE

- [x] Repeated scans preserve IDs, scope and spans. Cross-file aliases work in all four adapter families.
- [x] Type, component, method and export examples are covered. Shadowing and malformed spans or targets are tested.
- [x] Legacy workspace and JSON validation, lookup and keyboard navigation pass.

Implementation and regression evidence

[src/core/symbols/catalog.ts](../src/core/symbols/catalog.ts) · [src/features/symbols/SymbolPanel.tsx](../src/features/symbols/SymbolPanel.tsx) · [src/core/symbols/bindings.ts](../src/core/symbols/bindings.ts) · [src/core/symbols/references.ts](../src/core/symbols/references.ts) · [src/core/parsers/javascript/declarations.ts](../src/core/parsers/javascript/declarations.ts) · [src/core/parsers/javascript/imports.ts](../src/core/parsers/javascript/imports.ts) · [src/core/contracts/symbols.ts](../src/core/contracts/symbols.ts) · [src/core/contracts/validateGraph.ts](../src/core/contracts/validateGraph.ts) · [src/core/contracts/validateIntelligence.ts](../src/core/contracts/validateIntelligence.ts) · [src/features/symbols/LocationActions.tsx](../src/features/symbols/LocationActions.tsx) · [src/features/symbols/SymbolRow.tsx](../src/features/symbols/SymbolRow.tsx) · [src/features/graph-explorer/panels/CodePanel.tsx](../src/features/graph-explorer/panels/CodePanel.tsx) · [src/shared/hooks/useWideWorkspace.ts](../src/shared/hooks/useWideWorkspace.ts) · [src/test/languages/symbols.test.ts](../src/test/languages/symbols.test.ts) · [tests/browser/phase02.py](../tests/browser/phase02.py)

[Return to index](#feature-reference)

## Feature 013

**Call graph and static data flow** · Phase 2 · COMPLETE

- [x] Confirmed, inferred, unresolved and unsupported sites are distinguished. Ambiguity has no invented target.
- [x] Direct positional, assignment and return cases pass. Spread, type-only and namespace calls do not create incorrect direct mappings in fixtures.
- [x] Recursion, inferred opt-in, disabled indexing, cancellation and source navigation pass.

Implementation and regression evidence

[src/core/calls/paths.ts](../src/core/calls/paths.ts) · [src/core/calls/dataFlow.ts](../src/core/calls/dataFlow.ts) · [src/core/parsers/javascript/observations.ts](../src/core/parsers/javascript/observations.ts) · [src/core/contracts/intelligence.ts](../src/core/contracts/intelligence.ts) · [src/core/contracts/validateIntelligence.ts](../src/core/contracts/validateIntelligence.ts) · [src/core/analysis/analyzeProject.ts](../src/core/analysis/analyzeProject.ts) · [src/core/export/intelligenceReport.ts](../src/core/export/intelligenceReport.ts) · [src/features/calls/CallsPanel.tsx](../src/features/calls/CallsPanel.tsx) · [src/features/calls/CallRow.tsx](../src/features/calls/CallRow.tsx) · [src/features/calls/CallTrace.tsx](../src/features/calls/CallTrace.tsx) · [src/test/languages/calls.test.ts](../src/test/languages/calls.test.ts) · [tests/browser/phase02.py](../tests/browser/phase02.py)

[Return to index](#feature-reference)

## Feature 014

**Circular dependency detector** · Phase 3 · COMPLETE

- [x] The 20,000-node chain had no group and the ring closed exactly. Reversed input, self-import and overlapping loops retained their evidence.
- [x] Project-level results are traceable through the architecture views and the original analysis records.
- [x] Browser workflow, compatibility and full regression checks passed.

Implementation and regression evidence

[src/core/graph/cycleDetector.ts](../src/core/graph/cycleDetector.ts) · [src/core/graph/cycleWitness.ts](../src/core/graph/cycleWitness.ts) · [src/features/architecture/Cycles.tsx](../src/features/architecture/Cycles.tsx) · [src/core/export/markdown.ts](../src/core/export/markdown.ts) · [src/test/architecture/cycles.test.ts](../src/test/architecture/cycles.test.ts) · [src/test/architecture/report.test.ts](../src/test/architecture/report.test.ts) · [tests/browser/phase03.py](../tests/browser/phase03.py)

[Return to index](#feature-reference)

## Feature 015

**Dead-code and orphan candidates** · Phase 3 · COMPLETE

- [x] Tests distinguished used and unseen exports, disabled indexing, protected entries, routes and tests. The automatic-main example demonstrates a missed candidate.
- [x] Project-level results are traceable through the architecture views and the original analysis records.
- [x] Browser workflow, compatibility and full regression checks passed.

Implementation and regression evidence

[src/core/architecture/candidates.ts](../src/core/architecture/candidates.ts) · [src/core/architecture/entries.ts](../src/core/architecture/entries.ts) · [src/core/graph/metricsEngine.ts](../src/core/graph/metricsEngine.ts) · [src/features/architecture/Findings.tsx](../src/features/architecture/Findings.tsx) · [src/features/architecture/EntryPicker.tsx](../src/features/architecture/EntryPicker.tsx) · [src/test/architecture/metrics.test.ts](../src/test/architecture/metrics.test.ts) · [src/test/architecture/rules.test.ts](../src/test/architecture/rules.test.ts) · [tests/browser/phase03.py](../tests/browser/phase03.py)

[Return to index](#feature-reference)

## Feature 016

**Dependency depth** · Phase 3 · COMPLETE

- [x] Hand fixtures proved zero-depth roots, two possible starts, a reachable cycle, a missing import, a disconnected self-loop and a changed distance after replacing roots.
- [x] Project-level results are traceable through the architecture views and the original analysis records.
- [x] Browser workflow, compatibility and full regression checks passed.

Implementation and regression evidence

[src/core/architecture/depth.ts](../src/core/architecture/depth.ts) · [src/core/architecture/entries.ts](../src/core/architecture/entries.ts) · [src/core/graph/metricsEngine.ts](../src/core/graph/metricsEngine.ts) · [src/features/architecture/MetricDetail.tsx](../src/features/architecture/MetricDetail.tsx) · [src/test/architecture/metrics.test.ts](../src/test/architecture/metrics.test.ts) · [src/test/architecture/rules.test.ts](../src/test/architecture/rules.test.ts) · [tests/browser/phase03.py](../tests/browser/phase03.py)

[Return to index](#feature-reference)

## Feature 017

**Coupling and cohesion metrics** · Phase 3 · COMPLETE

- [x] The fixture measured 3 incoming, 2 outgoing, 0.40 instability and 4/6 cohesion. Duplicate pairs, self-loops, a crossing-only folder and an isolated folder were exercised.
- [x] Project-level results are traceable through the architecture views and the original analysis records.
- [x] Browser workflow, compatibility and full regression checks passed.

Implementation and regression evidence

[src/core/architecture/coupling.ts](../src/core/architecture/coupling.ts) · [src/core/graph/metricsEngine.ts](../src/core/graph/metricsEngine.ts) · [src/features/architecture/MetricDetail.tsx](../src/features/architecture/MetricDetail.tsx) · [src/features/architecture/EdgeLink.tsx](../src/features/architecture/EdgeLink.tsx) · [src/test/architecture/metrics.test.ts](../src/test/architecture/metrics.test.ts) · [src/test/architecture/report.test.ts](../src/test/architecture/report.test.ts) · [tests/browser/phase03.py](../tests/browser/phase03.py)

[Return to index](#feature-reference)

## Feature 018

**Centrality and critical modules** · Phase 3 · COMPLETE

- [x] Tests proved 5/8 in a five-file inventory, zero for a singleton or isolated self-loop and 1 for a two-way pair. The ranked projection did not mutate the graph.
- [x] Project-level results are traceable through the architecture views and the original analysis records.
- [x] Browser workflow, compatibility and full regression checks passed.

Implementation and regression evidence

[src/core/architecture/centrality.ts](../src/core/architecture/centrality.ts) · [src/core/architecture/dashboard.ts](../src/core/architecture/dashboard.ts) · [src/features/architecture/Overview.tsx](../src/features/architecture/Overview.tsx) · [src/features/architecture/MetricDetail.tsx](../src/features/architecture/MetricDetail.tsx) · [src/features/health/HealthPanel.tsx](../src/features/health/HealthPanel.tsx) · [src/test/architecture/metrics.test.ts](../src/test/architecture/metrics.test.ts) · [src/test/architecture/dashboard.test.ts](../src/test/architecture/dashboard.test.ts) · [tests/browser/phase03.py](../tests/browser/phase03.py)

[Return to index](#feature-reference)

## Feature 019

**Architecture layer validation** · Phase 3 · COMPLETE

- [x] Allowed and reversed directions, unmatched selectors, exclusions, duplicate names, unknown targets and JSON plus workspace round trips passed.
- [x] Project-level results are traceable through the architecture views and the original analysis records.
- [x] Browser workflow, compatibility and full regression checks passed.

Implementation and regression evidence

[src/core/rules/layers.ts](../src/core/rules/layers.ts) · [src/core/rules/evaluate.ts](../src/core/rules/evaluate.ts) · [src/core/rules/schema.ts](../src/core/rules/schema.ts) · [src/core/contracts/rules.ts](../src/core/contracts/rules.ts) · [src/features/architecture/Findings.tsx](../src/features/architecture/Findings.tsx) · [src/test/architecture/rules.test.ts](../src/test/architecture/rules.test.ts) · [src/test/architecture/report.test.ts](../src/test/architecture/report.test.ts) · [tests/browser/phase03.py](../tests/browser/phase03.py)

[Return to index](#feature-reference)

## Feature 020

**Module boundary violations** · Phase 3 · COMPLETE

- [x] The fixtures tested allowed, denied, excluded and excepted pairs, reverse edges, ambiguous paths, sibling prefixes, unmapped coverage and missing evidence.
- [x] Project-level results are traceable through the architecture views and the original analysis records.
- [x] Browser workflow, compatibility and full regression checks passed.

Implementation and regression evidence

[src/core/rules/boundaries.ts](../src/core/rules/boundaries.ts) · [src/core/rules/selectors.ts](../src/core/rules/selectors.ts) · [src/core/rules/evaluate.ts](../src/core/rules/evaluate.ts) · [src/features/architecture/EdgeLink.tsx](../src/features/architecture/EdgeLink.tsx) · [src/test/architecture/rules.test.ts](../src/test/architecture/rules.test.ts) · [src/test/architecture/dashboard.test.ts](../src/test/architecture/dashboard.test.ts) · [tests/browser/phase03.py](../tests/browser/phase03.py)

[Return to index](#feature-reference)

## Feature 021

**Complexity indicators** · Phase 3 · COMPLETE

- [x] The fixtures counted five decisions with depth three, reset within nested functions, ignored comment and string decoys and distinguished a clean zero from failed syntax. Python spans remained measurable.
- [x] Project-level results are traceable through the architecture views and the original analysis records.
- [x] Browser workflow, compatibility and full regression checks passed.

Implementation and regression evidence

[src/core/architecture/complexity.ts](../src/core/architecture/complexity.ts) · [src/core/contracts/files.ts](../src/core/contracts/files.ts) · [src/core/parsers/babelJsTsAdapter.ts](../src/core/parsers/babelJsTsAdapter.ts) · [src/core/parsers/adapterContract.ts](../src/core/parsers/adapterContract.ts) · [src/core/analysis/parseInventory.ts](../src/core/analysis/parseInventory.ts) · [src/features/architecture/MetricDetail.tsx](../src/features/architecture/MetricDetail.tsx) · [src/test/architecture/complexity.test.ts](../src/test/architecture/complexity.test.ts) · [src/test/architecture/dashboard.test.ts](../src/test/architecture/dashboard.test.ts) · [tests/browser/phase03.py](../tests/browser/phase03.py)

[Return to index](#feature-reference)

## Feature 022

**Architecture health dashboard** · Phase 3 · COMPLETE

- [x] Dashboard fixtures verified statement categorization, missing measurements, aggregate provenance, empty input and immutable ordering. Browser keyboard and axe checks passed.
- [x] Project-level results are traceable through the architecture views and the original analysis records.
- [x] Browser workflow, compatibility and full regression checks passed.

Implementation and regression evidence

[src/core/architecture/dashboard.ts](../src/core/architecture/dashboard.ts) · [src/features/architecture/ArchitectureDialog.tsx](../src/features/architecture/ArchitectureDialog.tsx) · [src/features/architecture/Overview.tsx](../src/features/architecture/Overview.tsx) · [src/features/architecture/Metrics.tsx](../src/features/architecture/Metrics.tsx) · [src/features/architecture/architecture.css](../src/features/architecture/architecture.css) · [src/app/WorkspaceToolbar.tsx](../src/app/WorkspaceToolbar.tsx) · [src/app/App.tsx](../src/app/App.tsx) · [src/test/architecture/dashboard.test.ts](../src/test/architecture/dashboard.test.ts) · [src/test/architecture/rules.test.ts](../src/test/architecture/rules.test.ts) · [tests/browser/phase03.py](../tests/browser/phase03.py)

[Return to index](#feature-reference)

## Feature 023

**Dependency risk map** · Phase 3 · COMPLETE

- [x] Fixtures exercised exact complexity cutoffs, low degree, a five-signal intersection, absent signals, order reversal and immutability. Each mark has a text explanation and links to supporting detail.
- [x] Project-level results are traceable through the architecture views and the original analysis records.
- [x] Browser workflow, compatibility and full regression checks passed.

Implementation and regression evidence

[src/core/architecture/risk.ts](../src/core/architecture/risk.ts) · [src/features/architecture/RiskMap.tsx](../src/features/architecture/RiskMap.tsx) · [src/features/architecture/MetricDetail.tsx](../src/features/architecture/MetricDetail.tsx) · [src/core/export/architectureReport.ts](../src/core/export/architectureReport.ts) · [src/test/architecture/dashboard.test.ts](../src/test/architecture/dashboard.test.ts) · [src/test/architecture/report.test.ts](../src/test/architecture/report.test.ts) · [tests/browser/phase03.py](../tests/browser/phase03.py)

[Return to index](#feature-reference)

## Feature 024

**Architecture rule editor** · Phase 3 · COMPLETE

- [x] Tests covered the three presets, strict schema, malformed and oversized input, draft isolation, valid and invalid persisted policies, legacy migration, duplicate keys and project-specific exceptions.
- [x] Project-level results are traceable through the architecture views and the original analysis records.
- [x] Browser workflow, compatibility and full regression checks passed.

Implementation and regression evidence

[src/features/architecture/RuleEditor.tsx](../src/features/architecture/RuleEditor.tsx) · [src/features/architecture/EntryPicker.tsx](../src/features/architecture/EntryPicker.tsx) · [src/core/rules/presets.ts](../src/core/rules/presets.ts) · [src/core/rules/apply.ts](../src/core/rules/apply.ts) · [src/core/rules/schema.ts](../src/core/rules/schema.ts) · [src/core/contracts/jsonKeys.ts](../src/core/contracts/jsonKeys.ts) · [src/core/contracts/validateGraph.ts](../src/core/contracts/validateGraph.ts) · [src/test/architecture/rules.test.ts](../src/test/architecture/rules.test.ts) · [src/test/architecture/report.test.ts](../src/test/architecture/report.test.ts) · [tests/browser/phase03.py](../tests/browser/phase03.py)

[Return to index](#feature-reference)

## Feature 025

**Advanced layouts** · Phase 4 · COMPLETE

- [x] Deterministic layout fixtures and usability checks for different graph shapes.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/graph/layoutEngine.ts](../src/core/graph/layoutEngine.ts) · [src/core/graph/layouts/circular.ts](../src/core/graph/layouts/circular.ts) · [src/core/graph/layouts/directory.ts](../src/core/graph/layouts/directory.ts) · [src/core/graph/layouts/geometry.ts](../src/core/graph/layouts/geometry.ts) · [src/core/graph/layouts/layered.ts](../src/core/graph/layouts/layered.ts) · [src/core/graph/layouts/radial.ts](../src/core/graph/layouts/radial.ts) · [src/core/graph/layouts/topology.ts](../src/core/graph/layouts/topology.ts) · [src/core/graph/layouts/tree.ts](../src/core/graph/layouts/tree.ts) · [src/core/contracts/classification.ts](../src/core/contracts/classification.ts) · [src/app/WorkspaceToolbar.tsx](../src/app/WorkspaceToolbar.tsx) · [src/features/graph-explorer/GraphCanvas.tsx](../src/features/graph-explorer/GraphCanvas.tsx) · [src/features/graph-explorer/ReturnEdge.tsx](../src/features/graph-explorer/ReturnEdge.tsx) · [src/test/exploration/layouts.test.ts](../src/test/exploration/layouts.test.ts) · [tests/browser/phase04.py](../tests/browser/phase04.py)

[Return to index](#feature-reference)

## Feature 026

**Focus/neighborhood mode** · Phase 4 · COMPLETE

- [x] Direction/depth/reset tests and canonical-data immutability tests.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/graph/pathFinder.ts](../src/core/graph/pathFinder.ts) · [src/core/graph/filterProjectGraphView.ts](../src/core/graph/filterProjectGraphView.ts) · [src/core/contracts/project.ts](../src/core/contracts/project.ts) · [src/features/graph-explorer/defaultFilters.ts](../src/features/graph-explorer/defaultFilters.ts) · [src/features/inspector/FileActions.tsx](../src/features/inspector/FileActions.tsx) · [src/app/WorkspaceStatusBar.tsx](../src/app/WorkspaceStatusBar.tsx) · [src/features/navigation/ExplorationBar.tsx](../src/features/navigation/ExplorationBar.tsx) · [src/test/exploration/focus.test.ts](../src/test/exploration/focus.test.ts) · [tests/browser/phase04.py](../tests/browser/phase04.py)

[Return to index](#feature-reference)

## Feature 027

**Collapsible groups/clusters** · Phase 4 · COMPLETE

- [x] Aggregation and round-trip view-state tests for nested groups, self-loops, and cross-group edges.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/graph/grouping.ts](../src/core/graph/grouping.ts) · [src/core/graph/filterProjectGraphView.ts](../src/core/graph/filterProjectGraphView.ts) · [src/features/graph-explorer/GroupsPanel.tsx](../src/features/graph-explorer/GroupsPanel.tsx) · [src/features/graph-explorer/LeftSidebar.tsx](../src/features/graph-explorer/LeftSidebar.tsx) · [src/features/graph-explorer/GraphTable.tsx](../src/features/graph-explorer/GraphTable.tsx) · [src/features/navigation/useExplorer.ts](../src/features/navigation/useExplorer.ts) · [src/app/App.tsx](../src/app/App.tsx) · [src/test/exploration/groups.test.ts](../src/test/exploration/groups.test.ts) · [tests/browser/phase04.py](../tests/browser/phase04.py)

[Return to index](#feature-reference)

## Feature 028

**Dependency path finder** · Phase 4 · COMPLETE

- [x] Directed, undirected where offered, cyclic, disconnected, and filtered fixtures.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/graph/pathFinder.ts](../src/core/graph/pathFinder.ts) · [src/features/path-finder/PathFinderPanel.tsx](../src/features/path-finder/PathFinderPanel.tsx) · [src/features/graph-explorer/LeftSidebar.tsx](../src/features/graph-explorer/LeftSidebar.tsx) · [src/features/graph-explorer/buildEdges.ts](../src/features/graph-explorer/buildEdges.ts) · [src/app/App.tsx](../src/app/App.tsx) · [src/test/exploration/paths.test.ts](../src/test/exploration/paths.test.ts) · [tests/browser/phase04.py](../tests/browser/phase04.py)

[Return to index](#feature-reference)

## Feature 029

**Advanced search and filters** · Phase 4 · COMPLETE

- [x] Deterministic results, combinations, reset behavior, malformed input, and large-input tests.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/graph/search.ts](../src/core/graph/search.ts) · [src/core/graph/groupFiles.ts](../src/core/graph/groupFiles.ts) · [src/core/graph/filterProjectGraphView.ts](../src/core/graph/filterProjectGraphView.ts) · [src/core/contracts/relationships.ts](../src/core/contracts/relationships.ts) · [src/features/graph-explorer/panels/ExplorerPanel.tsx](../src/features/graph-explorer/panels/ExplorerPanel.tsx) · [src/test/exploration/search.test.ts](../src/test/exploration/search.test.ts) · [tests/browser/phase04.py](../tests/browser/phase04.py)

[Return to index](#feature-reference)

## Feature 030

**Smart navigation and command palette** · Phase 4 · COMPLETE

- [x] Keyboard and focus tests, navigation state tests, and accessible command descriptions.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/features/navigation/CommandPaletteModal.tsx](../src/features/navigation/CommandPaletteModal.tsx) · [src/features/navigation/ExplorationBar.tsx](../src/features/navigation/ExplorationBar.tsx) · [src/features/navigation/ExploreDialog.tsx](../src/features/navigation/ExploreDialog.tsx) · [src/features/navigation/useExplorer.ts](../src/features/navigation/useExplorer.ts) · [src/features/navigation/explorer.css](../src/features/navigation/explorer.css) · [src/features/graph-explorer/useGraphViewport.ts](../src/features/graph-explorer/useGraphViewport.ts) · [src/shared/hooks/useDialogFocus.ts](../src/shared/hooks/useDialogFocus.ts) · [src/app/App.tsx](../src/app/App.tsx) · [src/test/exploration/history.test.ts](../src/test/exploration/history.test.ts) · [tests/browser/phase04.py](../tests/browser/phase04.py)

[Return to index](#feature-reference)

## Feature 031

**Visual customization** · Phase 4 · COMPLETE

- [x] Persistence, contrast, reduced-motion, and visual-state tests.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/features/settings/appearance.ts](../src/features/settings/appearance.ts) · [src/features/settings/AppearancePanel.tsx](../src/features/settings/AppearancePanel.tsx) · [src/features/settings/preferences.ts](../src/features/settings/preferences.ts) · [src/features/graph-explorer/FileGraphNode.tsx](../src/features/graph-explorer/FileGraphNode.tsx) · [src/features/graph-explorer/buildEdges.ts](../src/features/graph-explorer/buildEdges.ts) · [src/features/graph-explorer/ReturnEdge.tsx](../src/features/graph-explorer/ReturnEdge.tsx) · [src/index.css](../src/index.css) · [src/app/App.tsx](../src/app/App.tsx) · [src/app/WorkspaceToolbar.tsx](../src/app/WorkspaceToolbar.tsx) · [src/features/demo/DemoPreview.tsx](../src/features/demo/DemoPreview.tsx) · [src/features/export/ExportModal.tsx](../src/features/export/ExportModal.tsx) · [src/features/project-import/ArchivePicker.tsx](../src/features/project-import/ArchivePicker.tsx) · [src/features/inspector/FileActions.tsx](../src/features/inspector/FileActions.tsx) · [src/test/exploration/render.test.ts](../src/test/exploration/render.test.ts) · [tests/browser/phase04.py](../tests/browser/phase04.py)

[Return to index](#feature-reference)

## Feature 032

**Adaptive rendering and large-graph mode** · Phase 4 · COMPLETE

- [x] Documented benchmarks, threshold tests, and correct graph semantics at every detail level.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/features/graph-explorer/renderPolicy.ts](../src/features/graph-explorer/renderPolicy.ts) · [src/features/graph-explorer/GraphCanvas.tsx](../src/features/graph-explorer/GraphCanvas.tsx) · [src/features/graph-explorer/GraphTable.tsx](../src/features/graph-explorer/GraphTable.tsx) · [src/features/graph-explorer/FileGraphNode.tsx](../src/features/graph-explorer/FileGraphNode.tsx) · [src/features/graph-explorer/panels/ExplorerPanel.tsx](../src/features/graph-explorer/panels/ExplorerPanel.tsx) · [src/features/navigation/useExplorer.ts](../src/features/navigation/useExplorer.ts) · [src/test/exploration/render.test.ts](../src/test/exploration/render.test.ts) · [tests/browser/phase04.py](../tests/browser/phase04.py) · [tests/browser/renderer.py](../tests/browser/renderer.py)

[Return to index](#feature-reference)

## Feature 033

**Navigation history and bookmarks** · Phase 4 · COMPLETE

- [x] Add/remove/rename/reopen/stale-node tests and local persistence.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/features/navigation/history.ts](../src/features/navigation/history.ts) · [src/features/navigation/NavigationPanel.tsx](../src/features/navigation/NavigationPanel.tsx) · [src/features/navigation/useExplorer.ts](../src/features/navigation/useExplorer.ts) · [src/core/contracts/project.ts](../src/core/contracts/project.ts) · [src/core/contracts/validateGraph.ts](../src/core/contracts/validateGraph.ts) · [src/core/persistence/indexedDbStore.ts](../src/core/persistence/indexedDbStore.ts) · [src/app/App.tsx](../src/app/App.tsx) · [src/test/exploration/history.test.ts](../src/test/exploration/history.test.ts) · [src/test/exploration/persistence.test.ts](../src/test/exploration/persistence.test.ts) · [tests/browser/phase04.py](../tests/browser/phase04.py)

[Return to index](#feature-reference)

## Feature 034

**Legend and relationship semantics** · Phase 4 · COMPLETE

- [x] Legend covers every visual encoding and is synchronized with actual graph rendering.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/features/graph-explorer/GraphLegend.tsx](../src/features/graph-explorer/GraphLegend.tsx) · [src/features/graph-explorer/buildEdges.ts](../src/features/graph-explorer/buildEdges.ts) · [src/features/graph-explorer/FileGraphNode.tsx](../src/features/graph-explorer/FileGraphNode.tsx) · [src/features/graph-explorer/GraphTable.tsx](../src/features/graph-explorer/GraphTable.tsx) · [src/features/navigation/ExploreDialog.tsx](../src/features/navigation/ExploreDialog.tsx) · [src/features/navigation/ExplorationBar.tsx](../src/features/navigation/ExplorationBar.tsx) · [src/test/exploration/legend.test.tsx](../src/test/exploration/legend.test.tsx) · [tests/browser/phase04.py](../tests/browser/phase04.py)

[Return to index](#feature-reference)

## Feature 035

**Source viewer** · Phase 5 · COMPLETE

- [x] XSS-oriented fixtures, large/binary-file handling, line navigation, and keyboard access.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/source/document.ts](../src/core/source/document.ts) · [src/features/source-viewer/SourceViewerModal.tsx](../src/features/source-viewer/SourceViewerModal.tsx) · [src/features/source-viewer/SourceLines.tsx](../src/features/source-viewer/SourceLines.tsx) · [src/features/source-viewer/SourceOutline.tsx](../src/features/source-viewer/SourceOutline.tsx) · [src/features/source-viewer/HighlightedLine.tsx](../src/features/source-viewer/HighlightedLine.tsx) · [src/features/source-viewer/source.css](../src/features/source-viewer/source.css) · [src/app/App.tsx](../src/app/App.tsx) · [src/test/source/document.test.tsx](../src/test/source/document.test.tsx) · [tests/browser/phase05.py](../tests/browser/phase05.py)

[Return to index](#feature-reference)

## Feature 036

**Definition and references** · Phase 5 · COMPLETE

- [x] Cross-file definition/reference fixtures and no fabricated locations.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/symbols/navigation.ts](../src/core/symbols/navigation.ts) · [src/features/source-viewer/LineSymbols.tsx](../src/features/source-viewer/LineSymbols.tsx) · [src/features/source-viewer/SourceViewerModal.tsx](../src/features/source-viewer/SourceViewerModal.tsx) · [src/features/symbols/SymbolPanel.tsx](../src/features/symbols/SymbolPanel.tsx) · [src/features/symbols/SymbolRow.tsx](../src/features/symbols/SymbolRow.tsx) · [src/features/symbols/UnlinkedReferences.tsx](../src/features/symbols/UnlinkedReferences.tsx) · [src/app/App.tsx](../src/app/App.tsx) · [src/test/source/navigation.test.ts](../src/test/source/navigation.test.ts) · [tests/browser/phase05.py](../tests/browser/phase05.py)

[Return to index](#feature-reference)

## Feature 037

**Full-project search** · Phase 5 · COMPLETE

- [x] Regex safety and resource-bound tests. Search remains responsive on benchmark repositories.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/search/pattern.ts](../src/core/search/pattern.ts) · [src/core/search/projectSearch.ts](../src/core/search/projectSearch.ts) · [src/features/search/SourceSearchPanel.tsx](../src/features/search/SourceSearchPanel.tsx) · [src/features/search/searchSource.ts](../src/features/search/searchSource.ts) · [src/features/graph-explorer/LeftSidebar.tsx](../src/features/graph-explorer/LeftSidebar.tsx) · [src/core/source/document.ts](../src/core/source/document.ts) · [src/test/source/search.test.ts](../src/test/source/search.test.ts) · [tests/browser/phase05.py](../tests/browser/phase05.py) · [tests/browser/source_benchmark.py](../tests/browser/source_benchmark.py)

[Return to index](#feature-reference)

## Feature 038

**Change impact analysis** · Phase 5 · COMPLETE

- [x] Impact fixtures for direct/transitive dependencies, cycles, unresolved edges, and test candidate relationships.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/impact/changeImpact.ts](../src/core/impact/changeImpact.ts) · [src/features/insights/ImpactPanel.tsx](../src/features/insights/ImpactPanel.tsx) · [src/features/insights/InsightsDialog.tsx](../src/features/insights/InsightsDialog.tsx) · [src/features/insights/common.tsx](../src/features/insights/common.tsx) · [src/features/insights/insights.css](../src/features/insights/insights.css) · [src/features/inspector/FileMetrics.tsx](../src/features/inspector/FileMetrics.tsx) · [src/features/navigation/ExplorationBar.tsx](../src/features/navigation/ExplorationBar.tsx) · [src/app/App.tsx](../src/app/App.tsx) · [src/core/testing/relationships.ts](../src/core/testing/relationships.ts) · [src/test/insights/impact.test.ts](../src/test/insights/impact.test.ts) · [tests/browser/phase05.py](../tests/browser/phase05.py)

[Return to index](#feature-reference)

## Feature 039

**Graph comparison** · Phase 5 · COMPLETE

- [x] Snapshot comparison fixtures, rename ambiguity tests, and clear incompatible-snapshot states.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/comparison/compare.ts](../src/core/comparison/compare.ts) · [src/core/comparison/job.ts](../src/core/comparison/job.ts) · [src/core/comparison/renames.ts](../src/core/comparison/renames.ts) · [src/core/comparison/spanChanges.ts](../src/core/comparison/spanChanges.ts) · [src/core/export/snapshot.ts](../src/core/export/snapshot.ts) · [src/workers/compareInBrowser.ts](../src/workers/compareInBrowser.ts) · [src/workers/comparison.worker.ts](../src/workers/comparison.worker.ts) · [src/features/insights/ComparePanel.tsx](../src/features/insights/ComparePanel.tsx) · [src/features/insights/InsightsDialog.tsx](../src/features/insights/InsightsDialog.tsx) · [src/features/insights/common.tsx](../src/features/insights/common.tsx) · [src/test/insights/compare.test.ts](../src/test/insights/compare.test.ts) · [tests/browser/phase05.py](../tests/browser/phase05.py) · [tests/browser/source_benchmark.py](../tests/browser/source_benchmark.py)

[Return to index](#feature-reference)

## Feature 040

**Routes and entry points** · Phase 5 · COMPLETE

- [x] Framework route fixtures and confidence/evidence display.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/frameworks/detect.ts](../src/core/frameworks/detect.ts) · [src/core/frameworks/react.ts](../src/core/frameworks/react.ts) · [src/core/frameworks/routes.ts](../src/core/frameworks/routes.ts) · [src/core/frameworks/routeIndex.ts](../src/core/frameworks/routeIndex.ts) · [src/features/insights/RoutesPanel.tsx](../src/features/insights/RoutesPanel.tsx) · [src/features/insights/InsightsDialog.tsx](../src/features/insights/InsightsDialog.tsx) · [src/features/insights/common.tsx](../src/features/insights/common.tsx) · [src/test/insights/routes.test.ts](../src/test/insights/routes.test.ts) · [tests/browser/phase05.py](../tests/browser/phase05.py)

[Return to index](#feature-reference)

## Feature 041

**Component relationship explorer** · Phase 5 · COMPLETE

- [x] Component relationship fixtures and evidence-backed navigation.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/components/componentMap.ts](../src/core/components/componentMap.ts) · [src/core/components/inspectSyntax.ts](../src/core/components/inspectSyntax.ts) · [src/core/parsers/babelJsTsAdapter.ts](../src/core/parsers/babelJsTsAdapter.ts) · [src/core/parsers/javascript/program.ts](../src/core/parsers/javascript/program.ts) · [src/core/frameworks/react.ts](../src/core/frameworks/react.ts) · [src/features/insights/ComponentsPanel.tsx](../src/features/insights/ComponentsPanel.tsx) · [src/features/insights/InsightsDialog.tsx](../src/features/insights/InsightsDialog.tsx) · [src/features/insights/common.tsx](../src/features/insights/common.tsx) · [src/test/insights/components.test.ts](../src/test/insights/components.test.ts) · [tests/browser/phase05.py](../tests/browser/phase05.py)

[Return to index](#feature-reference)

## Feature 042

**Test relationship mapping** · Phase 5 · COMPLETE

- [x] Test naming/import convention fixtures, false-positive tests, and no unsupported coverage claims.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/testing/conventions.ts](../src/core/testing/conventions.ts) · [src/core/testing/relationships.ts](../src/core/testing/relationships.ts) · [src/core/archive/pathUtils.ts](../src/core/archive/pathUtils.ts) · [src/core/graph/metricsEngine.ts](../src/core/graph/metricsEngine.ts) · [src/core/impact/changeImpact.ts](../src/core/impact/changeImpact.ts) · [src/features/insights/TestsPanel.tsx](../src/features/insights/TestsPanel.tsx) · [src/features/insights/InsightsDialog.tsx](../src/features/insights/InsightsDialog.tsx) · [src/features/insights/common.tsx](../src/features/insights/common.tsx) · [src/features/inspector/FileMetrics.tsx](../src/features/inspector/FileMetrics.tsx) · [src/test/insights/tests.test.ts](../src/test/insights/tests.test.ts) · [tests/browser/phase05.py](../tests/browser/phase05.py)

[Return to index](#feature-reference)

## Feature 043

**SVG export** · Phase 6 · COMPLETE

- [x] SVG structure, escaping, dimensions, large exports, and browser download tests.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/export/svg.ts](../src/core/export/svg.ts) · [src/core/export/vector/geometry.ts](../src/core/export/vector/geometry.ts) · [src/core/export/vector/primitives.ts](../src/core/export/vector/primitives.ts) · [src/core/export/vector/xml.ts](../src/core/export/vector/xml.ts) · [src/core/export/limits.ts](../src/core/export/limits.ts) · [src/core/export/presentation.ts](../src/core/export/presentation.ts) · [src/features/export/DiagramPreview.tsx](../src/features/export/DiagramPreview.tsx) · [src/features/export/useDiagram.ts](../src/features/export/useDiagram.ts) · [src/features/export/ExportModal.tsx](../src/features/export/ExportModal.tsx) · [src/features/export/useExport.ts](../src/features/export/useExport.ts) · [src/test/export/svg.test.ts](../src/test/export/svg.test.ts) · [tests/browser/phase06.py](../tests/browser/phase06.py) · [tests/browser/export_consumers.py](../tests/browser/export_consumers.py) · [tests/browser/export_benchmark.py](../tests/browser/export_benchmark.py)

[Return to index](#feature-reference)

## Feature 044

**Mermaid export** · Phase 6 · COMPLETE

- [x] Syntax fixtures for special characters, duplicate labels, cycles, and truncation.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/export/mermaid.ts](../src/core/export/mermaid.ts) · [src/features/export/MermaidPanel.tsx](../src/features/export/MermaidPanel.tsx) · [src/features/export/useExport.ts](../src/features/export/useExport.ts) · [src/features/export/ExportModal.tsx](../src/features/export/ExportModal.tsx) · [src/test/export/mermaid.test.ts](../src/test/export/mermaid.test.ts) · [tests/browser/phase06.py](../tests/browser/phase06.py) · [tests/browser/export_consumers.py](../tests/browser/export_consumers.py) · [tests/browser/export_benchmark.py](../tests/browser/export_benchmark.py)

[Return to index](#feature-reference)

## Feature 045

**JSON/CSV graph export** · Phase 6 · COMPLETE

- [x] Round-trip, malformed-input, compatibility, CSV injection, and escaping tests.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/export/csv.ts](../src/core/export/csv.ts) · [src/core/export/snapshot.ts](../src/core/export/snapshot.ts) · [src/core/export/json.ts](../src/core/export/json.ts) · [src/core/export/limits.ts](../src/core/export/limits.ts) · [src/core/export/sourceValidation.ts](../src/core/export/sourceValidation.ts) · [src/core/contracts/validateGraph.ts](../src/core/contracts/validateGraph.ts) · [src/workers/file.worker.ts](../src/workers/file.worker.ts) · [src/workers/fileInBrowser.ts](../src/workers/fileInBrowser.ts) · [src/workers/fileProtocol.ts](../src/workers/fileProtocol.ts) · [src/features/export/Downloads.tsx](../src/features/export/Downloads.tsx) · [src/features/export/useExport.ts](../src/features/export/useExport.ts) · [src/features/export/ExportModal.tsx](../src/features/export/ExportModal.tsx) · [docs/contracts/graph-1.2.0.schema.json](../docs/contracts/graph-1.2.0.schema.json) · [src/test/export/interchange.test.ts](../src/test/export/interchange.test.ts) · [src/test/export/protocol.test.ts](../src/test/export/protocol.test.ts) · [tests/browser/phase06.py](../tests/browser/phase06.py) · [tests/browser/export_consumers.py](../tests/browser/export_consumers.py) · [tests/browser/export_benchmark.py](../tests/browser/export_benchmark.py) · [tests/graph_schema.mjs](../tests/graph_schema.mjs)

[Return to index](#feature-reference)

## Feature 046

**PDF/report export** · Phase 6 · COMPLETE

- [x] Printable output, page-break tests, content completeness, and no hidden source disclosure.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/export/report/printModel.ts](../src/core/export/report/printModel.ts) · [src/core/export/report/paginate.ts](../src/core/export/report/paginate.ts) · [src/features/export/print/PrintPreview.tsx](../src/features/export/print/PrintPreview.tsx) · [src/features/export/print/ReportPages.tsx](../src/features/export/print/ReportPages.tsx) · [src/features/export/print/ReportSection.tsx](../src/features/export/print/ReportSection.tsx) · [src/features/export/print/print.css](../src/features/export/print/print.css) · [src/features/export/ExportModal.tsx](../src/features/export/ExportModal.tsx) · [src/features/export/DiagramPreview.tsx](../src/features/export/DiagramPreview.tsx) · [src/test/export/report.test.tsx](../src/test/export/report.test.tsx) · [tests/browser/phase06.py](../tests/browser/phase06.py) · [tests/browser/export_consumers.py](../tests/browser/export_consumers.py) · [tests/browser/export_benchmark.py](../tests/browser/export_benchmark.py)

[Return to index](#feature-reference)

## Feature 047

**Presentation styling** · Phase 6 · COMPLETE

- [x] Preview/export consistency and accessibility checks.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/export/presentation.ts](../src/core/export/presentation.ts) · [src/features/export/PresentationControls.tsx](../src/features/export/PresentationControls.tsx) · [src/features/export/ExportModal.tsx](../src/features/export/ExportModal.tsx) · [src/features/export/DiagramPreview.tsx](../src/features/export/DiagramPreview.tsx) · [src/features/export/useDiagram.ts](../src/features/export/useDiagram.ts) · [src/features/export/export.css](../src/features/export/export.css) · [src/features/graph-explorer/panels/ExplorerPanel.tsx](../src/features/graph-explorer/panels/ExplorerPanel.tsx) · [src/test/export/presentation.test.ts](../src/test/export/presentation.test.ts) · [tests/browser/phase06.py](../tests/browser/phase06.py) · [tests/browser/export_consumers.py](../tests/browser/export_consumers.py) · [tests/browser/export_benchmark.py](../tests/browser/export_benchmark.py)

[Return to index](#feature-reference)

## Feature 048

**Architecture documentation generator** · Phase 6 · COMPLETE

- [x] Deterministic output tests, escaping, and verified evidence.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/export/markdown.ts](../src/core/export/markdown.ts) · [src/core/export/report/overview.ts](../src/core/export/report/overview.ts) · [src/core/export/report/markdownText.ts](../src/core/export/report/markdownText.ts) · [src/core/export/limits.ts](../src/core/export/limits.ts) · [src/features/export/Downloads.tsx](../src/features/export/Downloads.tsx) · [src/workers/fileProtocol.ts](../src/workers/fileProtocol.ts) · [src/test/export/markdown.test.ts](../src/test/export/markdown.test.ts) · [tests/browser/phase06.py](../tests/browser/phase06.py) · [tests/browser/export_consumers.py](../tests/browser/export_consumers.py) · [tests/browser/export_benchmark.py](../tests/browser/export_benchmark.py)

[Return to index](#feature-reference)

## Feature 049

**Shareable `.repograph` snapshots** · Phase 6 · COMPLETE

- [x] Safe round-trip, migration, malformed snapshot, traversal, oversized archive, and source inclusion choice tests.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

Implementation and regression evidence

[src/core/export/bundle/create.ts](../src/core/export/bundle/create.ts) · [src/core/export/bundle/manifest.ts](../src/core/export/bundle/manifest.ts) · [src/core/export/bundle/open.ts](../src/core/export/bundle/open.ts) · [src/core/export/exporters.ts](../src/core/export/exporters.ts) · [src/core/export/snapshot.ts](../src/core/export/snapshot.ts) · [src/core/export/sourceValidation.ts](../src/core/export/sourceValidation.ts) · [src/core/comparison/job.ts](../src/core/comparison/job.ts) · [src/features/insights/ComparePanel.tsx](../src/features/insights/ComparePanel.tsx) · [src/features/project-import/ArchivePicker.tsx](../src/features/project-import/ArchivePicker.tsx) · [src/features/project-import/LandingScreen.tsx](../src/features/project-import/LandingScreen.tsx) · [src/features/project-import/useProjectImport.ts](../src/features/project-import/useProjectImport.ts) · [src/features/export/Downloads.tsx](../src/features/export/Downloads.tsx) · [src/workers/file.worker.ts](../src/workers/file.worker.ts) · [src/workers/fileInBrowser.ts](../src/workers/fileInBrowser.ts) · [src/workers/fileProtocol.ts](../src/workers/fileProtocol.ts) · [docs/contracts/bundle-1.schema.json](../docs/contracts/bundle-1.schema.json) · [src/test/export/bundle.test.ts](../src/test/export/bundle.test.ts) · [tests/browser/phase06.py](../tests/browser/phase06.py) · [tests/browser/export_consumers.py](../tests/browser/export_consumers.py) · [tests/browser/export_benchmark.py](../tests/browser/export_benchmark.py)

[Return to index](#feature-reference)

## Feature 050

**Project dashboard** · Phase 7 · COMPLETE

- [x] Project counts and last analysis come from the validated record.
- [x] Saved view shortcuts survive reload. Empty, disconnected, damaged and unavailable storage are distinguishable.

Implementation and regression evidence

[src/core/persistence/projectSummary.ts](../src/core/persistence/projectSummary.ts) · [src/features/workspaces/ProjectCard.tsx](../src/features/workspaces/ProjectCard.tsx) · [src/features/workspaces/SavedProjects.tsx](../src/features/workspaces/SavedProjects.tsx) · [src/features/workspaces/useCatalog.ts](../src/features/workspaces/useCatalog.ts) · [src/core/persistence/catalog.ts](../src/core/persistence/catalog.ts) · [src/features/project-import/LandingScreen.tsx](../src/features/project-import/LandingScreen.tsx) · [src/features/workspaces/workspaces.css](../src/features/workspaces/workspaces.css) · [src/app/App.tsx](../src/app/App.tsx) · [src/test/workspaces/dashboard.test.ts](../src/test/workspaces/dashboard.test.ts) · [tests/browser/workspace_checks.py](../tests/browser/workspace_checks.py)

[Return to index](#feature-reference)

## Feature 051

**Saved views and annotations** · Phase 7 · COMPLETE

- [x] Named filter, layout, selection, notes and tag operations persist across reload.
- [x] Malformed data, stale targets, duplicate names and failed writes have tested outcomes.

Implementation and regression evidence

[src/core/persistence/views/schema.ts](../src/core/persistence/views/schema.ts) · [src/core/persistence/views/actions.ts](../src/core/persistence/views/actions.ts) · [src/core/persistence/views/store.ts](../src/core/persistence/views/store.ts) · [src/features/workspaces/views/WorkspaceViews.tsx](../src/features/workspaces/views/WorkspaceViews.tsx) · [src/features/workspaces/views/ViewDialog.tsx](../src/features/workspaces/views/ViewDialog.tsx) · [src/features/workspaces/views/ViewEditor.tsx](../src/features/workspaces/views/ViewEditor.tsx) · [src/features/workspaces/views/ViewList.tsx](../src/features/workspaces/views/ViewList.tsx) · [src/features/workspaces/views/useViewBook.ts](../src/features/workspaces/views/useViewBook.ts) · [src/features/navigation/ExplorationBar.tsx](../src/features/navigation/ExplorationBar.tsx) · [src/features/navigation/useExplorer.ts](../src/features/navigation/useExplorer.ts) · [src/app/App.tsx](../src/app/App.tsx) · [src/test/workspaces/views.test.ts](../src/test/workspaces/views.test.ts) · [tests/browser/workspace_checks.py](../tests/browser/workspace_checks.py)

[Return to index](#feature-reference)

## Feature 052

**Storage manager and recovery** · Phase 7 · COMPLETE

- [x] Browser usage is optional and eviction risk is visible.
- [x] Export, confirmation, recovery, corruption, denied storage, quota and transaction failure checks passed.

Implementation and regression evidence

[src/core/persistence/database.ts](../src/core/persistence/database.ts) · [src/core/persistence/catalog.ts](../src/core/persistence/catalog.ts) · [src/core/persistence/indexedDbStore.ts](../src/core/persistence/indexedDbStore.ts) · [src/core/persistence/repair.ts](../src/core/persistence/repair.ts) · [src/features/workspaces/storage/StorageManager.tsx](../src/features/workspaces/storage/StorageManager.tsx) · [src/features/workspaces/storage/StorageMeter.tsx](../src/features/workspaces/storage/StorageMeter.tsx) · [src/features/workspaces/views/RecoveryControls.tsx](../src/features/workspaces/views/RecoveryControls.tsx) · [src/features/workspaces/views/useRecovery.ts](../src/features/workspaces/views/useRecovery.ts) · [src/features/settings/SettingsPrivacyModal.tsx](../src/features/settings/SettingsPrivacyModal.tsx) · [src/app/App.tsx](../src/app/App.tsx) · [src/test/workspaces/storage.test.ts](../src/test/workspaces/storage.test.ts) · [tests/browser/workspace_checks.py](../tests/browser/workspace_checks.py)

[Return to index](#feature-reference)

## Feature 053

**Incremental analysis** · Phase 7 · COMPLETE

- [x] Changed parser inputs invalidate reuse and all dependent relationships are rebuilt.
- [x] Cold, damaged, cancelled and warm paths passed parity and recovery tests.

Implementation and regression evidence

[src/core/analysis/incremental/parserSession.ts](../src/core/analysis/incremental/parserSession.ts) · [src/core/analysis/incremental/update.ts](../src/core/analysis/incremental/update.ts) · [src/core/analysis/analysisInput.ts](../src/core/analysis/analysisInput.ts) · [src/core/analysis/analyzeProject.ts](../src/core/analysis/analyzeProject.ts) · [src/core/analysis/parseInventory.ts](../src/core/analysis/parseInventory.ts) · [src/workers/analysis.worker.ts](../src/workers/analysis.worker.ts) · [src/workers/analysisProtocol.ts](../src/workers/analysisProtocol.ts) · [src/workers/analyzeInBrowser.ts](../src/workers/analyzeInBrowser.ts) · [src/features/project-import/UpdateZip.tsx](../src/features/project-import/UpdateZip.tsx) · [src/app/App.tsx](../src/app/App.tsx) · [src/test/workspaces/incremental.test.ts](../src/test/workspaces/incremental.test.ts) · [tests/browser/incremental_checks.py](../tests/browser/incremental_checks.py)

[Return to index](#feature-reference)

## Feature 054

**Offline-first app shell** · Phase 7 · COMPLETE

- [x] Static subpath, first opt-in, offline navigation, rejected update, valid upgrade and stale data checks passed.
- [x] Confirmed cleanup kept the unrelated cache and saved workspace.

Implementation and regression evidence

[src/features/offline/registration.ts](../src/features/offline/registration.ts) · [src/features/offline/shell.js](../src/features/offline/shell.js) · [src/features/offline/OfflineSettings.tsx](../src/features/offline/OfflineSettings.tsx) · [vite.config.ts](../vite.config.ts) · [src/features/settings/SettingsPrivacyModal.tsx](../src/features/settings/SettingsPrivacyModal.tsx) · [tests/browser/offline_checks.py](../tests/browser/offline_checks.py) · [tests/browser/phase07.py](../tests/browser/phase07.py)

[Return to index](#feature-reference)

## Feature 055

**Privacy and network transparency** · Phase 8 · COMPLETE

- [x] Local import, Save and analysis without an external request
- [x] Strict-mode reload, forced submission, missing repository, navigation and abort
- [x] In-app disclosure and network and storage inventory

Implementation and regression evidence

[src/core/privacy/network.ts](../src/core/privacy/network.ts) · [src/features/privacy/NetworkSettings.tsx](../src/features/privacy/NetworkSettings.tsx) · [src/core/archive/githubFetcher.ts](../src/core/archive/githubFetcher.ts) · [src/features/project-import/GitHubImportForm.tsx](../src/features/project-import/GitHubImportForm.tsx) · [src/features/project-import/LandingHeader.tsx](../src/features/project-import/LandingHeader.tsx) · [src/features/project-import/LandingScreen.tsx](../src/features/project-import/LandingScreen.tsx) · [src/features/project-import/useProjectImport.ts](../src/features/project-import/useProjectImport.ts) · [src/features/settings/SettingsPrivacyModal.tsx](../src/features/settings/SettingsPrivacyModal.tsx) · [src/features/offline/OfflineSettings.tsx](../src/features/offline/OfflineSettings.tsx) · [src/features/graph-explorer/GraphCanvas.tsx](../src/features/graph-explorer/GraphCanvas.tsx) · [src/test/trust/privacy.test.ts](../src/test/trust/privacy.test.ts) · [tests/browser/privacy_checks.py](../tests/browser/privacy_checks.py) · [tests/browser/phase08.py](../tests/browser/phase08.py)

[Return to index](#feature-reference)

## Feature 056

**Local secret-pattern scanner** · Phase 8 · COMPLETE

- [x] Synthetic matches, key blocks, long lines, examples and duplicate occurrences
- [x] Exact file and folder exclusions, invalid input, opt-out and ZIP extraction
- [x] Redacted UI and default output, original opt-in source, no logging or upload

Implementation and regression evidence

[src/core/security/secretScanner.ts](../src/core/security/secretScanner.ts) · [src/core/security/scanInventory.ts](../src/core/security/scanInventory.ts) · [src/core/security/patterns.ts](../src/core/security/patterns.ts) · [src/core/security/exclusions.ts](../src/core/security/exclusions.ts) · [src/core/analysis/analysisInput.ts](../src/core/analysis/analysisInput.ts) · [src/core/analysis/analyzeProject.ts](../src/core/analysis/analyzeProject.ts) · [src/core/analysis/parseInventory.ts](../src/core/analysis/parseInventory.ts) · [src/core/contracts/validateGraph.ts](../src/core/contracts/validateGraph.ts) · [src/core/search/projectSearch.ts](../src/core/search/projectSearch.ts) · [src/features/privacy/ScannerSettings.tsx](../src/features/privacy/ScannerSettings.tsx) · [src/features/settings/preferences.ts](../src/features/settings/preferences.ts) · [src/features/health/HealthPanel.tsx](../src/features/health/HealthPanel.tsx) · [src/features/health/AnalysisDiagnostics.tsx](../src/features/health/AnalysisDiagnostics.tsx) · [src/features/source-viewer/SourceViewerModal.tsx](../src/features/source-viewer/SourceViewerModal.tsx) · [src/features/inspector/RightInspector.tsx](../src/features/inspector/RightInspector.tsx) · [src/features/inspector/EdgeInspector.tsx](../src/features/inspector/EdgeInspector.tsx) · [src/workers/analysisProtocol.ts](../src/workers/analysisProtocol.ts) · [src/test/trust/scanner.test.ts](../src/test/trust/scanner.test.ts) · [tests/browser/scanner_checks.py](../tests/browser/scanner_checks.py) · [tests/browser/phase08.py](../tests/browser/phase08.py)

[Return to index](#feature-reference)

## Feature 057

**Dependency and supply-chain hygiene** · Phase 8 · COMPLETE

- [x] Clean lockfile installation with scripts disabled
- [x] Inventory of all 238 lock entries, license and exception review
- [x] Offline gate, registry review and documented update policy

Implementation and regression evidence

[tests/dependencies.mjs](../tests/dependencies.mjs) · [package-lock.json](../package-lock.json) · [package.json](../package.json) · [.github/workflows/deploy.yml](../.github/workflows/deploy.yml) · [docs/DEPENDENCIES.md](../docs/DEPENDENCIES.md) · [docs/THIRD_PARTY_NOTICES.md](../docs/THIRD_PARTY_NOTICES.md) · [src/shared/hooks/useMotion.ts](../src/shared/hooks/useMotion.ts) · [src/features/project-import/LandingScreen.tsx](../src/features/project-import/LandingScreen.tsx)

[Return to index](#feature-reference)

## Feature 058

**Accessibility and keyboard support** · Phase 8 · COMPLETE

- [x] Automated dark, light, desktop and mobile samples with axe
- [x] Documented keyboard walkthrough and virtual screen-reader phrase review
- [x] Structured alternative, focus containment, contrast and reduced motion review

Implementation and regression evidence

[src/features/accessibility/WorkspaceDrawer.tsx](../src/features/accessibility/WorkspaceDrawer.tsx) · [src/features/accessibility/GraphStatus.tsx](../src/features/accessibility/GraphStatus.tsx) · [src/features/accessibility/tabKeys.ts](../src/features/accessibility/tabKeys.ts) · [src/features/graph-explorer/GraphCanvas.tsx](../src/features/graph-explorer/GraphCanvas.tsx) · [src/features/graph-explorer/GraphTable.tsx](../src/features/graph-explorer/GraphTable.tsx) · [src/features/graph-explorer/LeftSidebar.tsx](../src/features/graph-explorer/LeftSidebar.tsx) · [src/app/App.tsx](../src/app/App.tsx) · [src/index.css](../src/index.css) · [src/shared/hooks/useDialogFocus.ts](../src/shared/hooks/useDialogFocus.ts) · [src/shared/hooks/useMotion.ts](../src/shared/hooks/useMotion.ts) · [src/test/trust/keyboard.test.ts](../src/test/trust/keyboard.test.ts) · [tests/browser/accessibility_checks.py](../tests/browser/accessibility_checks.py) · [tests/browser/phase08.py](../tests/browser/phase08.py)

[Return to index](#feature-reference)

## Feature 059

**Performance diagnostics and benchmarks** · Phase 8 · COMPLETE

- [x] Extraction through metrics, construction, layout, rendering and interaction measurements
- [x] Three independent samples for each of three fixture sizes with defined budgets
- [x] Environment, raw measurements, timing boundaries and limitations recorded

Implementation and regression evidence

[src/core/performance/session.ts](../src/core/performance/session.ts) · [src/features/performance/TimingPanel.tsx](../src/features/performance/TimingPanel.tsx) · [src/features/performance/PerformanceDialog.tsx](../src/features/performance/PerformanceDialog.tsx) · [src/features/performance/useLayoutSample.ts](../src/features/performance/useLayoutSample.ts) · [src/features/performance/performance.css](../src/features/performance/performance.css) · [src/core/analysis/analyzeProject.ts](../src/core/analysis/analyzeProject.ts) · [src/core/analysis/linkRelationships.ts](../src/core/analysis/linkRelationships.ts) · [src/workers/analysis.worker.ts](../src/workers/analysis.worker.ts) · [src/workers/analysisProtocol.ts](../src/workers/analysisProtocol.ts) · [src/workers/analyzeInBrowser.ts](../src/workers/analyzeInBrowser.ts) · [src/core/persistence/indexedDbStore.ts](../src/core/persistence/indexedDbStore.ts) · [src/features/graph-explorer/GraphCanvas.tsx](../src/features/graph-explorer/GraphCanvas.tsx) · [src/features/navigation/useExplorer.ts](../src/features/navigation/useExplorer.ts) · [src/features/search/searchSource.ts](../src/features/search/searchSource.ts) · [src/features/export/useExport.ts](../src/features/export/useExport.ts) · [src/features/export/ExportModal.tsx](../src/features/export/ExportModal.tsx) · [src/features/export/png/PngPreview.tsx](../src/features/export/png/PngPreview.tsx) · [src/test/trust/performance.test.ts](../src/test/trust/performance.test.ts) · [tests/browser/phase08_benchmark.py](../tests/browser/phase08_benchmark.py) · [tests/browser/phase08.py](../tests/browser/phase08.py)

[Return to index](#feature-reference)

## Feature 060

**Sanitized diagnostics export** · Phase 8 · COMPLETE

- [x] Review before one-time approval and exact-byte download
- [x] Hostile metadata, path, token and raw error redaction
- [x] Empty or failed import, reset, mobile reflow and accessibility checks

Implementation and regression evidence

[src/core/diagnostics/report.ts](../src/core/diagnostics/report.ts) · [src/features/diagnostics/ReportReview.tsx](../src/features/diagnostics/ReportReview.tsx) · [src/core/diagnostics/issues.ts](../src/core/diagnostics/issues.ts) · [src/core/diagnostics/capabilities.ts](../src/core/diagnostics/capabilities.ts) · [src/core/contracts/release.ts](../src/core/contracts/release.ts) · [src/features/diagnostics/review.css](../src/features/diagnostics/review.css) · [src/features/performance/PerformanceDialog.tsx](../src/features/performance/PerformanceDialog.tsx) · [src/features/settings/SettingsPrivacyModal.tsx](../src/features/settings/SettingsPrivacyModal.tsx) · [src/features/project-import/useProjectImport.ts](../src/features/project-import/useProjectImport.ts) · [src/features/project-import/UpdateZip.tsx](../src/features/project-import/UpdateZip.tsx) · [src/features/export/useExport.ts](../src/features/export/useExport.ts) · [src/app/App.tsx](../src/app/App.tsx) · [src/test/trust/diagnostics.test.ts](../src/test/trust/diagnostics.test.ts) · [tests/browser/diagnostics_checks.py](../tests/browser/diagnostics_checks.py) · [tests/browser/phase08.py](../tests/browser/phase08.py)

[Return to index](#feature-reference)

## Feature 061

**Unified command and shortcut manager** · Phase 9 · COMPLETE

- [x] Context and alias checks passed.
- [x] Text controls and opt-out retained control.
- [x] Project and landing commands dispatched.

Implementation and regression evidence

[src/features/commands/registry.ts](../src/features/commands/registry.ts) · [src/features/commands/useShortcuts.ts](../src/features/commands/useShortcuts.ts) · [src/features/navigation/CommandPaletteModal.tsx](../src/features/navigation/CommandPaletteModal.tsx) · [src/features/navigation/ExploreDialog.tsx](../src/features/navigation/ExploreDialog.tsx) · [src/features/navigation/NavigationPanel.tsx](../src/features/navigation/NavigationPanel.tsx) · [src/features/navigation/history.ts](../src/features/navigation/history.ts) · [src/features/workspaces/views/WorkspaceViews.tsx](../src/features/workspaces/views/WorkspaceViews.tsx) · [src/app/App.tsx](../src/app/App.tsx) · [src/features/source-viewer/SourceLines.tsx](../src/features/source-viewer/SourceLines.tsx) · [src/shared/hooks/useDialogFocus.ts](../src/shared/hooks/useDialogFocus.ts) · [src/test/workflows/commands.test.ts](../src/test/workflows/commands.test.ts) · [tests/browser/welcome_checks.py](../tests/browser/welcome_checks.py) · [tests/browser/phase04.py](../tests/browser/phase04.py) · [tests/browser/phase05.py](../tests/browser/phase05.py) · [tests/browser/phase061.py](../tests/browser/phase061.py)

[Return to index](#feature-reference)

## Feature 062

**Onboarding and isolated demo** · Phase 9 · COMPLETE

- [x] Guide transitions and persistence passed.
- [x] Demo left no implicit saved workspace.
- [x] Fresh import and mobile accessibility passed.

Implementation and regression evidence

[src/features/onboarding/FirstUse.tsx](../src/features/onboarding/FirstUse.tsx) · [src/features/project-import/LandingScreen.tsx](../src/features/project-import/LandingScreen.tsx) · [src/features/project-import/LandingHeader.tsx](../src/features/project-import/LandingHeader.tsx) · [src/features/demo/DemoPreview.tsx](../src/features/demo/DemoPreview.tsx) · [src/features/settings/SettingsPrivacyModal.tsx](../src/features/settings/SettingsPrivacyModal.tsx) · [src/test/workflows/commands.test.ts](../src/test/workflows/commands.test.ts) · [tests/browser/welcome_checks.py](../tests/browser/welcome_checks.py)

[Return to index](#feature-reference)

## Feature 063

**Personalization settings** · Phase 9 · COMPLETE

- [x] Invalid inputs fell back to supported choices.
- [x] System and reduced motion behavior passed.
- [x] Persistence and reset passed.

Implementation and regression evidence

[src/features/settings/Personalization.tsx](../src/features/settings/Personalization.tsx) · [src/features/settings/display.ts](../src/features/settings/display.ts) · [src/features/settings/display.css](../src/features/settings/display.css) · [src/features/settings/preferences.ts](../src/features/settings/preferences.ts) · [src/features/settings/SettingsPrivacyModal.tsx](../src/features/settings/SettingsPrivacyModal.tsx) · [src/app/App.tsx](../src/app/App.tsx) · [src/app/WorkspaceToolbar.tsx](../src/app/WorkspaceToolbar.tsx) · [src/test/workflows/commands.test.ts](../src/test/workflows/commands.test.ts) · [tests/browser/welcome_checks.py](../tests/browser/welcome_checks.py)

[Return to index](#feature-reference)

## Feature 064

**Safe plugin/extension API** · Phase 9 · COMPLETE

- [x] Version and duplicate policies passed.
- [x] Failure handling and frozen input checks passed.
- [x] Counts, graph and table overlays passed.

Implementation and regression evidence

[src/core/extensions/contracts.ts](../src/core/extensions/contracts.ts) · [src/core/extensions/registry.ts](../src/core/extensions/registry.ts) · [src/core/extensions/builtins.ts](../src/core/extensions/builtins.ts) · [src/core/extensions/run.ts](../src/core/extensions/run.ts) · [src/core/parsers/adapterRegistry.ts](../src/core/parsers/adapterRegistry.ts) · [src/features/extensions/ExtensionsPanel.tsx](../src/features/extensions/ExtensionsPanel.tsx) · [src/features/graph-explorer/FileGraphNode.tsx](../src/features/graph-explorer/FileGraphNode.tsx) · [src/features/graph-explorer/GraphCanvas.tsx](../src/features/graph-explorer/GraphCanvas.tsx) · [src/features/graph-explorer/GraphTable.tsx](../src/features/graph-explorer/GraphTable.tsx) · [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md) · [src/test/workflows/extensions.test.ts](../src/test/workflows/extensions.test.ts) · [tests/browser/welcome_checks.py](../tests/browser/welcome_checks.py)

[Return to index](#feature-reference)

## Feature 065

**Contribution and governance docs** · Phase 9 · COMPLETE

- [x] Clean contributor workflow exercised.
- [x] Issue and pull request templates present.
- [x] Owner decision on licensing preserved.

Implementation and regression evidence

[CONTRIBUTING.md](../CONTRIBUTING.md) · [GOVERNANCE.md](../GOVERNANCE.md) · [docs/RELEASE.md](../docs/RELEASE.md) · [.github/ISSUE_TEMPLATE/BUG.md](../.github/ISSUE_TEMPLATE/BUG.md) · [.github/ISSUE_TEMPLATE/PROPOSAL.md](../.github/ISSUE_TEMPLATE/PROPOSAL.md) · [.github/PULL_REQUEST_TEMPLATE.md](../.github/PULL_REQUEST_TEMPLATE.md) · [SECURITY.md](../SECURITY.md) · [tests/verify_release.py](../tests/verify_release.py) · [tests/pages.mjs](../tests/pages.mjs)

[Return to index](#feature-reference)

## Feature 066

**CI and release quality gates** · Phase 9 · COMPLETE

- [x] Real package scripts verified.
- [x] Nested path and digest passed.
- [x] Local CI and required axe gate passed.

Implementation and regression evidence

[.github/workflows/deploy.yml](../.github/workflows/deploy.yml) · [package.json](../package.json) · [vite.config.ts](../vite.config.ts) · [tests/lint.mjs](../tests/lint.mjs) · [tests/pages.mjs](../tests/pages.mjs) · [tests/browser/ci.py](../tests/browser/ci.py) · [tests/browser/phase09.py](../tests/browser/phase09.py)

[Return to index](#feature-reference)

## Feature 067

**User-defined analysis profiles** · Phase 9 · COMPLETE

- [x] CRUD and recovery passed.
- [x] Validation, migration and JSON round trip passed.
- [x] All four review areas gave deterministic results.

Implementation and regression evidence

[src/core/profiles/schema.ts](../src/core/profiles/schema.ts) · [src/core/profiles/evaluate.ts](../src/core/profiles/evaluate.ts) · [src/core/profiles/storage.ts](../src/core/profiles/storage.ts) · [src/features/profiles/ProfileFields.tsx](../src/features/profiles/ProfileFields.tsx) · [src/features/profiles/ProfilesPanel.tsx](../src/features/profiles/ProfilesPanel.tsx) · [src/features/profiles/profiles.css](../src/features/profiles/profiles.css) · [src/core/persistence/indexedDbStore.ts](../src/core/persistence/indexedDbStore.ts) · [src/test/workflows/profiles.test.ts](../src/test/workflows/profiles.test.ts) · [tests/browser/profile_checks.py](../tests/browser/profile_checks.py)

[Return to index](#feature-reference)

## Feature 068

**Architecture decision records** · Phase 9 · COMPLETE

- [x] Linked entry creation, edits and deletion passed.
- [x] Search, persistence and link lifecycle passed.
- [x] Export boundaries and hostile text checks passed.

Implementation and regression evidence

[src/core/decisions/records.ts](../src/core/decisions/records.ts) · [src/core/decisions/markdown.ts](../src/core/decisions/markdown.ts) · [src/core/persistence/views/actions.ts](../src/core/persistence/views/actions.ts) · [src/core/persistence/views/schema.ts](../src/core/persistence/views/schema.ts) · [src/features/decisions/DecisionEditor.tsx](../src/features/decisions/DecisionEditor.tsx) · [src/features/decisions/DecisionsPanel.tsx](../src/features/decisions/DecisionsPanel.tsx) · [src/test/workflows/decisions.test.ts](../src/test/workflows/decisions.test.ts) · [tests/browser/decision_checks.py](../tests/browser/decision_checks.py)

[Return to index](#feature-reference)

## Feature 069

**Design-system relationship map** · Phase 9 · COMPLETE

- [x] Aliases, barrels and duplicate names handled.
- [x] Prop names, missing source and dynamic limits checked.
- [x] Consumer counts, responsive layout and source jumps passed.

Implementation and regression evidence

[src/core/design/reuseMap.ts](../src/core/design/reuseMap.ts) · [src/core/design/propEvidence.ts](../src/core/design/propEvidence.ts) · [src/features/design/DesignPanel.tsx](../src/features/design/DesignPanel.tsx) · [src/features/design/UsageEvidence.tsx](../src/features/design/UsageEvidence.tsx) · [src/features/design/design.css](../src/features/design/design.css) · [src/features/insights/InsightsDialog.tsx](../src/features/insights/InsightsDialog.tsx) · [src/test/workflows/design.test.ts](../src/test/workflows/design.test.ts) · [tests/browser/design_checks.py](../tests/browser/design_checks.py)

[Return to index](#feature-reference)

## Feature 070

**Integrated acceptance and release hardening** · Phase 10 · COMPLETE

- [x] Confirm all 70 feature records, contracts, implementation paths, tests and registry evidence plus PNG.
- [x] Pass type, lint, unit, integration, browser, accessibility, security, privacy, recovery and performance checks.
- [x] Test export consumers, legacy import, same-origin upgrade, offline recovery and the Pages subpath.
- [x] Review dependencies, licenses, docs and the full diff. Specify supported capabilities and exclusions.
- [x] Validate the source archive and clean reproduction before handoff.

Implementation and regression evidence

[src/test/release/integrity.test.ts](../src/test/release/integrity.test.ts) · [tests/browser/phase10.py](../tests/browser/phase10.py) · [tests/browser/previous_release.py](../tests/browser/previous_release.py) · [src/core/contracts/relationshipIntegrity.ts](../src/core/contracts/relationshipIntegrity.ts) · [src/core/persistence/workspaceCommit.ts](../src/core/persistence/workspaceCommit.ts)

[Return to index](#feature-reference)

## PNG export

**Phase 6.1 · COMPLETE**

- [x] Offer a branded preview and explicit raster dimensions. Reuse the diagram geometry and render source-free files.
- [x] Check decoded images, metadata and boundary failures with [unit cases](../src/test/export/png.test.ts) and the [browser suite](../tests/browser/phase061.py).

See [current PNG scope and limits](EXPORT_FORMATS.md#png-artwork) for changes after the original release.
