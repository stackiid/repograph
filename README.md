# RepoGraph

Explore a repository as a dependency graph in your browser. Choose a local ZIP, import a RepoGraph snapshot, or open a labeled demo. Public GitHub import is optional. Local analysis works without a backend, accounts or an AI service.

## Run locally

Use npm with a recent Node 22 or 24 release. The verification environment used Node 24.24.0 and npm 11.21.3.

```sh
npm ci --legacy-peer-deps
npm run dev
```

Use the URL printed by Vite. For production, run `npm run build` and serve `dist/index.html` from a static host. The CI workflow also targets GitHub Pages. All four browser suites serve the built HTML from a subdirectory.

## Explore a project

1. Open Limits & Privacy to set the archive and file limits or enable Strict Local-Only Mode. Default limits are 60 MiB compressed, 150 MiB expanded, 2,500 retained files and 1.5 MiB of text per file.
2. Select a ZIP. A valid file with unsupported syntax can appear alongside analyzed files. Review the Health tab for exclusions and diagnostics. Cancel stops the active import.
3. Choose a node, edge or Table View row. Inspect a file's analysis scope or jump from evidence to its source. The Files filter accepts a path, route, symbol or an evidence state like `state:inferred`. Code searches available source text. Path traces imports, dependents or undirected connections.
4. In Code, use Symbols to find a declaration and jump to its references. Open Calls to filter by confidence, inspect a call site's inputs and results, or trace a path between functions. The file inspector shows framework evidence with source locations. Reimport the original project to index older snapshots.
5. Save explicitly to retain the graph and available source in this browser. Export creates a JSON snapshot, Markdown report, SVG, Mermaid or edge CSV. JSON excludes source and relationship snippets by default. Review all exports before sharing because paths, names, findings and configuration can still be sensitive.
6. Reopen a saved workspace from the landing screen. Delete one project or clear saved data from settings after confirmation. Clearing saved data leaves the current in-memory session open.

## Graph exploration

- In Files, try `lang:typescript out:>=2` or `path:"my folder" edge:import state:confirmed`. Space-separated terms must all match. Search help lists fields. Reset all clears the graph restrictions.
- Pick a file and use Focus Neighbors to choose direction and depth. Path traces directed, reverse or undirected connections with the enabled relationship kinds. Show entire trace opens hidden steps.
- Groups folds folders, manifest-based packages or directories under features/ and modules/. Inspect a group to see its files, internal links and boundary records. Choose a grouped arrow to inspect an individual relationship. Table View and filtered exports use individual records.
- View offers five layouts, spacing, styles and rendering detail. Large graphs may open as an automatic folder overview. Choose Expand all or Full for individual cards. Legend explains tags, evidence and link patterns.
- Use Jump or Ctrl/Cmd + K outside editors. Arrow keys choose a result. Enter activates it. Escape closes the dialog. Folder breadcrumbs filter, and the filename centers its card.
- Explore manages recent visits, pins and named bookmarks. Save captures them with this project in IndexedDB. Save again after edits. JSON exports exclude personal navigation. An imported snapshot starts a fresh navigation session.

## Architecture health

After importing, choose Architecture in the toolbar or open Health and select the dashboard. Overview uses the full project. Metrics explains each file's depth, neighbors, folder cohesion and syntax indicators. Cycles lets you trace an exact loop through an edge. Findings groups rule violations, unused candidates and unresolved imports. Risk map explains review signals.

In Rules, choose a layer or package preset and edit the paths. Use the entry picker to override automatic roots. Preview the affected edges, apply the rules, then close the dashboard and choose Save to persist them in this browser. You can export the policy alone or include the applied rules in a project snapshot. See the [rule guide](docs/architecture/RULES.md) and [metric definitions](docs/architecture/METRICS.md).

## Scope

Babel parses JavaScript, JSX, TypeScript and TSX. Lezer parses Python, Java and Go. See the [capability matrix](docs/architecture/LANGUAGE_CAPABILITIES.md) for supported constructs, framework APIs and limitations. Other formats may contribute metadata, source text or configuration. Static references do not establish runtime execution. Package conditions, custom loaders and runtime-generated paths can prevent resolution. The scanner finds selected credential patterns only.

Use a modern browser supporting streams and raw DEFLATE for compressed ZIPs. IndexedDB is needed to save. Built-in samples are isolated from imported projects. Public import sends repository identifiers and requested public file paths to GitHub and may fail due to request limits or CORS. For private repositories, use a local ZIP.

## Project records

- [Phase 4 verification](docs/release/PHASE_04_REPORT.md) and [file inventory](docs/release/CHANGES_04.md)
- [Phase 3 verification](docs/release/PHASE_03_REPORT.md) and [file inventory](docs/release/CHANGES_03.md)
- [Phase 2 verification](docs/release/PHASE_02_REPORT.md) and [file inventory](docs/release/CHANGES_02.md)
- [Phase 1 verification](docs/release/PHASE_01_REPORT.md) and [changelog](CHANGELOG.md)
- [Feature status](docs/features/PHASE_STATUS.md) and [feature documents](docs/features/FEATURE_INDEX.md)
- [Architecture](docs/architecture/SYSTEM_OVERVIEW.md), [security and privacy](docs/architecture/SECURITY_AND_PRIVACY.md) and [performance](docs/architecture/PERFORMANCE.md)
- [Testing](docs/testing/TEST_STRATEGY.md), [contributing](CONTRIBUTING.md) and [release process](docs/release/RELEASE_PROCESS.md)

This delivery covers Features 025 through 034 and includes the verified work from Phases 1 through 3. Later entries are assessments of the supplied code.
