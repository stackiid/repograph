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
