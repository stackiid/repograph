# Opening a project

Choose the smallest directory that still contains the files and configuration needed to resolve your imports. Opening only `src/pages` may exclude both the service modules and the root alias configuration. For a monorepo, include any shared packages you need to trace.

## Folder

Choose **Open folder**. In browsers with directory handles, grant read access to the intended folder. In other browsers use the directory selection offered by the file picker. Review the selected root before continuing.

Folder access is temporary. A refresh may need permission or another selection, especially after opening a saved graph. If a folder moves, check that the newly selected root represents the same project. Keep pending review notes and a portable copy before switching roots.

## Local ZIP

Choose **Local ZIP**, then use the drop area or file picker. ZIP size and analysis size answer different questions. The local allowance applies to the compressed file. Reading the contents is subject to additional checks.

| Default or ceiling | Applies to | When the limit matters |
| --- | --- | --- |
| 1 GB, or 1,000,000,000 bytes | Local ZIP | The browser checks the size before opening the archive. A saved preference can set a smaller allowance. |
| 20,000 entries | Directory inventory | Generated folders can consume the entry allowance before analysis. |
| 4 GiB | Total declared expanded bytes | A small compressed download can exceed this bound. |
| 2,500 files | Default analysis selection | Review exclusions and file limits in settings. |
| 150 MiB | Source input budget | Remove generated copies or narrow the project root. |
| 1.5 MiB | Text per file | Larger files can retain metadata without readable source. |

The [archive reader](../src/core/archive/zipReader.ts) checks paths and member information before parsing text. For rejected input, create a clean export from a trusted working tree. Keep the original archive unchanged. An encrypted archive or conflicting paths require a different input.

## Public repositories

In Standard, choose **GitHub** and supply a public repository URL or `owner/repository`. Pick the intended revision. RepoGraph requests metadata, the tree and eligible files directly from GitHub. It does not accept private credentials.

A truncated tree, more than 260 eligible files, a request limit or restricted connectivity can prevent a complete import. Download an authorized ZIP separately and choose Local ZIP. Private and strict local operation leave this network path unavailable.

## Saved projects and snapshots

A saved project belongs to a browser profile and site. A portable JSON or `.repograph` file contains the analysis selected at export. Readers validate the file before use. A source-free record can show the location of a reference even when it cannot show the original line.

After opening, check the origin, source availability, exclusions and unresolved count. For a second version, use [Change review](CHANGE_REVIEW.md). For details on accepted records see [Export formats](EXPORT_FORMATS.md).
