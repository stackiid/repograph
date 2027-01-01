# RepoGraph

### Refine 6 - contact and GitHub checks

Use **Contact** to ask Ubaid a question, request support or permission, suggest a feature, or report an issue. **Send message** submits only the fields you enter and your selected topic. Use direct email for sensitive reports. See [privacy and storage](docs/PRIVACY_AND_STORAGE.md).

The release checks handle GitHub template filenames retained in lowercase by older checkouts. See [release verification](docs/RELEASE.md#github-template-filenames) for the exact workflow and case repair.

### Refine 5 - tracing connections

In **Graph** and **Folders**, follow each arrow from the right edge of a file to the left edge of its dependency. Dotted branches connect a folder to its contents. A crossing doesn't join two paths. Select an arrow to see its evidence. [Workspace guide](docs/WORKSPACE.md#folders)

### Refine 4 - open a project and read the map

Choose **Open folder** or **Local ZIP > Choose ZIP file**. The local ZIP limit is **1 GB** by default. Older browser profiles using the 60 MiB default migrate automatically. Public pages include Home in their navigation.

For a large project, start with **Export > Export PNG**, Layered flow and Fit to graph. Check the file names at **100%**. For a closer read, **Download detail PNGs** creates path-ordered 4K pages with a link index. [Read about scope and privacy](docs/EXPORT_FORMATS.md#png-artwork).

### Refine 3 - explore a project one folder at a time

Standard can open public GitHub repositories again. Choose **Import > GitHub**, enter a repository URL, a branch URL or `owner/repository` and select **Analyze Public Repo**. Only that action starts fetching. Use Local ZIP for large projects or when GitHub limits requests. Strict Local-Only Mode disables this feature. Private omits it.

The full **Graph** still opens first. Choose **Folders** to start with just the root. Click a folder to expand it, then follow a dotted branch to a child folder or file. Click the open folder again to collapse its branch. Arrows are real file dependencies. Select a file and choose **Reveal links** to open paths to hidden neighbors. **Table** and **Source** remain available alongside both maps.

### Refine 2 - workspace navigation

Open **Insights** and choose **Risk map**, **Cycles**, **Metrics**, **Findings** or **Rules**. The left arrow returns to the previous Insights view. The cross closes the review. **Diagnostics** separates analysis stages from recent actions, with a chance to check the report before downloading it.

The source reader keeps up to 3,000 lines on one page. Enter a line number to jump across pages. The [workspace guide](docs/WORKSPACE.md) explains the controls. This update retains the Defeat 05 analysis engine, saved graph format and local-only production builds.

### Defeat 05 - local code and change review

Open Private directly from disk, or serve the Standard tree on a trusted local origin. Analyze a copy of a folder, ZIP or saved map. Inspect a file, choose **Insights > Review changes** and select a base. Impact shows static use sites. Gaps explains what remains uncertain. No project installation or execution is required.

The analyzer now separates same-named writes in different JS/TS scopes. An alias can preserve the original binding. In packages declaring Vite with one local config, supported worker resource imports are inferred file links. No code inside a worker is presumed to run. A map without source keeps its original evidence. Reopen the original input to apply the revised analysis.

Use the final handoff for measured results and release restrictions. The following dated entries describe prior checks.

### Defeat 04 - verify evidence before sharing

Open Insights > Review changes. Choose a base and candidate and compare them. Open Impact to trace a changed function back to a source line. A conditional invocation can be skipped at runtime. An immutable alias has a separate assignment and call location. In Tests, inspect the assertions before relying on a line hit. Replace a coverage trace and rerun the review. A changed line number or count marks the affected decision Stale. Use Filter evidence > Decision status, revisit the source and decide again. Reopen Preview review to see the current redacted report.

Use local ZIPs, folders and snapshots in both editions. Standard also supports an optional public GitHub import. Symbol support is strongest for JavaScript, TypeScript, Python, Java and Go. File recognition across 70 profiles does not imply equal binding or framework analysis. No independent comparative victory has been established.

**Trace a dependency from the architecture map to the line that created it.**

RepoGraph turns a repository into a searchable file graph in your browser. Before changing a module, you can see which files import it, follow a dependency cycle, check the evidence for each link and identify tests worth reviewing. Start with a local folder, a ZIP, an existing map.

### Defeat 3 - review a change

In **Insights** open **Review changes**. Choose a base and a candidate. Inspect the two scopes, then compare. Follow a removed export back to its old consumers, check new cycles and look at the tests associated with a change. Use [the walkthrough](docs/WORKSPACE.md#review-changes) with Pulse Commerce before trying your own revisions.

A patch can narrow the question. A second map supplies the comparison. An LCOV trace can show lines hit during a run. Only reading the test will tell you which outcome it checks. The checklist lasts until you leave Insights. [Review exchange](docs/EXPORT_FORMATS.md#local-review-exchange) covers sanitized handoff and optional location matching.

### Work from a local folder

On Import choose **Open folder**, **Local ZIP > Choose ZIP file** or **Try demo**. Review the folder totals, exclusions and limits before reading text. A native directory stays connected in this tab only. With a file list, reselect the same directory after making edits. ZIP remains available without either browser API.

Select a file with Jump, choose Neighborhood and inspect its imports. Edit the original outside RepoGraph, then **Refresh folder**. Inspect **Changes** for additions, removals from scope and likely moves. A stale warning means the last successful map is still displayed. Review the [workflow](docs/WORKSPACE.md) and [privacy limits](docs/PRIVACY_AND_STORAGE.md) before using live data.

### Private review

Extract the Private package and open `RepoGraph-Private/index.html` directly in Chromium. No server or installation is needed. The Standard package retains the public pages and local import. Build them separately using `npm run build:private` and `npm run build`.

1. Choose a local ZIP. Select an arrow or a table relationship and open **Why this link?**. Follow **Read line** to inspect available source. Evidence explains a static match. A missing match can reflect incomplete inputs.
2. In **Evidence**, choose **Value links only** to hide type-only and unknown statements in the map and table. Project-wide metrics still use the complete analysis.
3. To share counts, open **Export** and preview **Redacted report**. Ordinary snapshots still identify files. Alias pairs can disclose project structure.
4. To end a session, open **Settings** and choose **Close and forget this session**. Saved copies, settings and downloads require separate removal.

See [privacy and storage](docs/PRIVACY_AND_STORAGE.md) for scope and [verification](docs/TESTING.md) for offline checks.

[Repository](https://github.com/stackiid/repograph) · [Project website](https://stackiid.github.io/repograph/) · [Language reference](docs/LANGUAGES.md) · [Release history](CHANGELOG.md)

**Refine-1** brings on-demand inspection, direct Settings access and searchable file and link lists to smaller screens. Theme changes fade across the site and workspace. [Review the phone controls](docs/WORKSPACE.md#on-a-phone-or-tablet).

RepoGraph recognizes **120 technologies** across projects using 70 supported languages. The catalog contains 63 frameworks and 57 libraries. Each has a distinct local icon. Browse [Python](docs/LANGUAGES.md#python-frameworks), [JavaScript and TypeScript](docs/LANGUAGES.md#javascript-frameworks) or the [30 additional profiles](docs/LANGUAGES.md#other-languages) for Java, Kotlin, C#, PHP, Ruby, Go, Rust, Swift, Dart, C, C++ and R.

Open **Insights > Technologies > Other languages**, then select Spring Boot. Use **Show files on map** to isolate the service. Search `tech:spring-boot evidence:usage` to locate an annotation or a supported call. Inspect `tech:spring-boot evidence:declared` separately to see what its build file requests. Package evidence stays separate from file dependencies.

To trace a request, open **Insights > Technologies** and choose **JS and TS**. Search for Axios, expand the client scope and choose **Show files on map**. In Explorer, try `tech:axios evidence:usage` to find requests. Switch to `lang:python tech:fastapi evidence:usage` to find API handlers. Inspect the line in each file. Sharing a repository does not establish a network connection between the services.

Local ZIP import and Update ZIP accept up to **1,000,000,000 bytes**. A saved lower limit still applies until you select **Use 1 GB for local ZIPs** in Settings. [Check the separate analysis budgets](docs/PRIVACY_AND_STORAGE.md) before reviewing a partial project.

RepoGraph is [source-available](LICENSE.md). Written permission is required for reuse of original material, subject to existing rights.

## Contents

- [Try a code map](#try-a-code-map)
- [Local development](#local-development)
- [Import and recovery](#import-and-recovery)
- [Language and framework coverage](#language-and-framework-coverage)
- [Explore the workspace](#explore-the-workspace)
- [Assess a change](#assess-a-change)
- [Save and update a project](#save-and-update-a-project)
- [Export a map or report](#export-a-map-or-report)
- [Architecture](#architecture)
- [Privacy and security](#privacy-and-security)
- [Verification](#verification)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Documentation](#documentation)
- [Maintainer and permissions](#maintainer-and-permissions)

## Try a code map

Extract the compiled preview and open its `index.html`. If you have the source ZIP, follow [Local development](#local-development) first.

1. On Home, choose **Reveal my code map**, then **Try isolated demo**.
2. Open **Files** and select `src/App.tsx` in Pulse Commerce.
3. Under **Used by**, open the import from `src/main.tsx` at line 3. The read-only preview highlights the statement.
4. Return to `App.tsx`. Under **Uses**, inspect the link to `src/components/layout/TopNav.tsx`. The project resolves the `@/` prefix through its TypeScript configuration.
5. Open **Insights** to review the impact of a change. Switch to **Table** for a list of the same files.

The arrow points from the importing file to the dependency. Here are three actual files in the [bundled example](src/core/demo/sampleProjects.ts).

```mermaid
flowchart LR
    Main["src/main.tsx"] -->|"imports App at line 3"| App["src/App.tsx"]
    App -->|"imports TopNav"| Nav["TopNav.tsx"]
    App -->|"imports CheckoutPage"| Checkout["CheckoutPage.tsx"]
```

The statement behind the first arrow is ordinary TypeScript.

```tsx
import { App } from "./App";
```

This direction matters. To see what could be affected by changing `TopNav.tsx`, follow incoming links back through `App.tsx` toward `main.tsx`. The source statement proves a static relationship. Whether a route renders during a particular session is a separate question.

## Local development

Use Node.js 24 and npm 11 to match the project's verification environment. Python 3.12 is used for release checks. The browser app needs no database server, sign-in, API token or application `.env` file.

From an authorized checkout or the extracted `RepoGraph` directory containing [package.json](package.json), run the same dependency policy and installation steps used by CI.

```sh
npm run check:dependencies
npm ci --legacy-peer-deps --ignore-scripts --no-audit
npm ls --all
npm run dev
```

Open the address printed by Vite. The root displays Home. Use `/coverage/` for the technology reference or `/import/` for direct access. Keep the development server running while you work.

To inspect the static output locally, stop the development server and run the following commands.

```sh
npm run build
npm run preview
```

Preview serves the generated `dist` directory. Opening the source tree's unbuilt HTML directly bypasses Vite and the page generator. Keep separate browser origins in mind when moving between development, preview and hosted builds.

## Import and recovery

| Source | What happens | Useful boundary |
|---|---|---|
| Local ZIP | RepoGraph validates the archive and analyzes eligible files locally. | Default limits are 1 GB compressed, 150 MiB of retained input, 2,500 retained files and 1.5 MiB per text file. |
| Snapshot | Open a graph JSON file or a `.repograph` bundle. | A source-free snapshot can display stored evidence but cannot restore missing text. |
| Saved | Reopen a validated workspace in this browser profile. | Bookmarks point to the local project list. Other devices do not receive a copy. |
| Demos | Explore Pulse Commerce or Telemetry without supplying a repository. | These are synthetic fixtures for learning the interface. |

```mermaid
flowchart LR
    Local["Local ZIP"] --> Read["Check archive"]
    Folder["Folder files"] --> Read
    Read --> Analyze["Analyze files"] --> Open["Open workspace"]
    Stored["Saved project or snapshot"] --> Validate["Validate stored graph"] --> Open
```

The guide follows the active import method. Returning users with a local project can open Saved directly at `/import/#saved`. ZIP, public GitHub and saved maps show five seconds of tips before the graph appears. Use the wand for replay.

Check the retained and excluded counts after each import. A listed file can have metadata without a readable source body. If a graph looks incomplete, inspect **Diagnostics** before increasing resource limits.

## Language and framework coverage

Use **Coverage** in the public navigation or footer, the book icon on Import, or **More > Coverage** in the workspace. The app opens the reference in a separate tab so you can keep the graph selected. The [Markdown catalog](docs/LANGUAGES.md) contains the same ordered tables.

| Analysis method | Scope |
|---|---|
| Babel | JavaScript and TypeScript, including JSX and TSX |
| Lezer | Python, Java and Go |
| Language-specific static rules | 65 further profiles covering selected declarations, imports, includes and references |
| Other reading support | HTML, CSS, JSON and Markdown highlighting when source text is available |

The **70 profiles** can coexist in the same project. Try `.v` to compare V with Verilog, `.h` to inspect C, C++ and Objective-C candidates, or `CMakeLists.txt` for a build file. A suffix alone can be ambiguous. The detector also uses selected filenames, source signatures and interpreter headers.

Each technology has a distinct bundled icon. Try a project with `from fastapi import FastAPI` and a separate service with `import pandas as pd`. Look for the correct scope, API location, distribution name and import alias. A dependency with only a lock entry is labeled separately.

The Babel adapter follows supported imports, aliases, requires, re-exports, type references and API calls in JavaScript and TypeScript. It reads supported Vue and Svelte script blocks and Astro frontmatter. Full templates, generated modules and arbitrary runtime resolution remain outside its scope. The original ten JavaScript evidence groups still show routes, hooks, services and stores. A declared dependency alone cannot prove that its API was used.

```mermaid
flowchart LR
    File["Eligible file"] --> Match{"Known profile?"}
    Match -->|Yes| Parse["Read syntax or static rules"]
    Parse --> Find{"Unique local target?"}
    Find -->|Yes| Edge["Link with evidence"]
    Find -->|No| Reason["Keep unresolved reason"]
    Match -->|No| Inventory["Keep available metadata"]
```

Multiple statements between one ordered pair of files can support a single edge. Computed paths, reflection, generated code, external packages and ambiguous names can leave links unresolved. Review a finding's location and confidence before relying on it.

## Explore the workspace

| Task | Where to start |
|---|---|
| Locate a module | Use Files for the indented repository tree or Jump with Ctrl K or Command K. Try `lang:python` in the Explorer. |
| Read a connection | Select a file to emphasize related edges. Follow **Uses** to dependencies or **Used by** to importers. Open evidence for the relevant line. |
| Navigate a dense map | Use the pan arrows, zoom, Fit and Center. A dot marks a branch on an outgoing stem. A crossing alone does not join paths. |
| Change perspective | Switch between Layered flow, Folder clusters, Radial hubs, Circular and Dependency tree. Expand groups or focus on a neighborhood. |
| Compare code and structure | Move between Graph, Table and Source. Review symbols and calls when indexed. Source access depends on retained text. |
| Adjust interaction | Use the gear below Health for theme, size, motion, density, limits, scanning and other preferences. Use the wand to replay the graph entrance. |

On small screens, the bottom bar offers Files, Search, Inspect, Settings and More. Tap a file or connection to highlight it, then tap Inspect to open details. On larger screens, resize or collapse the side panes. The table offers a keyboard-accessible alternative to visually tracing a dense diagram. See [workspace controls](docs/WORKSPACE.md) and [all command aliases](docs/COMMANDS_AND_COVERAGE.md).

## Assess a change

Select a file and start with the Insights overview. Investigate the incoming dependency chain, candidate tests and any cycle containing the file. Compare the finding with the linked source before planning the change.

```mermaid
flowchart LR
    Target["Chosen module"] --> Reverse["Follow incoming edges"]
    Reverse --> Direct["Direct importers"]
    Direct --> Indirect["Further dependents"]
    Direct --> Review["Review evidence and tests"]
    Indirect --> Review
```

The full Impact view follows reachable dependents beyond the inspector's bounded summary. It can include inferred links. A suggested test identifies a possible association. Run the test suite to measure coverage. Check for unresolved local imports that could hide additional users.

**Architecture health** reports cycle groups, depth, coupling, cohesion, review candidates and rule findings. Use a layer or package preset to preview a dependency policy. Review the affected edges, apply the policy and save if you want it retained locally. The [analysis guide](docs/ANALYSIS.md) explains the formulas, exclusions and false positives.

**Insights** also supports project comparisons, routes, components, profiles, design-system evidence and a local decision journal. A named view preserves how you looked at the project. An authored decision explains why you chose a change.

## Save and update a project

**Save** opens a retention choice. **Save map only** omits source bodies and code snippets. **Save map with source** can retain original text, including masked matches, in IndexedDB. The database is `repograph_local_db` and the object store is `workspaces`. Storage is scoped to the browser profile and origin. A browser reset, storage eviction or change of host can make saved projects unavailable.

```mermaid
flowchart LR
    Active["Active graph"] --> Save["Save locally"]
    Save --> Saved["IndexedDB workspace"]
    Saved --> Reopen["Reopen and validate"]
    Reopen --> Update["Update ZIP"]
    Update --> Review["Review changed graph"]
    Review --> Save
```

Use **Update ZIP** with a complete replacement archive. Eligible parser results can be reused, while resolution and graph metrics reflect the new project. The update retains the workspace identity and applied architecture rules. If another tab changed the saved revision, preserve your unsaved work before choosing which copy to keep.

Export a portable snapshot before moving to another device. Keep the original source repository and any separately exported decisions or profiles. Browser storage is not an encrypted backup.

## Export a map or report

```mermaid
flowchart LR
    Export["Export"] --> Picture["Share a visual"]
    Export --> Evidence["Review evidence"]
    Export --> Restore["Reopen later"]
    Picture --> Images["PNG, SVG or print"]
    Evidence --> Text["Mermaid, CSV or Markdown"]
    Restore --> Map["JSON or .repograph"]
```

- **PNG** starts with the entire project at 8K on the long edge. For a smaller view choose **Selected part**, begin with a selected file and its direct neighbors or use the filtered graph, then check individual files. Preview the scope, labels and legend. PNG excludes source text. A raster image still has finite resolution.
- **SVG** keeps diagram geometry scalable. **Mermaid** exports a bounded subset. **Print** prepares a technical report that can be saved as PDF where the browser supports it.
- **CSV** exposes relationship data. **Markdown** provides an architecture report. Review their paths, symbols and notes before sharing.
- **JSON** and **.repograph** support reopening. Source is excluded by default. Enabling source applies to a single snapshot request. Files are unencrypted.

See the [format reference](docs/EXPORT_FORMATS.md) for graph schema 1.7.0, bundle version 1, historical migrations and per-format limits.

## Architecture

RepoGraph is a static site with a React browser application. Vite produces the public documents and a self-contained Import application. The static host serves these files. The browser performs repository analysis, persistence and export.

```mermaid
flowchart LR
    UI["Import and workspace"] --> Worker["Analysis worker"]
    Worker --> Core["Parsers and resolution"]
    Core --> Graph["Validated project graph"]
    Graph --> Views["Graph, table and source"]
    Graph --> Reports["Insights and exports"]
```

The analysis coordinator supports cancellation and local fallback. Additional workers handle file operations, comparison and connection routing. Smaller maps use React Flow elements. At 200 visible nodes or 500 visible links the large-map renderer uses a canvas overview and a zoom-dependent detail view. A layout change alters the presentation while preserving the graph. See [performance and capacity](docs/PERFORMANCE.md).

### Project structure

| Path | Responsibility |
|---|---|
| [vite.config.ts](vite.config.ts) and [index.html](index.html) | Build plugins, local assets, notices and application entry template |
| [site/build.mjs](site/build.mjs) and [site/settings.mjs](site/settings.mjs) | Public site generation, navigation routes, metadata and file manifest |
| [site/catalog/records.ts](site/catalog/records.ts) | Build-time coverage records shared with the analyzer and Import guide |
| [src/main.tsx](src/main.tsx) and [src/app/App.tsx](src/app/App.tsx) | React root, active graph, workspace layout and feature composition |
| [src/core/analysis/analyzeProject.ts](src/core/analysis/analyzeProject.ts) | Archive-to-graph pipeline and validation |
| [src/workers/analyzeInBrowser.ts](src/workers/analyzeInBrowser.ts) | Worker lifecycle and fallback |
| [src/features/project-import/useProjectImport.ts](src/features/project-import/useProjectImport.ts) | Import lifecycle, progress and recovery |
| [src/shared/ui/LanguageIcon.tsx](src/shared/ui/LanguageIcon.tsx) | Shared language marks and fallback badges |
| [tests/architecture.mjs](tests/architecture.mjs) | Layer boundaries and import-cycle checks |
| [.github/workflows/deploy.yml](.github/workflows/deploy.yml) | Continuous verification and gated GitHub Pages deployment |

The application uses React 19, TypeScript, Vite 7, Tailwind CSS, Motion, React Flow, JSZip, Babel, Lezer and Font Awesome Free. Inter and JetBrains Mono are served from local assets. Vitest, Python and Playwright support verification. Exact package versions and notices are in the [lockfile](package-lock.json) and [dependency inventory](docs/DEPENDENCIES.md).

## Privacy and security

Local ZIP and snapshot analysis runs in the browser. The application reads supplied source as data. It does not install the imported project's dependencies or run its programs. Public GitHub import is exclusive to Standard. See [network details](docs/PRIVACY_AND_STORAGE.md).

Normal page loads, an installed service worker and external links can still involve network requests. Analytics is disabled. Coverage searches run locally. The Contact page validates the topic, reply email, subject, message and relevant details, with an optional name and a honeypot. Submitting the form sends these details to an external delivery service. Project files are never attached. Private has no contact form.

Source masking can miss credentials or flag harmless strings. Remove secrets before import. Review filenames, notes, configuration and symbols even on source-free exports. Read [Security](SECURITY.md) for private reporting and [privacy and storage](docs/PRIVACY_AND_STORAGE.md) for data boundaries.

## Verification

After installing the project dependencies, use Python 3.12 and run the local checks.

```sh
npm run verify
```

This checks locked packages, TypeScript, lint rules, Vitest, graph schemas, module boundaries, the production build, routes, assets, packaging and documentation. The full browser run needs additional QA dependencies. Follow [Testing](docs/TESTING.md) before running `npm run ci` or `npm run benchmark`.

| Script | Purpose |
|---|---|
| `npm test` | Run Vitest once |
| `npm run typecheck` and `npm run lint` | Check TypeScript and repository AST rules |
| `npm run build:review` | Stage the site and component gallery locally |
| `npm run check:pages` | Check the built site and its coverage tables |
| `npm run check:docs` | Validate command coverage, source paths, links and documentation structure |
| `npm run test:release` | Render README diagrams and exercise the staged browser suites |
| `npm run package:source -- ../RepoGraph_Major_4.3.zip` | Create a verified source archive at an unused path |

## Deployment

The configured GitHub Pages base is `https://stackiid.github.io/repograph/`. The static build includes route-specific titles and descriptions, canonical URLs where applicable, Open Graph and social preview metadata, icons, a sitemap, robots directives and a custom 404 page. Import and the workspace stay outside the sitemap. The policy and Contact pages are excluded from indexing.

The workflow verifies pushes and pull requests targeting `main`. Upload and deployment additionally require a manual dispatch on `main` and the repository variable `REPOGRAPH_PUBLIC_RELEASE` set to `approved`. Keep the build private until release approval. Publish only a matching full `dist` build. The optional offline worker verifies Home and Import. The extracted preview contains the other pages for disconnected reading.

## Troubleshooting

| Symptom | First check |
|---|---|
| Import rejects a ZIP | Repack without encryption or unsafe paths. Check compressed and expanded size, file count and per-file limits independently. |
| A dependency is missing | Clear filters and inspect Diagnostics, language support, aliases and ambiguous declarations. |
| The map looks crowded | Select a file, focus its neighbors or open Table. Export the selected part for a readable handout. |
| Source is unavailable | Check whether the import retained text or the snapshot omitted source. Reanalyze the original repository. |
| Saved projects disappeared | Check the exact host, protocol, port and browser profile. Restore a trusted export before clearing storage. |
| An old interface persists | Check the served build and installed offline copy. Back up work, then use the offline update or repair controls. |

## Documentation

| For | Guides |
|---|---|
| First use | [Getting started](docs/GETTING_STARTED.md), [Workspace](docs/WORKSPACE.md), [Commands and feature coverage](docs/COMMANDS_AND_COVERAGE.md) |
| Reviewing findings | [Language profiles](docs/LANGUAGES.md), [Analysis and rules](docs/ANALYSIS.md), [Feature reference](docs/FEATURES.md) |
| Moving data | [Export formats](docs/EXPORT_FORMATS.md), [Privacy and storage](docs/PRIVACY_AND_STORAGE.md) |
| Engineering | [Architecture](docs/ARCHITECTURE.md), [Performance](docs/PERFORMANCE.md), [Testing](docs/TESTING.md), [Release and rollback](docs/RELEASE.md) |
| Dependencies | [Locked inventory](docs/DEPENDENCIES.md), [Third-party notices](docs/THIRD_PARTY_NOTICES.md) |

## Maintainer and permissions

[Ubaid Ahmad](https://stackiid.github.io/portfolio/) built RepoGraph after using Obsidian's graph view and wondering what the same connections would reveal about files in a codebase. For a reproducible issue or proposal, see [Contributing](CONTRIBUTING.md) and [Governance](GOVERNANCE.md).

**RepoGraph is source-available.** Copying or duplicating original RepoGraph code, interface designs, artwork, branding or the logo without prior written permission from Ubaid Ahmad is strictly prohibited, except where existing rights or applicable law permit it. See [License](LICENSE.md) and request permission by [email](mailto:iubaidahmad303@gmail.com). Third-party assets and dependencies retain their respective terms.
