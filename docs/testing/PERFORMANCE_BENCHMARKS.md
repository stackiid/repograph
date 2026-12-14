# Phase 1 measurements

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
