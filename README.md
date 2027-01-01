# RepoGraph

[`70 languages`](docs/LANGUAGES.md) [`120 technologies`](docs/LANGUAGES.md) [`Browser analysis`](docs/ARCHITECTURE.md) [`Node 24`](docs/TESTING.md) [`Source available`](LICENCE)

**What depends on this file?** RepoGraph draws a dependency map from your source tree. Pick a file, follow an incoming arrow to a caller and open the line that explains the connection. Use it to plan a change, trace an unfamiliar request path or check a dependency cycle during review.

[Open RepoGraph](https://stackiid.github.io/repograph/) · [Try a demo](https://stackiid.github.io/repograph/import/) · [Coverage](https://stackiid.github.io/repograph/coverage/) · [Repository](https://github.com/stackiid/repograph)

Local analysis runs in your browser. You can inspect a project without installing its dependencies, running its build or uploading its source.

## Contents

[First map](#first-map) · [Workspace](#workspace) · [Engine](#engine) · [Local setup](#local-setup) · [Verification](#verification) · [Publishing](#publishing) · [Guide index](#guide-index) · [Origin](#origin) · [Permissions](#permissions)

## First map

1. Open **Import**, select **Demos** and choose **Pulse Commerce**.
2. Use **Jump** to find `cartEngine.ts`. In the inspector, look under **Used by** and open `useCart.ts`.
3. Select the connection between the two files. Open the evidence in **Source** to see the import.

```ts
import { computeCartTotals, type CartLine } from "@/services/cartEngine";
```

4. Follow the incoming links to `useCart.ts`. Both the checkout page and the navigation bar rely on that hook. If you change cart totals, check the small counter in the header as well as the checkout screen.

An arrow points from the file that uses something to the file it uses. A statement can establish a dependency even if a particular user journey never runs that code.

## Workspace

| View | Use it when | Try this |
| --- | --- | --- |
| Graph | You need the shape of the project | Select a hub, focus its neighbors and inspect an incoming link. |
| Folders | You know the directory but have hundreds of files | Expand one branch. Dotted folder links show containment. |
| Table | You need a list you can navigate by keyboard | Compare incoming and outgoing counts, then open individual relationships. |
| Source | You want the reason for an arrow | Jump to a line and check the definitions and references there. |

On phones, tap a file or a link and choose **Inspect** when you want details. Use **Insights** to check change impact, risk signals and cycles. A filter changes what you see. It leaves project-wide metrics intact.

### What can I open?

| Input | Scope |
| --- | --- |
| Folder or ZIP | Files you choose on this device. The default ZIP ceiling is 1 GB. Source retention and file limits apply separately. |
| Public GitHub project | Standard edition only. An explicit request fetches the selected repository and eligible files from GitHub. |
| JSON or `.repograph` | A validated snapshot. Source preview depends on what the author included. |
| Saved project | A copy saved in the current browser profile and site. |
| Demo | Bundled examples you can explore without a repository. |

The catalog covers 70 language profiles and 120 framework and library signatures. Profiles differ in what they can resolve. Read [language support](docs/LANGUAGES.md) before interpreting an empty map. Dynamic imports, generated code and custom build rules can leave gaps.

## Engine

RepoGraph uses React and TypeScript for the workspace, React Flow for the map, Babel and Lezer for syntax, and JSZip for archive handling. Vite builds the application. The static site and its search metadata are generated from local modules. Follow one project through the seven diagrams below.

### 1. From a project to an inventory

Local files and remote public files converge on an inventory. A saved graph can take a shorter path through validation. Import failures leave the current workspace available for another attempt.

```mermaid
flowchart LR
  A["Folder"] --> D["Path checks"]
  B["ZIP"] --> C["Archive limits"]
  C --> D
  G["Public GitHub"] --> H["Tree and file limits"]
  H --> D
  D --> E["Eligible files"]
  D --> F["Exclusion record"]
  I["Snapshot or save"] --> J["Validate graph"]
  J --> K["Restore workspace"]
```

### 2. Parsing a mixed repository

The engine chooses an adapter for each file. A recognized extension, a syntax tree and a resolved local dependency answer different questions.

```mermaid
flowchart LR
  A["Inventory"] --> B{"Readable text?"}
  B -->|No| C["Metadata"]
  B -->|Yes| D["Language adapter"]
  D --> E["Syntax tree"]
  D --> F["Pattern scan"]
  E --> G["Statements and symbols"]
  F --> G
  A --> H["Manifest evidence"]
  H --> I["Technology catalog"]
  D --> I
```

### 3. Resolving a reference

A local target needs evidence. Several statements can point to the same pair of files. The inspector keeps their individual locations even when you see a single arrow.

```mermaid
flowchart LR
  A["Import site"] --> B["Resolver"]
  C["Inventory paths"] --> B
  D["Alias settings"] --> B
  B --> E{"Local target?"}
  E -->|One| F["Directed file pair"]
  E -->|Several| G["Ambiguous"]
  E -->|Missing| H["Unresolved"]
  B --> I["External package"]
  F --> J["Evidence list"]
```

### 4. Measuring the graph

RepoGraph computes metrics on the validated relationships before applying view filters. A high count suggests where to investigate. Check the actual imports before making a design decision.

```mermaid
flowchart LR
  A["Directed pairs"] --> B["Outgoing index"]
  A --> C["Incoming index"]
  B --> D["Strong components"]
  C --> D
  D --> E["Cycle groups"]
  B --> F["Entry traversal"]
  F --> G["Depth"]
  C --> H["Dependent traversal"]
  H --> I["Change impact"]
  E --> J["Architecture health"]
  G --> J
```

### 5. Drawing a map

Graph and Folders present different levels of detail over the same analysis. The table provides a second way to reach a relationship when a drawing is crowded.

```mermaid
flowchart LR
  A["Project graph"] --> B["Active filters"]
  B --> C["Graph nodes"]
  B --> D["Expanded folders"]
  C --> E["Layout"]
  D --> E
  E --> F["Routed connections"]
  B --> G["Table rows"]
  G --> H["Selection"]
  A --> I["Evidence index"]
  I --> J["Inspector"]
  H --> J
```

### 6. Reviewing a change

Start with the file you plan to edit. Incoming paths reveal other places to check. When two revisions are available, compare them to separate a new dependency from one that was already present.

```mermaid
flowchart LR
  A["Current graph"] --> B["Selected file"]
  B --> C["Direct dependents"]
  C --> D["Wider impact"]
  B --> E["Evidence sites"]
  E --> F["Source lines"]
  A --> G["Comparison"]
  H["Other revision"] --> G
  G --> I["Changed edges"]
  I --> J["Review list"]
  D --> J
```

### 7. Saving and sharing

Choose the smallest useful output. A diagram can expose paths and project names even though it omits file contents. Only opt into source in a snapshot when the recipient can receive it.

```mermaid
flowchart LR
  A["Workspace"] --> B["Save"]
  B --> C["Browser storage"]
  A --> D["Map scope"]
  D --> E["PNG or SVG"]
  A --> F["Review report"]
  F --> G["Print or Markdown"]
  A --> H["Snapshot"]
  H --> I{"Include source once?"}
  I -->|No| J["Analysis only"]
  I -->|Yes| K["Available source"]
```

## Local setup

Use Node.js 24 and npm 11. Run the following commands in the extracted source directory. The dependency check runs before installation.

```sh
npm run check:dependencies
npm ci --legacy-peer-deps --ignore-scripts --no-audit
npm ls --all
npm run dev
```

Open the address printed by Vite. To review the complete website, build Standard and run the preview server.

```sh
npm run build
npm run preview
```

For the self-contained application, run `npm run build:private` and open `private-dist/index.html`. Private leaves out the public site, GitHub import and contact form. Standard includes those features. Both editions analyze local inputs in the browser.

### Source map

| Location | Responsibility |
| --- | --- |
| [src/main.tsx](src/main.tsx) and [App](src/app/App.tsx) | Start the workspace and coordinate the active project. |
| [Analysis](src/core/analysis/analyzeProject.ts) and [adapters](src/core/parsers/adapterRegistry.ts) | Read the inventory and collect language evidence. |
| [Resolution](src/core/resolution/dependencyResolver.ts) and [metrics](src/core/graph/metricsEngine.ts) | Resolve paths, group references and measure relationships. |
| [Graph validation](src/core/contracts/validateGraph.ts) | Check incoming data before the workspace uses it. |
| [Site builder](site/build.mjs) and [discovery metadata](site/shared/discovery.mjs) | Produce HTML, social cards, canonical links and search files. |
| [Release checks](tests/verify_release.py) | Verify the source inventory and create a reproducible archive. |

## Verification

Set up Python 3.12 and the isolated browser tools in [Testing](docs/TESTING.md) before running the complete suite.

| Command | Purpose |
| --- | --- |
| `npm test` | Exercise the analysis engine and workspace logic. |
| `npm run verify` | Check dependencies, types, lint, tests, graph contracts, page output, packaging and documentation. |
| `npm run ci` | Add Private, analysis fixtures, interface checks and browser workflows. |
| `npm run benchmark` | Measure the sample workloads separately from the test suite. |

### Common questions

**Why is Source empty?** An analysis-only snapshot can describe relationships without retaining any text. Reopen the original project for source evidence.

**Why does the graph have fewer connections than the manifest?** Dependencies declared in a package file can be external or unused. A local arrow needs a resolvable local file pair.

**Where is my saved project?** Check the browser profile, scheme, host and port where you selected Save. Export a portable snapshot before changing hosts or clearing storage.

## Publishing

Standard produces `dist/`. [Vercel](vercel.json) and [Netlify](netlify.toml) use that directory. The default public address is `https://stackiid.github.io/repograph/`. Set `REPOGRAPH_PUBLIC_URL` to your permanent HTTPS address before building for another site. A preview host should keep the permanent canonical address. See [Release](docs/RELEASE.md) for publishing controls and [SEO](docs/SEO.md) for search and social preview checks.

## Guide index

| Task | Guides |
| --- | --- |
| Start exploring | [Getting started](docs/GETTING_STARTED.md) · [Imports](docs/IMPORTS.md) · [Workspace](docs/WORKSPACE.md) |
| Plan a change | [Analysis](docs/ANALYSIS.md) · [Change review](docs/CHANGE_REVIEW.md) · [Export formats](docs/EXPORT_FORMATS.md) |
| Understand coverage | [Languages](docs/LANGUAGES.md) · [Features](docs/FEATURES.md) · [Commands and coverage](docs/COMMANDS_AND_COVERAGE.md) |
| Read the implementation | [Architecture](docs/ARCHITECTURE.md) · [Performance](docs/PERFORMANCE.md) · [Privacy and storage](docs/PRIVACY_AND_STORAGE.md) |
| Maintain a build | [Testing](docs/TESTING.md) · [Release](docs/RELEASE.md) · [SEO](docs/SEO.md) |
| Audit packages | [Dependencies](docs/DEPENDENCIES.md) · [Third-party notices](docs/THIRD_PARTY_NOTICES.md) |

[Support](SUPPORT.md) · [Privacy](PRIVACY.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Governance](GOVERNANCE.md) · [Changelog](CHANGELOG.md)

## Origin

### What if those dots were files?

I use Obsidian to take notes. Every so often I open the graph and follow a link to an idea I had forgotten. One day, looking at those dots, I wondered what I would discover if I could do the same thing with a codebase.

I had a file tree in my editor. It could tell me that the cart calculation lived under services. It couldn't tell me that changing the calculation might affect a small counter in the navigation bar. I went looking for a map that made that connection as easy to follow as a link between notes. I couldn't find the experience I wanted, so I started building it.

Obsidian inspired the idea at the heart of the engine. The links were already there in the imports. What I needed was a way to follow them back to the lines that created them. I borrowed a familiar arrangement from Visual Studio Code for the workspace. The explorer stays on the left, the map takes the editor's place and the inspector explains what you select.

That became RepoGraph. I built it for the moment when you follow an arrow through a project you know well and pause at a file you hadn’t thought to check.

**Ubaid Ahmad** · Computer Science, University of Swabi · [Portfolio](https://stackiid.github.io/portfolio/)

### More of my work

- [WhatsApp Chat Reconstructor](https://warecon.netlify.app/) puts exported conversations and attachments back in order. Search the conversation and save an excerpt.
- [Chromafold](https://chromafold-studio.vercel.app/) is a browser studio for gradients, typography and poster layouts. Export artwork or reuse the gradient in CSS.
- [AegisKey](https://aegiskeygen.vercel.app/) creates passwords, passphrases and PINs with selectable character rules and checks for common patterns.

## Permissions

RepoGraph is source-available. Copying, modifying or redistributing the original code, interface or branding requires prior written permission from Ubaid Ahmad, subject to existing rights and applicable law. Read the [licence](LICENCE) and [third-party notices](docs/THIRD_PARTY_NOTICES.md). Send requests to [Ubaid Ahmad](mailto:iubaidahmad303@gmail.com).
