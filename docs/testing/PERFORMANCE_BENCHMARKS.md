# Performance measurements

## Phase 1 environment

Recorded 2026-12-12 on a shared Linux x86-64 host reporting AMD EPYC 9V74. CPU allocation and physical RAM were not established. Node 24.24.0, npm 11.21.3, Chromium 158.0.8127.0, Playwright Python 1.62.0, headless 1400 by 950, reduced motion. No production service was contacted.

## Direct analysis

Generate a chain of TypeScript files where each successive file imports the previous function and calls it. Verify N files and N minus one edges. Warm up with two files. Run three times per size in ascending order. The supplied code's serializer also generated the two-file legacy fixture. The graph timer includes deliberate yielding and stops before final boundary validation and rendering. No ZIP or browser worker is involved here.

| Files | Original total ms | Phase 1 total ms |
|---|---|---|
| 20 | 9.2, 5.1, 5.0 | 10.1, 10.0, 4.1 |
| 200 | 23.3, 29.6, 31.0 | 31.7, 25.2, 37.2 |
| 800 | 63.9, 41.4, 37.8 | 92.5, 62.3, 58.1 |

The added checks, indexing and scheduling carry a cost. Timings are observations and are not stable speed targets. The production HTML grew from 1,217.94 to 1,598.62 kB and from 354.60 to 463.10 kB gzip. The inline worker carries analysis code alongside the main-thread fallback.

## Production build

Run three fresh browser contexts at each size. The browser imports a DEFLATE ZIP, renders the first visible node, waits two animation frames, filters to f0.ts, saves and downloads the full analysis-only snapshot. The download must contain every file and expected edge. The table shows independent medians. The worker timer includes extraction. Resolution includes edge assembly. Metrics include cycle detection. Open includes the import, messages, validation, layout, initial render and automation delay. The test does not isolate paint and layout CPU time. Virtualization deliberately leaves offscreen nodes out of the DOM.

| Nodes / edges | ZIP bytes | Extract ms | Parse ms | Resolve ms | Metrics ms | Worker total ms | Open ms |
|---|---|---|---|---|---|---|---|
| 20 / 19 | 3,274 | 15.4 | 19.0 | 1.2 | 0.9 | 37.1 | 213.4 |
| 200 / 199 | 33,453 | 77.0 | 29.1 | 10.4 | 1.4 | 118.5 | 405.4 |
| 800 / 799 | 134,853 | 267.8 | 89.2 | 67.0 | 3.6 | 442.3 | 1,099.1 |

| Files | Graph filter ms | Save ms | JSON export ms | JSON bytes | Reported JS heap after open |
|---|---|---|---|---|---|
| 20 | 26.5 | 93.9 | 96.9 | 41,427 | 10.6 MB |
| 200 | 68.4 | 77.6 | 92.8 | 414,829 | 13.8 MB |
| 800 | 237.9 | 128.6 | 112.4 | 1,664,031 | 36.0 MB |

Save and export include automation latency. Heap is Chromium's page estimate, excluding other processes and peak worker memory. These sparse synthetic chains cannot predict dense graph, minified file, mobile or low-memory performance.

## Reproduce

```sh
REPOGRAPH_BENCHMARK=1 node_modules/.bin/vitest run src/test/performance.test.ts --reporter=verbose --disableConsoleIntercept
npm run build
CHROMIUM_BIN=/tmp/chromium python -B tests/browser/benchmark.py
```

Set CHROMIUM_BIN to the local executable or omit the variable for the browser installed by Playwright. The browser script prints one JSON object per run.

## Phase 2 measured on 2026-12-12

Same environment, workloads, commands and method as Phase 1. All three runs per size produced the expected N nodes and N minus one edges. The resolution timer now includes scoped reference indexing and flow generation. The production build was 1,997.81 kB, 617.23 kB gzip. The compressed increase of 154.13 kB includes dependencies, the fallback, worker and new UI.

| Files | Direct analysis ms across three runs | ZIP bytes | Extract ms | Parse ms | Resolve ms | Metrics ms | Worker total ms | Open ms |
|---|---|---|---|---|---|---|---|---|
| 20 | 9.6, 7.9, 7.0 | 3,274 | 9.3 | 20.0 | 2.1 | 0.9 | 33.6 | 245.1 |
| 200 | 44.9, 46.7, 53.1 | 33,453 | 59.2 | 37.8 | 16.2 | 1.2 | 120.3 | 431.0 |
| 800 | 106.2, 94.3, 99.5 | 134,853 | 231.0 | 108.7 | 95.7 | 3.5 | 455.6 | 1,161.2 |

| Files | Filter ms | Save ms | Export ms | JSON bytes | Page JS heap |
|---|---|---|---|---|---|
| 20 | 22.6 | 73.3 | 57.7 | 59,150 | 13.7 MB |
| 200 | 68.7 | 77.7 | 67.8 | 599,011 | 16.8 MB |
| 800 | 207.8 | 150.4 | 107.5 | 2,404,412 | 37.7 MB |

Browser values are independent medians. At 800 files median worker time increased by 13.3 ms and first display by 62.1 ms. Faster extraction in this sample offsets some extra parsing and indexing time. JSON grew by 740,381 bytes with the richer records. These measurements establish cost on a sparse TypeScript chain. They cannot establish individual grammar performance or peak memory limits.

## Phase 3 measured on 2026-12-12

Same host, versions, commands and chain method as Phase 2. Three runs at each size verified N files and N minus one edges. The production browser benchmark now also opens the architecture dashboard while the graph is filtered to one node, verifies the full file count, then switches to Risk map. Times include automation and waiting for a visible control. Medians for each column are independent. The direct timer excludes final validation. Browser open includes worker transport, repeated validation, layout, visible render and two animation frames.

| Nodes / edges | Direct ms across three runs | ZIP bytes | Extract ms | Parse ms | Resolve ms | Metrics ms | Worker ms | Open ms |
|---|---|---|---|---|---|---|---|---|
| 20 / 19 | 9.0, 10.5, 7.2 | 3,274 | 13.8 | 22.4 | 2.7 | 1.0 | 41.1 | 286.9 |
| 200 / 199 | 44.0, 37.1, 38.5 | 33,453 | 73.6 | 43.3 | 16.8 | 2.0 | 141.0 | 552.5 |
| 800 / 799 | 96.7, 103.0, 186.4 | 134,853 | 296.1 | 119.3 | 97.8 | 4.1 | 520.6 | 1,232.6 |

| Files | Filter ms | Save ms | JSON ms | JSON bytes | Dashboard ms | Risk map ms | Page heap |
|---|---|---|---|---|---|---|---|
| 20 | 42.4 | 78.1 | 81.6 | 61,296 | 101.9 | 46.3 | 13.9 MB |
| 200 | 70.3 | 80.9 | 71.9 | 619,053 | 89.7 | 53.7 | 17.8 MB |
| 800 | 193.9 | 150.8 | 157.3 | 2,483,858 | 90.0 | 36.7 | 37.8 MB |

Production HTML grew from 1,997.81 to 2,047.85 kB and gzip from 617.23 to 633.34 kB. At 800 files, median first view rose by 71.4 ms. The extraction stage alone varied by 65.1 ms between phase medians, so these runs do not isolate a causal effect. Chromium heap estimates omit peak worker memory. Long direct runs and small sample sizes limit comparisons. The separate 20,000-node chain and ring test exercises the SCC algorithm only. It does not establish browser rendering capacity.

## Phase 4 renderer comparison, 2026-12-12

Linux x86-64, AMD EPYC 9V74 on a shared host with unknown resource allocation. Node 24.24.0, npm 11.21.3, Playwright Python 1.62.0, headless Chromium 158.0.8127.0 at 1400 by 950 with reduced motion. Phase 3 is the baseline. Three new browser contexts per size per build. Each number is a median for its own metric. Wall-clock milliseconds include scheduling and automation. Heap bytes are point samples of reported JavaScript heap. They exclude graphics memory and are not peak measurements.

### Layered repositories

Run `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/renderer.py` after building. Use this same runner against both production builds. The ZIP has 20 files per folder. Files after the first 20 import two nearby files. Open ends two animation frames after a graph element appears. After another 400 ms count rendered elements, record heap and filter to n0.ts. The projection can be much smaller than the unchanged underlying graph. Import, rendering and the fixed delay are separate from the later query timer.

| Files / links | ZIP bytes | Open before / after ms | Query before / after ms | DOM elements before / after | Heap bytes before / after | Phase 4 rendered cards / arrows |
|---|---|---|---|---|---|---|
|40 / 40|5757|308.6 / 298.7|51.6 / 39.1|1366 / 1281|14195044 / 15409314|40 / 40|
|100 / 160|15192|474.5 / 377.7|72.6 / 60.4|3265 / 2056|17702479 / 16476248|100 / 160|
|200 / 360|31298|484.7 / 542.0|87.8 / 89.4|5984 / 3746|16039551 / 21175550|200 / 360|
|400 / 760|64131|1189.1 / 978.9|151.2 / 32.6|7103 / 1364|22018230 / 15772112|20 / 19|
|800 / 1560|129837|1311.2 / 906.8|286.3 / 35.6|9493 / 1624|39989772 / 18770752|40 / 39|

The 40-link case is the last small sample before DOM size more than doubles. Keep automatic labels through 40 links and retain selection, direct neighbor, path and aggregate labels beyond that. At 100 files or 160 links reduce card detail and minimap work, and enable viewport culling on unfolded graphs. A folded projection with at least 100 cards also uses culling. The large jump between 200 and 400 motivated automatic branch grouping at 400 files or 760 links. Manual group, label, density and detail choices are available. These are joint design defaults from observed workloads. The experiment does not isolate the effect of any single optimization.

The 200-file layered case displayed more cards simultaneously (200 versus 176), used more reported heap and opened 57.3 ms slower. The larger fixtures opened faster with fewer DOM elements. Avoid generalizing these short runs to other shapes or devices.

### Single-folder chain

Run `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/benchmark.py` for the same production chain method as Phase 1 plus dashboard and risk. There is no useful automatic folder split here. The downloaded graph has all original nodes and links.

| Files / links | ZIP bytes | Open before / after ms | Query before / after ms | Heap before / after bytes | Save ms | JSON ms / bytes | Dashboard / risk ms |
|---|---|---|---|---|---|---|---|
|20 / 19|3274|353.1 / 239.8|32.7 / 32.5|13965059 / 14664555|84.2|101.8 / 61296|94.7 / 52.4|
|200 / 199|33453|432.5 / 519.2|66.7 / 65.9|16909013 / 15999320|84.8|104.5 / 619055|91.7 / 37.4|
|800 / 799|134853|1278.1 / 926.5|214.8 / 157.5|37863283 / 18363664|132.8|126.6 / 2483858|105.9 / 31.2|

| Files | Extraction ms | Parsing ms | Resolution and graph assembly ms | Metrics ms | Worker total ms |
|---|---|---|---|---|---|
|20|10.2|21.1|2.8|1.2|35.7|
|200|74.9|39.3|17.2|1.5|137.9|
|800|259.9|113.4|96.9|4.7|504.3|

### Direct Node measurements

Run `REPOGRAPH_BENCHMARK=1 node_modules/.bin/vitest run src/test/performance.test.ts src/test/exploration/layouts.test.ts --reporter=verbose --disableConsoleIntercept --no-file-parallelism`. Direct analysis medians were 8.0, 43.9 and 103.6 ms at 20, 200 and 800 files. Pure layout on 800 nodes and 1,560 links, one warm-up then three samples, yielded the following timings in milliseconds.

| Mode | Samples | Median |
|---|---|---|
|Layered|1.287, 1.099, 1.327|1.287|
|Directory|0.316, 0.299, 0.357|0.316|
|Radial|0.209, 0.264, 0.204|0.209|
|Circular|0.214, 0.240, 0.209|0.214|
|Tree|1.654, 1.719, 0.992|1.654|

The separate 5,000-node geometry and 10,000-file search fixtures establish correctness on those inputs. They are not interactive throughput measurements.

## Phase 5 production workflows, 2026-12-13

Headless Chromium 158.0.8127.0 on Linux x86_64, shared AMD EPYC 9V74 host, 1400 x 950 viewport and reduced motion. Physical allocation and competing loads were uncontrolled. Each cell is the median of three independent pages per size unless labeled maximum. Times are in milliseconds. The TypeScript fixture has one exported function per file, a single folder and a chain of imports. Node count equals file count. This stresses traversal more than file size.

### Search and comparison

Run `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/source_benchmark.py` with the production build. All 36 searches exhausted the project with zero matches. Each measurement includes 180 ms debounce, browser work and Playwright status polling, so timings can cluster at polling intervals. Maximum gap is the largest observed interval between animation frames across all 12 searches of that size. Comparison checks the active graph against itself, including worker startup, validation and UI. Separate browser cases exercise differences and invalid inputs.

| Files | Edges | ZIP bytes | Source | Identifiers | Filenames | Regex | Maximum gap | Compare |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|20|19|3274|192.0|189.5|190.8|288.5|16.8|73.8|
|200|199|33453|194.8|194.6|194.8|293.8|33.4|127.2|
|800|799|134853|191.1|288.9|190.4|291.7|16.8|133.6|

The measured frame intervals support yielding between scan batches for these projects. An unusually long line or complex permitted pattern can take longer. These results do not bound worst-case latency. Separate unit fixtures exercise the long-line, work and cancellation paths.

### Import and graph regression

Run `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/benchmark.py`. Resolution includes graph indexing. Open measures ZIP selection through first canvas attachment and two animation frames, including analysis. Files query filters to f0.ts. Heap is a single browser sample after open in decimal MB and does not account for all worker or process memory.

| Phase | Files | Extract | Parse | Resolve and index | Metrics | Analysis total | Open | Files query | Save | JSON export | Heap MB |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|4|20|9.7|27.7|3.0|1.0|40.8|288.7|28.0|67.9|109.0|14.8|
|5|20|8.2|19.1|2.1|0.8|30.8|237.9|27.8|83.5|98.2|14.9|
|4|200|73.7|41.5|17.7|2.9|146.3|456.6|64.6|89.6|75.7|20.6|
|5|200|76.5|46.4|16.9|1.9|141.4|500.6|60.7|80.1|91.3|17.2|
|4|800|264.1|147.0|97.9|5.3|542.5|990.1|156.1|165.0|151.1|18.3|
|5|800|234.5|119.0|96.3|5.2|457.5|926.4|156.0|153.4|167.8|14.5|

Open time rose 44 ms on the 200-file sample. JSON export rose about 16 ms at 200 and 800. Other measurements varied in both directions. With three runs and small text fixtures these differences cannot establish a sustained change. Vite single-file output grew from 2069.73 to 2139.88 kB, or 643.07 to 667.49 kB gzip. This includes the comparison worker.

### Direct algorithms

Run `REPOGRAPH_BENCHMARK=1 node_modules/.bin/vitest run src/test/performance.test.ts src/test/exploration/layouts.test.ts --reporter=verbose --disableConsoleIntercept --no-file-parallelism`. All eight checks passed. Node 24.24.0 analyzed pre-extracted chains in 12.4, 57.1 and 127.7 ms at 20, 200 and 800 files. On the deterministic 800-node fan-out fixture, median geometry time was 1.229 ms hierarchical, 0.499 directory, 0.687 radial, 0.334 circular and 1.114 tree. These timings exclude canvas painting.

## Phase 6 exports, 13 December 2026

Headless Chromium 158.0.8127.0 on Linux x86_64, shared AMD EPYC 9V74 host, 1400 by 950 viewport and reduced motion. Physical allocation and other loads were uncontrolled. Measurements are medians of three fresh pages per size, in milliseconds. Each TypeScript file exports a function and each subsequent file imports its predecessor. Files equal nodes. Run `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/export_benchmark.py` with a production build. The script checks each completed download and opens the print preview.

| Files | Edges | ZIP bytes | Open preview | SVG | Mermaid | CSV | Markdown | Analysis bundle | Source bundle | Print preview | Sheets |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|20|19|3274|95.9|37.0|33.9|49.3|53.0|70.2|58.3|65.6|9|
|200|199|33453|142.7|49.6|49.0|71.2|78.6|93.4|89.6|87.3|10|
|800|799|134853|275.2|27.5|45.2|78.3|122.3|142.5|154.0|107.2|10|

Open preview includes SVG generation and image loading. SVG and Mermaid downloads reuse prepared text. Remaining file times include the browser action, worker start, structured clone, generation and local download completion. Print preview ends when the diagram decodes and Print becomes available. Actual PDF generation and human print choices are separate. The independent PDF case uses a mixed fixture with cycles and invalid imports. Mermaid output intentionally limits large graphs. A long chain can be difficult to read at fit scale.

| Files | SVG bytes | Mermaid bytes | CSV bytes | Markdown bytes | Analysis bundle bytes | Source bundle bytes |
|---:|---:|---:|---:|---:|---:|---:|
|20|16103|2193|2254|18139|41017|44299|
|200|149860|11501|23172|153909|412476|447017|
|800|598845|11533|93972|609910|1656277|1795818|

### Before and after

Run `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/benchmark.py`. Resolution includes graph indexing. Open runs through canvas attachment and two frames. Query filters to f0.ts. Heap is one browser sample per run, expressed in decimal MB. It excludes some process and worker allocations. JSON export measures the default analysis-only graph.

| Phase | Files | Extract | Parse | Resolve and index | Metrics | Total analysis | Open | Query | Save | JSON | JSON bytes | Heap MB |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|5|20|11.5|21.4|2.3|1.3|36.6|247.4|29.2|93.4|67.7|61296|14.9|
|6|20|9.9|23.6|2.6|1.2|40.6|287.2|31.1|76.6|59.0|40706|14.6|
|5|200|72.7|45.8|17.5|1.9|140.6|399.9|65.6|77.8|105.5|619055|20.9|
|6|200|71.0|43.3|17.5|1.9|132.8|360.7|66.6|82.2|81.4|412166|21.6|
|5|800|245.0|130.4|97.0|5.6|476.6|953.6|157.4|162.2|116.3|2483854|16.1|
|6|800|231.5|117.9|96.8|5.1|455.2|913.2|157.1|156.8|117.5|1655969|18.9|

Compact JSON reduced the 800-file export by about a third. Its median export time rose 1.2 ms. The 20-file open rose 39.8 ms and the largest heap sample median rose 2.8 MB. Three runs cannot establish sustained differences. The extra inline worker and UI increased the Vite single-file build from 2139.88 to 2313.47 kB, or 667.49 to 725.38 kB gzip. No production package was added.

### Geometry and analysis

Run `REPOGRAPH_BENCHMARK=1 node_modules/.bin/vitest run src/test/performance.test.ts src/test/exploration/layouts.test.ts --reporter=verbose --disableConsoleIntercept --no-file-parallelism`. Eight checks passed. Node 24.24.0 analyzed pre-extracted 20-, 200- and 800-file chains in median times of 9.0, 44.5 and 108.2 ms. Median geometry-only time for the separate 800-node fan-out fixture was 3.211 ms hierarchical, 3.473 directory, 0.900 radial, 2.249 circular and 1.307 tree. These values exclude drawing and file serialization.

## Phase 6.1 | High-resolution PNG

Production HTML on Linux x86_64, Chromium 158, 1,400 × 950 viewport. Each row reports medians of three fresh pages with a synthetic TypeScript chain. Measure PNG preview from the Export PNG action to the enabled download. Measure download from the click to reading the saved bytes. Each file passed independent validation. The benchmark runs locally using `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/png_benchmark.py`. Adjust the executable path for your machine.

| Files | Output pixels | Preview ms | Download ms | Bytes |
|---:|---:|---:|---:|---:|
| 20 | 8192 × 6381 | 99.6 | 1,624.8 | 941,162 |
| 200 | 7914 × 8192 | 117.9 | 2,351.4 | 1,633,313 |
| 800 | 7986 × 8192 | 231.8 | 2,656.0 | 2,092,635 |

The Phase 6 build measured 2,313.47 kB and 725.38 kB gzip. Phase 6.1 measured 2,329.20 kB and 731.79 kB gzip. There was no prior PNG workflow to time. Dependency density, card text, device memory and browser scheduling affect results. A dense 16K diagram can take much longer than the chain benchmark. The 8K default balances available detail and viewer memory.

## Phase 7 | 2026-12-13

Chromium 158.0.8127.0, Playwright Python 1.62.0, Linux x86-64 on shared AMD EPYC 9V74 hardware. Dedicated CPU and physical memory limits were unknown. Local production server, headless, reduced motion. Each row is the median of three runs in increasing size order. The synthetic ZIPs contain TypeScript chains with one node per file and one fewer directed edges. The columns report milliseconds except where labeled.

### Revision benchmark

Run tests/browser/incremental_benchmark.py at 1440 by 960. After one import, append an export to the final file and choose Update ZIP. Compare the source-free graph download with a fresh import of the identical revised archive in another context. All nine comparisons matched after excluding id, analyzedAt and summary.timings. Each update parsed exactly one file. These are the graph's internal timers, excluding UI rendering and final validation. Worker startup and warm runtime effects can influence the difference.

| Files | Results reused | Update parsing | Fresh parsing | Update total | Fresh total |
|---:|---:|---:|---:|---:|---:|
| 20 | 19 | 2.1 | 23.0 | 11.7 | 39.8 |
| 200 | 199 | 4.8 | 66.0 | 108.7 | 162.7 |
| 800 | 799 | 48.3 | 159.7 | 404.3 | 571.6 |

### Full browser workflow

Run tests/browser/benchmark.py at 1400 by 950. Open covers import, graph assembly, layout, first attached node and two animation frames. Layout and render are measured together. Query narrows results to one node. Save waits for acknowledgement and export waits for the JSON download. Heap is the Chromium page estimate in bytes, excluding independent worker allocations. These fixtures do not establish a universal speedup or maximum project size.

| Files | ZIP bytes | Extract | Parse | Resolve | Metrics | Analysis total | Open | Query | Save | Export | Page heap bytes |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 20 | 3274 | 10.7 | 26.9 | 3.4 | 1.2 | 42.1 | 273.0 | 36.3 | 111.9 | 69.7 | 16040719 |
| 200 | 33453 | 78.9 | 53.7 | 18.2 | 2.5 | 163.3 | 524.6 | 73.3 | 124.4 | 74.4 | 16488300 |
| 800 | 134853 | 265.5 | 149.3 | 98.6 | 5.6 | 532.5 | 988.4 | 158.2 | 213.1 | 131.2 | 16540642 |

## Phase 8 local timing diagnostics

On 2026-12-13, the production build ran on a shared Linux x86-64 host reporting AMD EPYC 9V74. Dedicated CPU and RAM allocations were unknown. Node 24.24.0, npm 11.21.3, headless Chromium 158.0.8127.0 with precise memory info, Python Playwright 1.62.0, viewport 1440 by 960, reduced motion. Run `npm run build` then `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/phase08_benchmark.py`, setting the browser path for your system.

Each row gives the median of three fresh contexts per size, in ascending size order. No warmup was discarded. Each ZIP contains a TypeScript chain with one fewer link than files. The script checks counts in the actual downloaded JSON and asserts that only the initial document was requested. [All measurements](phase08-measurements.json) include the byte counts and sampled heap values.

| Stage in ms | 20 files | 200 files | 800 files | Median ceiling in ms |
|---|---:|---:|---:|---|
| extractionMs | 20.4 | 72.2 | 286.5 | Recorded |
| parsingMs | 26 | 50 | 160.7 | Recorded |
| resolutionMs | 2.8 | 17.4 | 100.1 | Recorded |
| constructionMs | 0.1 | 0.4 | 1.5 | Recorded |
| metricsMs | 1 | 2.2 | 5.4 | Recorded |
| totalMs | 55.8 | 136.6 | 562.6 | 500 / 1500 / 4000 |
| layoutMs | 0.5 | 1.1 | 3.3 | 1500 |
| renderMs | 53.1 | 84.6 | 206.6 | 3000 |
| filterMs | 0.1 | 0.3 | 0.9 | 500 |
| searchMs | 0.8 | 1.3 | 2.7 | 1000 |
| saveMs | 15.9 | 17.5 | 65.7 | 1500 |
| exportMs | 27.3 | 37.1 | 74.9 | 2000 |
| openMs | 349.5 | 501.6 | 1058.5 | 1800 / 3500 / 8000 |

All median budgets passed. The external open clock begins at file selection and ends after the first attached graph node and two more frames. It includes browser automation and worker startup. Analysis excludes final validation and display. Construction is part of resolution. Rendering measures two frame callbacks after layout. Component times overlap. The benchmark retains first-view timings, then fills missing samples after filtering for f0.ts, searching Code for return 1, saving and downloading default JSON. Download request time excludes disk completion.

The 800-file case can select a grouped overview. Results depend on scheduling, cache, machine, clustering and fixture shape. Heap is a single JavaScript sample after opening, excluding other processes and native or GPU memory. No peak-memory, interactive frame rate, worst-case or device guarantee follows. On a regression rerun the same build and environment, identify the changed stage and investigate before editing budgets.

## Phase 9 regression measurements

On 2026-12-14 the Phase 9 production build ran the same Phase 8 script and thresholds with Playwright 1.62.0 and headless Chromium 158.0.8127.0 on shared Linux, 1440 by 960, reduced motion. Dedicated hardware allocation was unknown. Run `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/phase08_benchmark.py` after building, substituting the browser path on your system. The command exited 0. The [raw data](phase09-measurements.json) includes three runs per size and all twelve application fields. Median values are in milliseconds.

| Files | Open | Analysis | Layout | Two frames | Filter | Code search | Save | Export |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 20 | 305.7 | 69.6 | 0.6 | 49.7 | 0.2 | 0.9 | 18.5 | 30.8 |
| 200 | 661.1 | 196.1 | 0.9 | 151.7 | 0.4 | 1.2 | 18.4 | 44.4 |
| 800 | 1152.5 | 588.2 | 3.5 | 176.2 | 0.9 | 3.2 | 73.9 | 118.4 |

Every median budget passed. Synthetic TypeScript chains exercise the core workflow. These timings cannot establish interactive performance on a large JSX map, a heavily annotated project or a particular device. They are separate from clean-extraction verification.

## Phase 10 integrated release on 14 December 2026

[Raw samples](phase10-measurements.json) and [setup](FINAL_ACCEPTANCE.md). Production build on Linux x86-64 with Chromium 158.0.8127.0. The shared environment exposed nine processors and about 9.7 GiB of memory. Node 24.24.0 and Vite 7.3.8 built the application. Each workload used three trials per size. The seven workloads include 69 trials. Results below are medians in milliseconds except counts and bytes.

### Primary gate

The `phase08_benchmark.py` TypeScript chain uses one node per file and one link between successive files. The 1440 by 960 browser measures opening from ZIP selection to graph attachment and two frames. Session timers record individual stages. They are independently sampled and need not sum to open time. Heap is a single usedJSHeapSize sample per page after opening, excluding some process and worker memory. It is not a peak.

| Files and nodes | Edges | ZIP bytes | Heap bytes | Extraction | Parse | Resolve | Construct | Metrics | Analysis | Open |
|---|---|---|---|---|---|---|---|---|---|---|
| 20 | 19 | 3274 | 15650120 | 11.1 | 24.8 | 2.4 | 0.1 | 1.5 | 42.9 | 279.4 |
| 200 | 199 | 33453 | 21616997 | 104.2 | 59.1 | 17.6 | 0.4 | 3.2 | 193.7 | 488.3 |
| 800 | 799 | 134853 | 18882989 | 389.6 | 159.2 | 103.7 | 1 | 7.3 | 657.4 | 1158.3 |

| Files | Layout | Render | Filter | Search | Save | JSON |
|---|---|---|---|---|---|---|
| 20 | 0.5 | 54.2 | 0.1 | 0.8 | 23.4 | 21 |
| 200 | 1 | 104.2 | 0.3 | 1.2 | 25.3 | 46.5 |
| 800 | 4.1 | 137.1 | 1 | 2.9 | 60.2 | 83.3 |

All medians passed. Open budgets at 20, 200 and 800 files were 1,800, 3,500 and 8,000 ms. Analysis budgets were 500, 1,500 and 4,000 ms. Shared ceilings were 1,500 for layout, 3,000 for rendering, 500 for filtering, 1,000 for search, 1,500 for saving and 2,000 for JSON export. These thresholds apply to the primary gate only.

### Additional workloads

The browser scripts use different actions and time boundaries. The incremental script changes one file and compares exports with a full import. The source search includes debounce. PNG download includes raster generation. The final column times the separate full dashboard workflow's risk view.

| Files | Reused | Update | Full | Source search | Regex | Compare | SVG | Markdown | PNG download | Risk |
|---|---|---|---|---|---|---|---|---|---|---|
| 20 | 19 | 14.2 | 48.4 | 194.3 | 193.4 | 74.4 | 51.9 | 75.0 | 1842.3 | 46.3 |
| 200 | 199 | 97.1 | 216 | 202.1 | 195.5 | 96.7 | 52.2 | 101.9 | 2448.6 | 39.7 |
| 800 | 799 | 469.2 | 655.5 | 200.4 | 300.4 | 184.1 | 36.5 | 130.5 | 2973.0 | 63.6 |

The layered renderer workload links files across groups of 20. The display can aggregate nodes and edges. Counts of rendered elements differ from the underlying graph. Table View and filtering remain available.

| Files | Edges | ZIP bytes | Open | Query | Display nodes | Display edges |
|---|---|---|---|---|---|---|
| 40 | 40 | 5757 | 306.9 | 48.1 | 40 | 40 |
| 100 | 160 | 15192 | 354.2 | 81.6 | 100 | 160 |
| 200 | 360 | 31298 | 650.7 | 133.8 | 200 | 360 |
| 400 | 760 | 64131 | 963.6 | 40.2 | 20 | 19 |
| 800 | 1560 | 129837 | 995.2 | 46.8 | 40 | 39 |
