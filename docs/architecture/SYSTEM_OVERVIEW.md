# RepoGraph architecture

RepoGraph is a React 19 application built by Vite. The production build emits an HTML page with local styles, JavaScript, icons and inline workers, plus a sibling repograph-sw.js for optional offline launch. There is no application server. The supplied build, lockfile and Pages workflow remain in place.

## Ownership and public interfaces

| Area | Responsibilities and integration |
|---|---|
| `src/app` | App composes the landing page and workspace. It owns active graph, panel selection, path endpoints and preferences. WorkspaceToolbar and WorkspaceStatusBar render their own controls. The old App entry point still exports the component. |
| `features/project-import` | LandingScreen composes ArchivePicker, GitHubImportForm, ImportProgress and ImportFailure. useProjectImport owns a single active job, progress and cancellation. It passes a valid graph to the app. |
| `features/demo`, `workspaces`, `settings` | DemoPreview and SavedProjects receive callbacks. SettingsPrivacyModal edits limits and requests a confirmed clear. preferences validates stored choices. |
| `features/graph-explorer` | LeftSidebar coordinates files, search, paths and health. GraphCanvas presents React Flow or GraphTable. GraphLegend explains visual encodings. Panels get graph and filter inputs with typed callbacks. |
| `features/inspector` | RightInspector selects overview, file details or edge evidence. FileMetrics, FileActions, ParserCoverage and EdgeInspector own individual concerns. |
| `features/search`, `path-finder`, `health`, `source-viewer` | Text lookup, endpoint selection, diagnostics and source preview have independent views. They use canonical file IDs and one-based locations. |
| `features/navigation`, `export` | CommandPaletteModal navigates by callback. ExportModal invokes format-specific modules. Existing modal and export barrels preserve import paths. |
| `features/symbols`, `calls`, `frameworks` | CodePanel switches between source, symbol lookup and static calls. LocationActions centralizes selection and source jumps. FrameworkFindings presents evidence in the file inspector. |
| `src/core/frameworks`, `symbols`, `calls` | Framework rules consume Babel syntax. A definition catalog and module bindings feed reference resolution. Flow derivation and shortest paths consume call records. |
| `src/shared` | Dialog focus, motion and icon metadata. Generic class merging remains in utils. |
| `src/core/contracts` | types.ts re-exports classification, symbols, relationships, analysis, files and project records. guards and validateGraph check unknown input. |
| `src/core/archive`, `analysis`, `parsers`, `resolution` | Byte handling, pipeline orchestration, adapter registration and target lookup. analyzeZipProject and analyzeExtractedFiles return ProjectGraph. |
| `src/core/graph`, `security`, `persistence`, `export` | Algorithms, pattern scanning, IndexedDB transactions and portable outputs. Each format has its own generator. |
| `src/workers` | analysisProtocol defines request and reply version 1. analyzeInBrowser orchestrates the worker, termination and local fallback. |

Paths in the features and core rows start under src. Domain code has no UI imports. The worker may use core and worker modules. Features call domain functions and communicate through typed props. Only app composition coordinates multiple workflows. Tests in src/test exercise shared boundaries across features. Run `node tests/architecture.mjs` to resolve local imports and detect cycles across type-only and runtime imports.

See [capabilities](LANGUAGE_CAPABILITIES.md), [Phase 2 decisions](ADR/002-phase-two.md), [pipeline](DATA_FLOW.md), [decisions](ADR/001-phase-one.md), [baseline inventory](BASELINE_AUDIT.md) and [feature registry](../features/PHASE_STATUS.md).

## Architecture health

The toolbar and Health panel open ArchitectureDialog. App owns the active graph and explicit Save. Views under src/features/architecture own presentation, selection, local drafts and evidence navigation. The domain modules under src/core/architecture calculate entries, candidates, depth, coupling, centrality, branch indicators, dashboard data and risk flags. Graph traversal remains under src/core/graph. Rule contracts are defined in src/core/contracts/rules.ts. Matching, validation and application live in src/core/rules. No view computes a separate set of policy violations. See [ADR 003](ADR/003-phase-three.md), [formulas](METRICS.md) and [rule examples](RULES.md).

## Phase 4 exploration

The React-free core/graph/layouts modules produce geometry. core/graph/search, grouping and pathFinder produce derived results. features/navigation/useExplorer coordinates the active projection, canonical selection, saved navigation, jumps and panels. features/graph-explorer owns renderPolicy, buildEdges, viewport fitting, file cards and group inspection. features/settings validates display choices. See [ADR 004](ADR/004-phase-four.md).

## Phase 5 source and project insights

The source-viewer UI owns paging and escaped token rendering. core/source guards retained text and indexes documents. core/symbols provides navigation and core/search owns query budgets. The search hook controls debounce, cancellation and reporting. InsightsDialog coordinates focused panels. Each panel projects validated records through core/impact, comparison, frameworks, components or testing. The comparison worker and browser adapter handle the execution boundary. See [ADR 005](ADR/005-phase-five.md).

## Phase 6 exports

The features/export dialog coordinates a preview, presentation fields, Mermaid actions, downloads and a dedicated print view. core/export owns format-specific logic. Its vector, report and bundle subdirectories separate rendering geometry, report projections and portable archives. The file worker handles expensive jobs. Landing import and comparison share the same file reader. The existing analysis and storage boundaries remain intact. See [ADR 006](ADR/006-phase-six.md) and [formats](../contracts/FORMATS.md).

## Phase 6.1 PNG

The PNG preview in `src/features/export/png` owns the size picker, zoom and browser adapter. `src/core/export/png` owns layout fitting, annotations, dimensions and the PNG encoder. `src/core/export/vector/scene.ts` shares geometry and graph primitives with SVG. `src/core/contracts/brand.ts` contains the landing logo geometry. `src/core/binary/crc32.ts` supplies the common checksum for ZIP and PNG. See [the design decision](ADR/006-1-png.md).

## Phase 7 ownership

The landing page reads useCatalog and renders one ProjectCard per validated record. SavedProjects owns refresh and connection messages. WorkspaceViews composes the editor, list, recovery controls and focus-managed dialog. The explorer applies the validated selection and filters. StorageManager owns per-record actions and StorageMeter queries browser estimates. Database access, record validation, view revisions and summary calculation live in core/persistence.

UpdateZip owns the file picker, cancellation and status. The inline analysis worker owns ParserSession. The service worker in features/offline/shell.js runs separately, gets a build digest from Vite and talks to OfflineSettings through registration.ts. See [ADR 007](ADR/007-phase-seven.md).

## Phase 8 ownership

The privacy feature presents optional requests and local settings. The import hook owns cancellation, and the core network module owns the permitted GitHub fetch options. The security folder separates fixed patterns, exclusion validation, line masking and inventory traversal. Local settings extend the worker input without entering graph options.

Accessibility components provide live status, responsive dialog shells and tab movement. The session timing module records numeric samples. The performance view reads those samples, and the diagnostics view owns review and approval. Only the core report constructor chooses the downloadable fields. See [ADR 008](ADR/008-phase-eight.md) and [the build dependency review](../dependencies/REVIEW.md).

## Phase 9 ownership

The commands feature owns registration, aliases and global keyboard policy. App supplies typed callbacks. Project import owns the landing palette, guide and archive controls. Settings validates display and guide state. The existing toolbar, navigation and focus helpers continue to own their respective UI behavior.

The core extensions folder defines API 1, reviewed registrations and the validated execution boundary. The parser registry selects registered languages. Core profiles owns format, storage and evaluation. Core decisions validates local records and creates a Markdown file. View actions own atomic linking and revision checks. The design folder groups existing references and reads optional JSX evidence. Separate feature panels expose these tools under Insights.

See the [workflow guide](WORKFLOWS.md), [build-time API](EXTENSIONS.md) and [decision record](ADR/009-phase-nine.md). The workflow and package scripts share a local verification command documented in the [test strategy](../testing/TEST_STRATEGY.md).

## Release boundaries

The analyzer and importer share relationship priority. The contract layer checks aggregates in relationshipIntegrity.ts. App tracks which workspace revision was opened. Only the persistence layer compares and commits it. Preview availability uses the same source lookup as the document viewer. See [ADR 010](ADR/010-integrated-release.md). Python release checks and browser drivers are development tooling and stay outside the Vite entry point.
