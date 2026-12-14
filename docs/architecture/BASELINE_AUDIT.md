# Audit of the supplied RepoGraph ZIP

CRC check passed for all 78 members, including 49 files and 505,517 uncompressed bytes. No traversal, duplicate name, symlink or absolute entry was found. The repository contains the React product and two test files. No public asset directory or license file was supplied.

## Checks on the supplied code

Linux x86-64, Node 24.24.0, npm 11.21.3. Each command exited 0.

- `npm ci --legacy-peer-deps --no-audit --fetch-retries=1` installed 160 packages.
- `npx --no-install tsc --noEmit` completed with strict checking.
- `npx --no-install vitest run` passed 17 tests in two files.
- `npm run build` transformed 229 modules into 1,217.94 kB HTML, 354.60 kB gzip.

Lint, browser automation and benchmarks were absent from the package scripts. A separate capture using the original serializer produced the v1 compatibility fixture. The supplied documentation describes a starter and grouped status claims that lack per-feature checks.

## Traced behavior

main.tsx mounts App. LandingScreen receives files, demos, recent records and public GitHub input. zipReader loads JSZip before applying expanded byte limits. analyzeProject dispatches Babel and a Python line scanner, then resolves paths and calculates SCCs and metrics. View filtering feeds React Flow and its table. The sidebar scans source and traces paths. RightInspector links to text rendered by SourceViewerModal. The export dialog creates five formats. Snapshot validation accepts incomplete nested records. IndexedDB read and clear failures can be silent.

Google Fonts CSS and font files load on startup. GitHub public repository GETs request metadata, tree and raw files. Local imports use memory. The app writes preferences to repograph_preferences_v1 and explicitly saved graphs to repograph_local_db/workspaces. Analysis yields in batches on the main thread. The Node 20 workflow typechecks, tests, builds and publishes single-file Pages output. Browser support, interactive performance and assistive technology had no baseline run. See the [feature matrix](../features/PHASE_STATUS.md) for per-feature gaps.

## Dependency use

| Package | Locked version | Import sites or role |
|---|---|---|
| @babel/parser | 7.29.9 | babelJsTsAdapter.ts |
| @fortawesome/fontawesome-svg-core | 7.3.1 | No direct import found |
| @fortawesome/free-regular-svg-icons | 7.3.1 | No direct import found |
| @fortawesome/free-solid-svg-icons | 7.3.1 | App.tsx, DirectoryClusterNode.tsx, FileGraphNode.tsx, GraphCanvas.tsx, LeftSidebar.tsx, RightInspector.tsx, WorkspaceModals.tsx, LandingScreen.tsx, SourceViewerModal.tsx, IconMeta.ts |
| @fortawesome/react-fontawesome | 3.5.0 | App.tsx, DirectoryClusterNode.tsx, FileGraphNode.tsx, GraphCanvas.tsx, LeftSidebar.tsx, RightInspector.tsx, WorkspaceModals.tsx, LandingScreen.tsx, SourceViewerModal.tsx |
| @xyflow/react | 12.12.0 | DirectoryClusterNode.tsx, FileGraphNode.tsx, GraphCanvas.tsx, index.css |
| clsx | 2.1.1 | cn.ts |
| gsap | 3.15.0 | useMotion.ts |
| jszip | 3.10.2 | githubFetcher.ts, zipReader.ts, sampleProjects.ts, coreEngine.test.ts |
| react | 19.2.6 | App.tsx, sampleProjects.ts, DirectoryClusterNode.tsx, FileGraphNode.tsx, GraphCanvas.tsx, LeftSidebar.tsx, RightInspector.tsx, WorkspaceModals.tsx, LandingScreen.tsx, SourceViewerModal.tsx, main.tsx, useMotion.ts, coreEngine.test.ts |
| react-dom | 19.2.6 | sampleProjects.ts, main.tsx |
| tailwind-merge | 3.4.0 | cn.ts |
| @tailwindcss/vite | 4.1.17 | vite.config.ts |
| @types/node | 22.19.17 | Compiler/tooling declarations |
| @types/react | 19.2.7 | Compiler/tooling declarations |
| @types/react-dom | 19.2.3 | Compiler/tooling declarations |
| @vitejs/plugin-react | 5.1.1 | vite.config.ts |
| tailwindcss | 4.1.17 | index.css |
| typescript | 5.9.3 | pathUtils.ts, types.ts, babelJsTsAdapter.ts |
| vite | 7.3.2 | vite.config.ts |
| vite-plugin-singlefile | 2.3.0 | vite.config.ts |
| vitest | 4.1.12 | sampleProjects.ts, coreEngine.test.ts, hygieneAndCompliance.test.ts |

## Original file inventory

| Path | Bytes | SHA-256 prefix |
|---|---|---|
| .github/workflows/deploy.yml | 1295 | 241e70dafb268bb1 |
| CHANGELOG.md | 1430 | 68d3a29898f5f914 |
| CONTRIBUTING.md | 1246 | 1b30228733a12157 |
| docs/architecture/BASELINE_AUDIT.md | 3731 | c994ad00886cb624 |
| docs/architecture/SECURITY_AND_PRIVACY.md | 1690 | a4ace8b2e5e9cb1a |
| docs/architecture/SYSTEM_OVERVIEW.md | 1708 | d23abe95f1b111ed |
| docs/features/FEATURE_INDEX.md | 457 | 5ccc6af7208c14eb |
| docs/features/phase-001-baseline-audit.md | 888 | 5eb47f1819226313 |
| docs/features/PHASE_STATUS.md | 1905 | 2794823084401175 |
| index.html | 936 | eb14ab2dcb8758ed |
| package-lock.json | 114603 | 1fe52c494f4d56ec |
| package.json | 969 | 95836230eee7327e |
| README.md | 4411 | 97c89de144d4d763 |
| SECURITY.md | 848 | bf6f66d3e3656309 |
| src/App.tsx | 34451 | c1841542c9e23c77 |
| src/core/analysis/analyzeProject.ts | 20321 | 1fbd6c9d6b83d3a4 |
| src/core/archive/githubFetcher.ts | 9634 | b57ce21b38b55a7a |
| src/core/archive/pathUtils.ts | 6248 | 33873450c9578b26 |
| src/core/archive/zipReader.ts | 9617 | e756804ab04f7f72 |
| src/core/contracts/types.ts | 6887 | 7de67d991e2b94e6 |
| src/core/demo/sampleProjects.ts | 11977 | a172fef92990847f |
| src/core/export/exporters.ts | 11992 | 1366a9a0985c20e5 |
| src/core/graph/cycleDetector.ts | 4561 | d4a25b5c47bb9fd3 |
| src/core/graph/layoutEngine.ts | 10996 | d0d32f8d8b74c595 |
| src/core/graph/metricsEngine.ts | 4076 | 49d701efe718bad0 |
| src/core/graph/pathFinder.ts | 4223 | 2453d574a5ed1155 |
| src/core/parsers/adapterRegistry.ts | 812 | afb2c0fac4c650bf |
| src/core/parsers/babelJsTsAdapter.ts | 18421 | 688ad67bb27321c1 |
| src/core/parsers/pythonAdapter.ts | 6652 | 3593bea7a798373e |
| src/core/persistence/indexedDbStore.ts | 4013 | ca22b26ffdd8fd89 |
| src/core/resolution/dependencyResolver.ts | 14704 | 6f4d409649519e0c |
| src/core/security/secretScanner.ts | 2669 | ded86096c44cf1b1 |
| src/features/graph-explorer/DirectoryClusterNode.tsx | 1408 | 7e4547f3aedc4b48 |
| src/features/graph-explorer/FileGraphNode.tsx | 5442 | 792daa22a045018b |
| src/features/graph-explorer/GraphCanvas.tsx | 23677 | a338fe70f1217829 |
| src/features/graph-explorer/LeftSidebar.tsx | 38728 | 3a78750d4c174bf8 |
| src/features/inspector/RightInspector.tsx | 27682 | 2064886d7ea97570 |
| src/features/modals/WorkspaceModals.tsx | 26472 | 40f1e87d74a9d4b2 |
| src/features/project-import/LandingScreen.tsx | 32362 | da08bfd869213ca9 |
| src/features/source-viewer/SourceViewerModal.tsx | 6268 | cff6ad323b5f2bb9 |
| src/index.css | 4345 | e83b6c142762ee2e |
| src/main.tsx | 230 | f268dc44f7124001 |
| src/shared/hooks/useMotion.ts | 976 | 2ce1e6a61e824958 |
| src/shared/ui/IconMeta.ts | 3679 | 59c60e5071f3cf75 |
| src/test/coreEngine.test.ts | 11627 | 4cb5016959108720 |
| src/test/hygieneAndCompliance.test.ts | 2862 | 48a83684edc9e3fe |
| src/utils/cn.ts | 169 | d1f1e0d62cb8d8d1 |
| tsconfig.json | 681 | 2a760f56fa49b969 |
| vite.config.ts | 538 | 18dd184b9091357f |
