# Import and return visits

UI Phase 4 | 18 December 2026

## Entry points

Home explains a real change to TopNav in the Pulse Commerce example. Choose **Reveal my code map** to open the analyzer. Loading a public page never opens a project database. The [route table](ROUTES.md) lists bookmarks.

Import checks the local catalog. A valid saved project selects Saved on return. A blank catalog opens Local ZIP. An explicit selection takes priority while the catalog is loading. The saved bookmark opens the list even with an empty catalog. It never opens a particular project automatically.

| Choose | Action and boundaries |
|---|---|
| Local ZIP | Drop an archive on the target or choose a file. The four values below it come from active settings. Defaults are 60 MiB compressed, 150 MiB expanded, 2,500 retained files and 1.5 MiB per text file. Review exclusions in Files. |
| GitHub | Use a public repository, branch URL or owner/repository. Review the disclosure before submitting. Explicit analysis requests metadata, the tree and raw files from GitHub. The limit is 260 eligible blobs. Credentials are omitted. Strict Local-Only Mode disables this form, its command and external recovery links. |
| Snapshot | Choose a .repograph archive or JSON snapshot. The existing reader validates the schema and version. See the status bar and Overview for source availability. Save is separate and requires confirmation before replacing an existing project. |
| Saved | Inspect time, file count and source availability. Open a project or named view. Refresh, storage recovery and confirmed deletion stay available. Use Export to back up local work. |
| Demos | Try isolated demo opens Pulse Commerce. The Demos tab also offers Telemetry and both example ZIPs. Opening a demo does not save a project. |

Use Left, Right, Home and End in the source selector. Skip guide hides the steps, Restart guide replays them. Use Back and Next step to move through each source. At 850 CSS pixels and below, the guide follows the action and shows one step. The command palette still supports `/zip`, `/snapshot`, `/github`, `/guide`, `/demo` and `/cancel` when applicable.

## Delay, progress and failure

The built Import HTML streams its opening markup and critical theme before the analyzer. The graph indicator appears in the first part of the page. An uninterrupted fast load has no required wait. A stalled bootstrap offers Retry and Return Home. A 15 second warning does not interrupt an otherwise valid slow download. An initial connection failure before the first bytes arrive remains browser controlled.

A running import immediately offers Cancel. The stage name and meter appear after 150 ms of pending work. GitHub uses completed files out of the eligible tree. ZIP extraction counts entries and parsing counts files. Stages without a trustworthy total use an indeterminate indicator. There is no combined percentage or speed test. The first graph layout and the next browser frames are separate from worker analysis. Layout is synchronous and can delay painting. Diagnostics reports the measured timings.

A dropped connection, 60 seconds without a GitHub milestone, strict mode or cancellation stops outstanding requests. Retry starts a new job. Changing sources releases the previous file choice. Import Another retains a live map in this tab while you try another source. Resume workspace reopens it after errors or cancellation. A successful open, refresh or tab close removes that fallback. Use Save or Export for durable work. The URL contains no filename, source or repository.

## Workspace

Files, Code, Path and Health use a slim vertical rail on wide screens. Up and Down switch panels. Open File types and connections for the extension and link controls. Search, evidence and common toggles remain available above the repository tree. The inspector distinguishes unavailable source, partial analysis, metadata-only files and exclusions.

Below 64 rem, the graph fills the central pane. Open the folder button for the explorer. Pick a file or relationship to inspect it. On narrow phones a larger graph centers on a well-connected file. Fit view shows the whole map. The graph toolbar scrolls horizontally where needed. File labels gain emphasis when zoomed out. Use Table View for precise names and keyboard navigation.

Blink and WebKit use a seven-pixel scroll area, a five-pixel resting thumb, transparent track and hidden end buttons. Firefox uses the platform thin scrollbar. Overlay scrollbars, forced colors and device preferences can control final geometry.

## Implementation and verification

| Responsibility | Source |
|---|---|
| Home evidence and questions | `site/pages/walkthrough.mjs` and `site/pages/questions.mjs` |
| Streaming entry | `site/entry.mjs` and `site/build.mjs` |
| Source selection, work and retry | `src/features/project-import/` |
| Guide and fixtures | `src/features/onboarding/` and `src/features/demo/` |
| Stored projects and views | `src/features/workspaces/` |
| Workspace panels | `src/app/styles/`, `src/features/graph-explorer/` and `src/features/inspector/` |
| Initial rendering and diagnostics | `src/features/performance/` |
| Automated coverage | `src/test/guidedImport.test.ts`, `tests/browser/phaseui04.py` and `tests/browser/import_network.py` |

See the [acceptance procedure](../testing/FINAL_ACCEPTANCE.md). Browser tests use disposable local origins and simulated GitHub responses. WebKit's offline simulator also denies in-memory Blob reads. Its additional check blocks HTTP and HTTPS while allowing local file reads. Use real Windows Chrome and Android devices to review native pickers, scaling and touch behavior before publication.
