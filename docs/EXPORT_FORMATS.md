# Choosing an export

Choose according to what the recipient needs to do. To follow connections interactively, use a snapshot. To discuss a narrow part of the architecture, share a selected map. For an issue report start with the diagnostics preview.

## Project snapshots

Graph JSON uses the [1.7.0 schema](contracts/graph-1.7.0.schema.json). Its records describe the inventory, relationships, evidence and derived measurements. The [reader](../src/core/contracts/validateGraph.ts) checks relative paths, unique identities, source ranges, references, cycle paths and totals in addition to the document shape.

The file ceiling is 64 MiB. Use UTF-8 and unique object keys. Nesting is limited to 64 levels. The graph reader accepts at most 20,000 nodes and 200,000 evidence statements. Compatibility readers migrate supported earlier records in memory. Keep an original copy when checking an older format.

A `.repograph` file is a ZIP containing two regular members. The combined declared expansion and the input each have a 64 MiB ceiling.

| Member | Contract |
| --- | --- |
| `manifest.json` | [Container version 1](contracts/bundle-1.schema.json), at most 4,096 bytes. Identifies the graph schema, mode and source count. |
| `graph.json` | The graph document. Its original schema must agree with the manifest before migration. |

The default analysis mode omits source contents and statement snippets. **Include source** applies only to the next snapshot request. Text that was unavailable during import cannot be reconstructed. An incomplete source bundle should be exported in analysis mode. Check paths, symbols and configuration even when source is absent.

## PNG artwork

Choose **Entire** for all files or **Selected part** for a review. Begin with the current file and its direct connections or the filtered graph, then adjust the checked files. Confirm both counts before downloading.

Long-edge choices are 4,096, 8,192, 12,288 and 16,384 pixels. The default is 8K. Inspect filename size at actual pixels. A scaled-down preview of a tall map can make crisp text look unreadable. For broad layered layouts, fit the map to distribute ranks and isolated nodes.

**Download detail PNGs** becomes available above 64 files or below 16 estimated filename pixels. The ZIP contains 4K sheets with up to 64 files each, ordered by path. Each sheet draws connections whose endpoints are on it. `INDEX.json` maps paths to sheets and lists all selected connections, including those crossing sheets. Use the overview for context and the sheets for names. Neither includes source text. PNG downloads and detail archives have a 64 MiB ceiling.

## Other outputs

| Format | Scope and limits |
| --- | --- |
| SVG | Scalable filtered geometry. Artwork is bounded to 2,500 files, 9,000 links and 6 MiB. The drawing limits also apply to PNG preparation. |
| Mermaid | Up to 120 files and 320 links within the text budget. Check the omission comment before quoting the map. |
| Edge CSV | A filtered row per directed pair, up to 32 MiB. Fields use CSV quoting. Cells that could become spreadsheet formulas receive a protective prefix. |
| Markdown | Project evidence with a 24 MiB output budget. Check scope and measurements before adding it to a review. |
| Print | Use the browser print dialog to review page breaks and choose a PDF destination. |
| Review JSON | Decision and change evidence. See [Change review](CHANGE_REVIEW.md) before including path details. |
| Diagnostics | Version, availability, counters, timings and issue categories for support. Inspect the preview. |

## Check a round trip

Open the exported snapshot in a separate session. Compare file counts, known links, source availability and a cycle path. A presentation image, review record or diagnostics report cannot restore a workspace. Keep the original project as the authority for source edits.
