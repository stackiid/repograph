# Performance and capacity

A count of files alone cannot predict the cost of a project. A generated bundle concentrates text in a single file. A directory full of small components distributes it across many records. A project with many imports per file also spends more time positioning and routing connections.

## Read a slow session

Open **Diagnostics** after a complete operation. The analysis timings belong to the graph. Other entries can describe the most recent operation in the current tab. A missing measurement differs from a duration of zero.

| Time concentrated in | Check first | Experiment |
| --- | --- | --- |
| Inventory and reading | Archive members, compressed sizes and folder permissions | Compare a local folder with a ZIP of the same files. |
| Parsing | Retained bytes, generated code, language mix | Exclude generated output on a copy and compare the inventory. |
| Resolution and indexing | Alias rules, packages and symbol settings | Compare identical inputs with one indexing setting changed. |
| Metrics | Edge count, reachability and cycles | Compare graphs with similar file counts and different degrees. |
| Layout and rendering | Visible nodes, link density, labels and viewport | Try Folders, a smaller neighborhood and reduced motion. |
| Save or export | Source volume, storage quota and pixel count | Try a source-free snapshot or selected map. |

## Boundaries that matter

The [ZIP reader](../src/core/archive/zipReader.ts) reads bounded portions of the archive and checks headers before taking text. It can prefetch up to six eligible small deflated members with a 128 KiB per-member ceiling. Integrity checks, ordering and cancellation still apply. The [import budgets](IMPORTS.md) limit compressed data, declared expansion, file count and source separately.

The resolution index may need rebuilding after a folder refresh. An unchanged statement can resolve differently after a new file appears. Technology findings are bounded to 4,096 per file and 200,000 per graph. Read truncation diagnostics when comparing counts.

At 700 or more original files the automatic folder fold is bypassed. Start with Fit for the overall shape. Use the search index to reach a file, then switch to a neighborhood for evidence. For a report, prefer [detail PNGs](EXPORT_FORMATS.md#png-artwork) to one increasingly large raster.

## Run a comparison

After [browser setup](TESTING.md), build Standard and run `npm run benchmark` in isolation. The benchmark uses synthetic workloads of 20, 200 and 800 files. Save the complete output. Record the browser and version, processor, memory, viewport, source size, edge count, import method, cache state and active settings.

Change one variable at a time. Run several repetitions on the same host and report the median together with the range. Keep initial load separate from repeat interactions. Measure ZIP and folder imports independently. A passing synthetic workload establishes a result for that environment only. Do not infer a device limit or a guarantee for a particular real project.
