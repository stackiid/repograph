# RepoGraph

## Major-2.2

Open a single language or all 70 in one archive. Run `npm ci --ignore-scripts --legacy-peer-deps --no-audit` and `npm run dev` with Node 24. Check **Supported languages and analysis limits** on Import. In Explorer, use **File types and connections** to focus on a language. In Insights, see the language mix. For projects saved in earlier versions, import the original source again to get new evidence.

- [Language matrix, icons, design limits and verification](docs/release/MAJOR_2_2_REPORT.md)
- [Changes from Major-2.1](docs/release/CHANGES_MAJOR_2_2.md)

## Major-1

Run `npm ci --ignore-scripts --legacy-peer-deps --no-audit` and `npm run dev` with Node 24. Choose **Reveal my code map**, import a project and select any file in the fitted overview. Use **Fit** to return. The gear below Health opens the full settings dialog.

- [Large projects, connection routing, settings and limits](docs/release/MAJOR_1_REPORT.md)
- [Changes from UI Phase 7](docs/release/CHANGES_MAJOR_1.md)
- [Verification setup](docs/testing/FINAL_ACCEPTANCE.md)

Private review build. The earlier entries below are historical.

## UI Phase 7

This is a private review build. Run `npm ci --ignore-scripts --legacy-peer-deps --no-audit` followed by `npm run dev`. Open Home, choose **Reveal my code map** and import a ZIP. After analysis, watch the five-second introduction. Open **Pan graph** beside the wand, then use the arrow buttons or your keyboard. Select a file to trace its direct relationships. **Fit** restores the full map. Use Table to navigate a large project by filename.

- [Phase 7 behavior and architecture](docs/release/UI_07_REPORT.md)
- [File inventory](docs/release/CHANGES_UI_07.md)
- [Verification setup](docs/testing/FINAL_ACCEPTANCE.md)
- [Deployment and rollback checklist](docs/release/DEPLOY_UI_07.md)

Analytics remain disabled. Contact uses simulated replies. Keep the matching UI Phase 6 site and worker for rollback. The earlier phase notes below are historical.


## UI Phase 6

Run `npm ci --ignore-scripts --legacy-peer-deps --no-audit` and `npm run dev`. Open Home, choose **Reveal my code map**, then **Try isolated demo**.

- Use the wand beside Fit to replay the map. Escape stops it. Turn on Drag to reposition a file.
- Open **Insights** for an overview, then inspect impact, risks, cycles or code evidence.
- Select **src/App.tsx**, open **Export** and choose **Export PNG**. Compare **Entire** with **Selected part** at 8K. Try removing a file and watch the link count.
- Review [the controls](docs/ui/REVIEW.md), [phase report](docs/release/UI_06_REPORT.md), [inventory](docs/release/CHANGES_UI_06.md) and [test setup](docs/testing/FINAL_ACCEPTANCE.md).

The earlier phase notes below are historical. Retain the approved UI Phase 5 archive for rollback. Live analytics and contact delivery remain disabled.

## UI Phase 5

Install with `npm ci --ignore-scripts --legacy-peer-deps --no-audit` and run `npm run dev`. On Home, choose **Reveal my code map**, then **Try isolated demo**. Select **App.tsx** in the indented Explorer. Under **Used by**, open the line 3 link for **main.tsx**. Escape returns to the inspector. Try **Source** above the graph for a side-by-side reading view.

Read the [editor guide](docs/ui/WORKSPACE.md), [phase report](docs/release/UI_05_REPORT.md), [changes](docs/release/CHANGES_UI_05.md) and [local verification instructions](docs/testing/FINAL_ACCEPTANCE.md). Contact delivery remains simulated in this review build. Keep the Phase 4 archive for rollback.

## UI Phase 4

Run `npm ci --ignore-scripts --legacy-peer-deps --no-audit` and `npm run dev`. Start on Home, choose **Reveal my code map** and open a local archive. To explore without a project, choose **Try isolated demo**. The Demos tab also offers Telemetry.

The [guided import page](docs/ui/GUIDED_IMPORT.md) opens Saved when this browser has a project. Bookmark `/repograph/import/#saved` on a Pages-style deployment. Import Another keeps the active map in the current tab until the next import succeeds. Use Save or Export before reloading.

See the [phase report](docs/release/UI_04_REPORT.md), [file inventory](docs/release/CHANGES_UI_04.md) and [verification instructions](docs/testing/FINAL_ACCEPTANCE.md). For a local production build run `npm run build` and `npm run preview`. The review still uses simulated contact replies. Public release remains gated.

## UI Phase 3

Run `npm run dev` after the locked install below. Open Home and choose **Reveal my code map**, or go straight to `/import/`. Try the isolated demo. Select a file and open Source Preview for compact, syntax-colored code. Use `/import/#saved` for projects saved on this origin.

See the [phase report](docs/release/UI_03_REPORT.md), [public site and source guide](docs/ui/PUBLIC_SITE.md) and [acceptance procedure](docs/testing/FINAL_ACCEPTANCE.md). The contact form runs locally with sample responses. The policy pages are drafts. This package is for private review.
Explore a repository as a dependency graph in your browser. Choose a local ZIP, import a RepoGraph snapshot, or open a labeled demo. Public GitHub import is optional. Local analysis works without a backend, accounts or an AI service.

See the [Phase 10 release notes](docs/release/RELEASE_NOTES.md) and [supported scope and limitations](docs/release/KNOWN_LIMITATIONS.md).

## UI Phase 2

The working app now uses warm charcoal and ivory themes, orange-red actions and amber highlights. Shared controls handle forms, selections, dialogs, feedback and keyboard navigation. The device theme is used until the user overrides it. See [UI Phase 2](docs/release/UI_02_REPORT.md) and the [interaction guide](docs/ui/INTERACTIONS.md).

Build and serve the review as shown below. Open `http://127.0.0.1:4173/repograph/controls/` for the isolated gallery. The production analyzer remains under `dist/`.

## UI Phase 1 history

UI 1 kept its Phase 10 entry. Its new foundation includes the identity, device-aware theme and shared type and graph styles. See the [phase report](docs/release/UI_01_REPORT.md), [brand and permissions](docs/ui/BRAND.md), [route rehearsal](docs/ui/ROUTES.md), [feature and command ledger](docs/ui/COVERAGE.md) and [source inventory](docs/release/CHANGES_UI_01.md).

After installing dependencies, use Node 24 for the release checks and the isolated review.

```sh
npm run build:review
python -m http.server 4173 --bind 127.0.0.1 --directory review-dist
```

- Open `http://127.0.0.1:4173/repograph/review/` for the screen designs. Choose ZIP advances through a fixed sample. The preview reads no actual files. Explore demo jumps to the focused graph. Review a failed ZIP opens the error study.
- Open `http://127.0.0.1:4173/repograph/` for the route rehearsal. The main action opens the **real** local app at `import/`. Use sample data in a disposable browser profile.
- Only `dist/` is the production build. The review directory is separate, local and excluded from the release archive.

## Run locally

Use npm with a recent Node 22 or 24 release. The verification environment used Node 24.24.0 and npm 11.21.3.

```sh
npm run check:dependencies
npm ci --legacy-peer-deps --ignore-scripts --no-audit
npm run dev
```

Use the URL printed by Vite. For production, run `npm run build` and serve the entire `dist/` directory from a static host. Keep the whole tree intact, including `import/index.html`, `repograph-sw.js` and `build-manifest.json`. Publication requires separate approval. The browser suites use a local static server.

## Explore a project

1. Open Limits & Privacy to set the archive and file limits or enable Strict Local-Only Mode. Default limits are 60 MiB compressed, 150 MiB expanded, 2,500 retained files and 1.5 MiB of text per file.
2. Select a ZIP. A valid file with unsupported syntax can appear alongside analyzed files. Review the Health tab for exclusions and diagnostics. Cancel stops the active import.
3. Choose a node, edge or Table View row. Inspect a file's analysis scope or jump from evidence to its source. The Files filter accepts a path, route, symbol or an evidence state like `state:inferred`. Code searches available source text. Path traces imports, dependents or undirected connections.
4. In Code, use Symbols to find a declaration and jump to its references. Open Calls to filter by confidence, inspect a call site's inputs and results, or trace a path between functions. The file inspector shows framework evidence with source locations. Reimport the original project to index older snapshots.
5. Save explicitly to retain the graph and available source in this browser. Export offers diagrams, data files, reports and portable snapshots. Source and relationship snippets are excluded by default. Review all exports before sharing because paths, names, findings and configuration can still be sensitive.
6. Reopen a saved workspace from the landing screen. Delete one project or clear saved data from settings after confirmation. Clearing saved data leaves the current in-memory session open.

## Work with saved projects

If another tab saves or removes your project, export the work in the older tab before reloading. A conflict stops the save. When a snapshot shares a local ID, review the replacement prompt carefully. An analysis-only copy can replace a workspace that includes source.

- **Saved projects** shows the last analysis, save time, file types, links and findings. Open the project or select a named view directly. Refresh to see saves from another tab.
- **Saved views** captures the graph filters, layout and selected file or edge. Save the project locally first. Give the view a name and add notes or comma-separated tags. Editing preserves the original graph settings unless you check the replacement option. Export views downloads a separate JSON record with the named views and their notes. This file is for review and has no import action.
- **Autosave view recovery for this session** keeps one local draft after 750 ms of inactivity. Wait for the saved message before leaving. Reopen the saved project and choose Saved views, then Recover view or Discard draft. Save graph changes separately, including revisions and rule changes.
- **Update ZIP** analyzes a complete replacement ZIP in the open project. Use another revision of the same repository. The current project name, ID and rules carry forward. Unchanged parser results can be reused in the current tab. Reopening a project starts with a full analysis. Review the result and choose Save to replace the local copy.
- **Limits and privacy** shows estimated storage, analysis and view downloads, project removal and damaged entries. Browser storage can be cleared or evicted. Keep the original ZIP and separate backups. Treat notes and file paths as private.
- **Offline launch** is optional. On HTTPS or localhost open Limits and privacy and enable it once while online. Bookmark Home or `import/` without query strings. Only these two documents are in the offline bundle. Use Update offline copy to check for a new build. Repair a damaged copy while online. Clearing the offline app keeps saved projects. Clearing project data keeps the offline app. Public GitHub import still needs internet access.

## Review source and plan a change

1. Select a file and choose Source Preview. Jump by line number or outline. Select the source area and use the arrow keys or Page Up and Page Down. Expand Definitions and references to follow an indexed use or return to a caller.
2. In Code choose Source text, Identifiers, Filenames or Safe regex. Try `^export\s+function` on a TypeScript project. Anchors, dot, classes, `\d`, `\w`, `\s`, `\t`, escaped punctuation and single-atom `?`, `*` and `+` are supported. Groups, alternation, empty matches and multiline matches are excluded. Search limits and incomplete results are shown in the panel.
3. Open Insights from the toolbar or command palette. In Impact, choose a file and expand a dependent to see its path and potentially affected symbols. Routes shows declarations and root selection. Components shows uses, explicit JSX props and consumers. Tests lists related candidates. These are static findings. The app does not run your project or measure coverage.
4. In Compare choose Before and After from the current graph, saved projects or local snapshot files. Only validated formats are accepted. Retaining source on both sides lets the comparator detect equal-size text changes and suggest possible moves. Treat source-inclusive exports as private. The comparison leaves the open workspace unchanged.

## Export a project

Open Export in the toolbar. File creation stays in the browser.

| Goal | Action and scope |
|---|---|
| Share a diagram | Set title, notes, canvas size, theme, background, spacing, labels and legend. Zoom affects preview only. Export SVG downloads the preview. |
| Export a detailed PNG | Choose **Export PNG** to preview a branded dependency map. Select 4K, 8K, 12K or 16K on the long edge. Check labels at 100%, then choose **Download PNG**. See the [PNG guide](docs/features/PNG_EXPORT.md). |
| Embed a flowchart | Pick one of four Mermaid directions. Copy or download the .mmd file. Read the omission summary. |
| Work in a spreadsheet | Edge Inventory downloads CSV. Like SVG and Mermaid, it uses filtered file links before group folding. |
| Review a project | Architecture Doc generates Markdown for the full project. Preview print / PDF uses the selected diagram and full-project findings. Use A4 portrait at 100 percent scale with browser headers off. |
| Reopen or compare | Download .repograph for a validated portable archive or JSON for the established graph format. Reopen either from the landing screen or choose it in Insights, Compare. |

Source is off by default. Include source applies to the next snapshot request only. Enable it only when all retained text may be shared. Snapshot files are unencrypted. An analysis-only copy still contains paths, identifiers and configuration. A source-bearing snapshot cannot restore files excluded during import. Use the original ZIP for reanalysis. See [format details and limits](docs/contracts/FORMATS.md).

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

Babel parses JavaScript, JSX, TypeScript and TSX. Lezer parses Python, Java and Go. Static scanners cover 65 additional languages. See the [capability matrix](docs/architecture/LANGUAGE_CAPABILITIES.md) for supported constructs, framework APIs and limitations. Other formats may contribute metadata, source text or configuration. Static references do not establish runtime execution. Package conditions, custom loaders and runtime-generated paths can prevent resolution. The scanner finds selected credential patterns only.

Use a modern browser supporting streams and raw DEFLATE for compressed ZIPs. IndexedDB is needed to save. Built-in samples are isolated from imported projects. Public import sends repository identifiers and requested public file paths to GitHub and may fail due to request limits or CORS. For private repositories, use a local ZIP.

## Privacy and diagnostics

In Limits and privacy, open Requests and storage to see what each optional action sends. Strict Local-Only Mode blocks public import, external links and manual offline downloads. The browser can still contact the app host for navigation and checks on an installed worker. Clear the offline cache to unregister it.

The local scanner flags possible credentials under Health. Add one relative file or folder per line under Scanner exclusions, for example `fixtures/`. This preference applies across projects on the next analysis. The parser uses masked text for recognized candidates, which can change static results. The scanner can miss credentials or flag examples. Explicit Save and exports with source retain the original text. Check all project metadata before sharing.

Use Tab to skip to graph controls and choose Table View. Move through explorer tabs with arrow keys, Home or End. Escape closes dialogs and returns to the initiating control where available.

Open Diagnostics in the workspace to inspect timings. Reopen it after a search, save or file download to refresh. Select Review diagnostics, read the JSON and check the approval box before downloading. Cancel discards that review. A limited report is also available in settings after a failed import. No report is sent automatically.

## Phase 9 workflows

- Choose Commands on the landing screen or Jump in a project. Press Ctrl or Cmd + K outside editors and dialogs. Type / to see context shortcuts, use arrows to choose and Enter to run. Try /zip, /settings, /analysis, /search, /profiles, /decisions, /design, /extensions and /export. Disable the key binding in Settings if another tool needs it.
- Follow the three-step guide or choose Skip guide. Restart guide returns to step one. Try isolated demo opens a separate sample with a DEMO badge. Only an explicit Save keeps that workspace. Import Another returns to your projects.
- In Limits and privacy, choose a theme or Follow system, interface size, graph density, default layout and motion. Reset personalization keeps your analysis limits and local-only choice. Reset first-use guide is separate.
- In Insights, open Profiles to choose a folder, thresholds and pattern families. Run profile checks existing evidence. Save profile retains a local preset. Imported JSON opens a draft for review.
- Save your project, then open Insights and Decisions to attach a Markdown decision or note to a module, a named view or both. Search and edit entries, choose No module or No saved view to unlink, and export one entry when you want a file.
- In Insights, choose Design system to find JSX components by definition, consumer, local alias or owner. Select a candidate to inspect uses, source locations and static prop names. Unassigned sites and framework declarations are listed separately.
- Insights and Extensions lists the [reviewed, build-time adapters](docs/architecture/EXTENSIONS.md). Apply an overlay to see labels on the graph or in Table View. No runtime plugin installer is exposed.

See the [local workflows guide](docs/architecture/WORKFLOWS.md), [contributor guide](CONTRIBUTING.md) and [governance policy](docs/community/GOVERNANCE.md).

## Project records

- [Phase 10 verification](docs/release/PHASE_10_REPORT.md), [file inventory](docs/release/CHANGES_10.md) and [full QA setup](docs/testing/FINAL_ACCEPTANCE.md)
- [Phase 9 verification](docs/release/PHASE_09_REPORT.md) and [file inventory](docs/release/CHANGES_09.md)

- [Phase 8 verification](docs/release/PHASE_08_REPORT.md) and [file inventory](docs/release/CHANGES_08.md)
- [Dependency review](docs/dependencies/REVIEW.md), [benchmark results](docs/testing/PERFORMANCE_BENCHMARKS.md) and [keyboard checks](docs/testing/MANUAL_QA.md)

- [Phase 7 verification](docs/release/PHASE_07_REPORT.md) and [file inventory](docs/release/CHANGES_07.md)
- [Phase 6.1 verification](docs/release/PHASE_06_1_REPORT.md) and [file inventory](docs/release/CHANGES_06_1.md)
- [Phase 6 verification](docs/release/PHASE_06_REPORT.md) and [file inventory](docs/release/CHANGES_06.md)
- [Phase 5 verification](docs/release/PHASE_05_REPORT.md) and [file inventory](docs/release/CHANGES_05.md)
- [Phase 4 verification](docs/release/PHASE_04_REPORT.md) and [file inventory](docs/release/CHANGES_04.md)
- [Phase 3 verification](docs/release/PHASE_03_REPORT.md) and [file inventory](docs/release/CHANGES_03.md)
- [Phase 2 verification](docs/release/PHASE_02_REPORT.md) and [file inventory](docs/release/CHANGES_02.md)
- [Phase 1 verification](docs/release/PHASE_01_REPORT.md) and [changelog](CHANGELOG.md)
- [Feature status](docs/features/PHASE_STATUS.md) and [feature documents](docs/features/FEATURE_INDEX.md)
- [Architecture](docs/architecture/SYSTEM_OVERVIEW.md), [security and privacy](docs/architecture/SECURITY_AND_PRIVACY.md) and [performance](docs/architecture/PERFORMANCE.md)
- [Testing](docs/testing/TEST_STRATEGY.md), [contributing](CONTRIBUTING.md) and [release process](docs/release/RELEASE_PROCESS.md)

This release includes all 70 features and Phase 6.1 high-resolution PNG export. The owner has not selected a redistribution license.
