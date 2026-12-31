# Getting started

Choose the source ZIP to develop RepoGraph or the compiled preview to try the interface. The source ZIP includes TypeScript and requires a local build. The preview contains ready-made HTML. Extract the entire preview folder before opening `index.html`. Keep the folders together so navigation can find Import and Coverage.

## First five minutes

1. Choose **Reveal my code map** on Home. If you already have a saved project, the Saved tab may appear first.
2. Choose **Try isolated demo** to open Pulse Commerce. This example includes a real import path, alias resolution, a cycle and an unresolved reference. The Telemetry example is available under Demos.
3. In Files expand `src` and choose `App.tsx`. In the inspector, **Used by** lists importers. **Uses** lists dependencies. Follow the import from `src/main.tsx` at line 3. Inspect the source, then close the preview to return to the evidence.
4. Open **Table** for a list alternative. Choose **Graph** to return. Try **Insights** and review the cycles or change impact before drawing a conclusion.
5. Save only if you want this browser profile to retain a project copy. If you are evaluating the interface on a shared machine, close the demo without saving.

## Bring your own files

| Method | Steps | If it stops |
|---|---|---|
| GitHub (Standard) | Choose GitHub and enter `owner/repo`, a repository URL or a URL ending in `/tree/branch`. Select Analyze Public Repo. Only public repositories are supported. | For private repositories, more than 260 files, a truncated tree, an unavailable branch or rate limiting, use a local ZIP. |
| Local ZIP | Remove secrets and generated files. Choose a ZIP or drop it on the importer. Review exclusions and analysis warnings. | Repack from the root of the project using a standard stored or DEFLATE archive. Check size limits. |
| Snapshot | Choose Snapshot and open validated JSON or a `.repograph` file. | A graph without source cannot show source lines. Reimport the original ZIP. |
| Saved | Open Saved in the same origin and browser profile and select a project. | Check the browser profile, storage permissions and deployment path. A different port uses different storage. |
| Demos | Choose Pulse Commerce or Telemetry. | Use a fresh profile to separate preference issues from project-specific failures. |

The three-step guide follows the chosen method. Skip it or restart it when useful. Choose Open folder to preflight local files, Local ZIP then Choose ZIP file to browse archives or Try demo to practice. After ZIP or GitHub analysis and when reopening a saved project, a five-second countdown introduces the map. The remaining inputs open directly. Use the wand to replay. When a task offers Cancel, use it before starting a replacement.

## Check the scope

Select **Use 1 GB for local ZIPs** in Settings if your saved local limit is smaller. Local import and Update ZIP show a review before analyzing large archives. Check eligible files and skipped paths. If the estimate is over budget, cancel and prepare a smaller ZIP or choose **Analyze limited scope**. The latter can leave some files unexamined.

Import defaults are 1 GB compressed, 150 MiB of retained input, 2,500 retained files and 1.5 MiB per text file. These are different limits. An oversized file can appear with metadata only. Ignored directories, binary content and unsupported syntax can remove evidence from the graph. Review Diagnostics and the project overview before interpreting isolated files.

Use **Coverage** for the [complete language list](LANGUAGES.md). Search by extension or API. A recognized suffix does not guarantee that a generated import can be resolved. In Files, clear filters and expand collapsed folders when a path seems missing.

## Continue without losing work

**Save** retains available text locally. **Export** creates files outside the app. A source-free snapshot can reconstruct a dependency map, but it cannot recreate a missing repository. Keep a separate copy of the ZIP. Before using Update ZIP, make a backup of any work you cannot recreate.

For local development follow [the root setup](../README.md#local-development). For stubborn issues use [troubleshooting](../README.md#troubleshooting). Continue with the [workspace guide](WORKSPACE.md) or [export reference](EXPORT_FORMATS.md).

## Choosing a safe scope

The file list uses a single root. Hidden paths and common sensitive configuration names are initially excluded. Including them is an explicit choice. Git internals stay excluded. Generated output and dependency caches use the configured ignored directories. Browser lists may enumerate descendants that a directory handle can prune as one record. Up to 20,000 entries are inspected. The default analysis retains 2,500 files and 150 MiB with 1.5 MiB per text file. ZIP admission remains 1,000,000,000 compressed bytes.

Use one exact root-relative path per line, a prefix like `build/` or an extension such as `*.tmp`. Matching is case-sensitive. At most 64 rules of up to 200 characters fit within 4,096 characters. No negation, recursive glob syntax, imported ignore scripts or config execution. Review the preview and adjust scope if limited. Rules last for the connected session. Scanner exclusions only affect scanning.
