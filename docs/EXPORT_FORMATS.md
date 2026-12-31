# Portable formats

All exports are local user actions. Treat generated files as private until reviewed. Version numbers below refer to distinct contracts.

## Graph JSON 1.7.0

The project snapshot is one UTF-8 JSON object. See [structural JSON Schema](contracts/graph-1.7.0.schema.json) and the executable guards in src/core/contracts/validateGraph.ts. The schema describes data shape. The reader additionally checks positive and bounded integer fields, relative paths, membership, unique identities, measured totals, closed cycle witnesses, rule semantics, references and source locations. Use the reader for untrusted inputs. Versions 1.0.0, 1.1.0, 1.2.0, 1.3.0, 1.4.0 and 1.5.0 migrate in memory. Unknown versions fail. The open project records snapshot-import as its origin kind.

Run `node tests/graph_schema.mjs` to check drift. Use `node tests/graph_schema.mjs --write` only after an intentional contract change, then review the generated diff. The file size ceiling is 64 MiB. UTF-8 decoding is strict, duplicate object keys are rejected and nesting is limited to 64. The validator allows up to 20,000 nodes and 200,000 evidence statements. Retained text must reference a matching canonical file and have its recorded number of lines. Limits use binary MiB for bytes and UTF-16 units for JavaScript string lengths.

By default sourceContents is empty and statement snippets are blank. Explicit source inclusion concerns the next JSON or .repograph request only. At most 8 Mi text units are accepted per retained source. Binary, skipped and unavailable files are outside the retained text set. Masked diagnostics, symbols, configuration and project names can still identify a project. Personal bookmarks are outside the contract.

### Technology evidence

New analyses use `technologyVersion` 3 for the full 120-profile registry. Findings may include an alias or a client or server role. Each finding belongs to a file and records a registry ID, scope relative to the project, rule, one-based line and column, and sometimes a bounded version expression. The rule determines the evidence type. A root scope is the empty string. Project summaries group these facts without adding nodes or edges. A source-free snapshot still identifies packages, versions, paths and locations. Review these before sharing.

[Graph 1.4.0](contracts/graph-1.4.0.schema.json) retains pass 2 for Python and JavaScript or TypeScript. [Graph 1.3.0](contracts/graph-1.3.0.schema.json) retains Python pass version 1. [Graph 1.2.0](contracts/graph-1.2.0.schema.json) and earlier have no technology pass. Reimport the original ZIP to add missing evidence. Opening a snapshot preserves the recorded pass. Current readers reject unsupported technology versions and unknown identifiers.

## .repograph container 1

An ordinary ZIP contains exactly two regular UTF-8 JSON members. The writer stores both without compression. The bounded reader accepts stored and raw DEFLATE members with valid headers and CRCs. Input and total declared expansion are limited to 64 MiB each. No member path is extracted. Directory, traversal, symlink, encrypted and unexpected entries are invalid.

- manifest.json follows the [manifest schema](contracts/bundle-1.schema.json) and is at most 4,096 bytes. Fields are format RepoGraph, integer version 1, schemaVersion matching graph.json before migration, mode analysis or source, and sourceCount.
- graph.json follows the graph contract above. Analysis mode requires zero source entries and no nonempty code snippets. Source mode requires all retained text including empty strings for empty files. The UI rejects an incomplete source bundle and offers an analysis-only alternative.

Open either format using the landing picker, drag and drop, or Insights and Compare. A container is unencrypted. Keep the original repository ZIP for reanalysis.

## Edge CSV version 1

The existing header is the stable contract. UTF-8, comma delimiter, CRLF records, double quoted fields where needed and doubled inner quotes. Each row is a filtered directed edge. Prefix cells beginning with spreadsheet operators, including controls before them, with an apostrophe. A tab or line break in the initial whitespace also triggers the guard. Spreadsheet applications may display the apostrophe.

| Column | Meaning |
|---|---|
| edge_id | Recorded link ID |
| source_file, target_file | Consumer and dependency paths |
| primary_relationship, all_kinds | Primary kind and vertical-bar-separated kinds |
| confidence, in_cycle | Evidence state and cycle flag |
| evidence_count, first_line, resolution_method | Site count and first recorded evidence |

The cap is 32 MiB. CSV is a presentation of selected links and cannot recreate the graph.

## Presentation and documents

| Format | Selection and limits |
|---|---|
| SVG | Ungrouped filtered records, 2,500 files, 9,000 links and 6 MiB maximum. Width 640 to 4096, height 420 to 3072. Title 80 and notes 160 units. |
| PNG | Branded map of the entire graph or chosen files, with a scope summary, same file, link and artwork limits as SVG. 4,096, 8,192, 12,288 or 16,384 px long edge. 64 MiB maximum download. |
| Mermaid | Filtered subset ordered by path. Up to 120 files, 320 links and under 48,000 text units. Quoted labels use hexadecimal punctuation escapes. Emits a comment describing omissions. |
| Markdown | Whole-project evidence, 24 MiB output budget and 262,144 units per encoded input. Uses analysis time for reproducibility. |
| Print / PDF | The filtered diagram and full-project metrics. A4 portrait, 100 percent scale, browser headers off. Up to six sections with 24 entries each, six per block, plus the cover. Short sections can share a sheet. |

Title and notes are user-written. The report does not infer business intent. A browser download request cannot confirm a write to disk, and closing native print does not confirm a PDF save.

## PNG artwork

Noninterlaced, 8-bit per channel RGBA, sRGB, 11,811 pixels per meter in each direction, one zlib stream, filter None or Up. Text chunks contain Software (RepoGraph) and Creation Time (UTC). The diagram includes a separate analysis time. File names use the project slug, layout identifier and exact pixel dimensions. No graph state can be restored from this presentation format.

Choose **Entire** for the full project. **Selected part** can start from the current file and its direct connections or the filtered graph. Add or remove individual files and check the final counts. The default is 8K. A larger raster preserves more detail, but fine print still depends on map density and zoom. Use SVG for scalable geometry, or divide the map into smaller views.

For large Layered flow exports, Fit to graph folds the ordered file ranks into columns and packs unconnected files separately. The PNG preview estimates the filename font size in output pixels. Judge the saved artwork at 100% zoom. Long labels may be shortened in the middle. A larger screen preview alone does not add pixels to a download.

**Download detail PNGs** is available above 64 files or below 16 nominal filename pixels. It produces a separate ZIP of 4K layered maps with detailed labels. Up to 64 files share a page, sorted by project path. Each sheet draws only links with both endpoints on that sheet. The source-free **INDEX.json** maps paths to page numbers and lists every selected link, including those between sheets. Totals, file metrics and cycles retain their project context. The 64 MiB download limit also covers this ZIP. For a smaller output, choose Selected part.

The PNG does not include source text. Paths, notes, timestamps and the project name can still be sensitive. If encoding fails, reduce the scope or long edge, then compare the legend and labels at actual size before sharing.

## Local views and recovery

IndexedDB repograph_local_db remains version 1. In workspaces a project uses its existing string id and validated graph schema 1.7.0. A companion object has id equal to the array ["repograph.views", projectId] and a book. The book has version 2, a nonnegative revision, views and a nullable draft. No companion is equivalent to an empty book. Version 1 defaults missing annotations to empty strings and lists, missing edge to null, revision to zero and draft to null. The next committed edit writes version 2. Unknown or malformed books are isolated.

Each view has a unique trimmed name of 1 to 80 characters, notes up to 4,096 characters, up to 12 distinct tags of 1 to 40 characters, updatedAt, filter, layout and nullable selected and edge IDs. A file and edge cannot both be selected. See src/core/persistence/views/schema.ts for exact nested limits. The book supports 100 named views and at most 2 MiB of serialized UTF-8.

Export views writes a JSON object containing format "RepoGraph views", version 2, project name in project and the named views array. The draft, revision and graph are absent. Treat all strings as private. This is a separate review export. Existing JSON and .repograph project import paths do not accept this format.

The analysis protocol remains version 1. The optional incremental request and reuse response carry a boolean and a validated parsed count, reused count and reason. Cache contents stay in the worker. Neither the worker cache nor the application shell is a graph format.

## Support file

repograph-diagnostics.json is a UTF-8 JSON support document, independent of graph schema 1.7.0. It cannot be opened as a project. The string in Review diagnostics is frozen until that review ends.

| Field | Allowed content |
|---|---|
| format, version | RepoGraph diagnostics, integer 1 |
| appVersion, graphSchema | Current release identifier phase-9 and the supported schema version |
| capabilities | Boolean workers, indexedDB, streams, decompression, webCrypto and offlineAPIs. Presence does not prove permission or capacity. |
| counts | Null without a project or numeric files, links, cycles, excluded, parseErrors, unresolved, patternCandidates and diagnostics |
| timingsMs | Subset of the twelve predefined names in src/core/performance/session.ts, numeric finite milliseconds from zero through 86400000, rounded to tenths |
| issues | Groups by known operation stage with fixed category text and integer errors, warnings, information and operationFailures. Unknown text is discarded. |

Worker timings require no graph migration. The optional constructionMs value in a successful worker response belongs to the session. scanExclusions is a local setting absent from optionsUsed. The graph's source dictionary is unchanged for explicit full snapshots. The stricter validator rejects invalid finding previews. Legacy or untrusted exports should be reviewed before opening or sharing.

## Preferences and review profiles

The existing repograph_preferences_v1 key adds display.color (dark, light or system), display.size (normal, large or larger), display.shortcut (boolean) and guide (0, 1, 2, skipped or done). Read the old theme when display is absent. Unsupported display values recover to known choices. Default graph layout and motion remain separate validated fields.

repograph_profiles stores a version 1 collection with a revision and up to 24 profiles. A profile download contains one UTF-8 object up to 16 KiB. Duplicate keys, unexpected properties and out-of-range values fail. The supported version 1 input uses the four numeric limits and name. Migration fills missing folder, cycles and rules with the entire project, true and all known families. Current output uses version 2. Names are unique within the collection, case sensitive, trimmed and at most 64 characters. The optional folder is empty or an exact project-relative prefix ending in / of at most 256 characters. Limits are integers from 0 to 100000. Rules are unique names from the local scanner. Empty rules skips candidate reporting.

```json
{
  "version": 2,
  "name": "UI review",
  "folder": "src/ui/",
  "maxJsx": 12,
  "maxFanOut": 10,
  "maxLines": 400,
  "maxBranches": 15,
  "cycles": true,
  "rules": ["GitHub Token", "Private Key Block"]
}
```

## Decision journal

Version 2 view books accept an optional journal of version 1. Existing books without the field remain valid and the prior version 1 view migration is preserved. A journal holds up to 100 entries, subject to the 2 MiB book limit. Each entry has a unique revision-derived ID, kind Decision or Note, title up to 120 characters, Markdown body up to 16384 characters, nullable module and view links, and update timestamp. The module is a canonical project-relative path. Missing modules are handled in the UI. View names must exist in the book.

Old app versions can reject books containing a journal. Export entries before downgrading. The Markdown download is independent of project and view serialization. The journal has its own format version.

## Consistency checks

Each ordered file pair occurs at most once. Resolved evidence has unique statement identifiers across the graph. Its distinct kinds must equal the edge kinds without duplicates. The first present kind in the shared relationshipKinds priority order supplies primaryKind. Any confirmed statement yields confirmed confidence, otherwise all must be inferred. The runtime guard applies before upgrading older graphs. The structural schema alone cannot express these checks. Workspace savedAt is local concurrency metadata and stays outside the graph download.

## Statement positions and redacted totals

Graph 1.7.0 retains `line` and `column` as one-based UTF-16 start positions. Paired `endLine` and `endColumn` mark an exclusive end where supported. CRLF counts as one line break. An end must follow its start, stay within the source line count and fit retained text. `statementId` distinguishes occurrences. The optional `role` is value, type, mixed, lazy or unknown. Absent fields mean unknown. Older snapshots do not acquire inferred certainty.

The redacted JSON report is a separate projection with `version` 1 and `totals` containing fixed numeric counters. Optional `routes` use identifiers scoped to this download. There is no name or path dictionary. Check the exact preview before sharing. Totals and topology can still identify a project. Reports cannot reopen a workspace.

## Local folder origin

Graph schema 1.7.0 adds `local-folder`. The 1.6.0 reader preserves existing evidence. Earlier versions retain the existing migrations. Opening an exported project grants no directory access. Origin metadata, labels, timing, project ID and analysis time may vary across imports. Compare normalized graph semantics, not these fields. A handle traversal may report a pruned directory once instead of enumerating every skipped descendant.

## Local review exchange

Review JSON is a separate format. The reader accepts bounded known fields and displays plain text. Default exports contain counts, categories, evidence strength and decision states. Opting into paths can include a matching digest and local line locations. The digest is a compatibility check, not authentication. Never attach untrusted documents on the strength of a match alone. Prefer JSON for re-opening and Markdown or print for reading.

Attach UTF-8 files up to 4 MiB each. Unified Git patches support ordinary old and new paths, hunk context and metadata. No patch is applied. Combined diffs require a separate two-way diff. LCOV supports SF, DA and end_of_record. Strip an explicit local prefix for absolute SF paths. Assign the producing revision and check it yourself. Same-length stale content can be indistinguishable.

History version 1 example

```json
{"version":1,"commits":[{"order":1,"month":"2026-12","files":[{"path":"src/cart.ts","additions":3,"deletions":1}]}]}
```

From the root of a trusted checkout run `python -B /path/to/RepoGraph/tests/review_history.py > ../history.json`. The [optional helper](../tests/review_history.py) uses Git only outside the app. It summarizes up to 500 non-merge commits, omits binary rows, separates renames, and excludes identities and messages. Review relative paths before use. The reader accepts up to 5,000 commits numbered from one, 40,000 file records, unique paths per commit and integer counts from zero through ten million. Revisions over 30 paths are counted as bulk and omitted from association estimates. Co-change cannot identify an owner or prove causality.
