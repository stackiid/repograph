# Performance and capacity

Performance depends on graph shape, source size, link density, available memory and the browser. A single large generated file can cost more to inspect than hundreds of short modules. Always record file and link counts, the layout, viewport, zoom, browser and whether the cache was warm.

## Local ZIP resource limits

Local ZIP import and Update ZIP read the end record, directory and headers in bounded ranges. Stored source is read per member and DEFLATE output is checked against the declared size and checksum. Ignored assets are skipped after header checks. The 1 GB local compressed maximum and 4 GiB total declared limit are independent of the 150 MiB default input budget for analysis. Remaining capacity on the device can be lower. A large source-heavy ZIP can require limited analysis even if its compressed size fits. See [browser checks](TESTING.md#major-41-acceptance-checks) and [privacy and storage](PRIVACY_AND_STORAGE.md).

Python syntax recognition shares the existing tree traversal. The package index is recomputed on revisions so local modules and dependency changes can affect previously unchanged files. Technology evidence is bounded at 4,096 findings per file and 200,000 per graph. Diagnostics identify truncation.

## Graph and ZIP implementation

- The ZIP reader prefetches at most six eligible small deflate members with a 128 KiB per-member ceiling. It preserves order, checksums, exclusions, cancellation and file limits.
- Layouts reserve routing space. Layered flow wraps extreme aspect ratios into ordered columns for large projects. For 700 or more original files the default automatic folder fold is bypassed. Manual grouping, saved filters and search are available. The earlier automatic folder summary still applies to medium maps where useful.
- A map with at least 200 visible nodes or 500 visible links uses the scalable renderer. An inline worker receives anonymous endpoints and rectangles. Stale work is discarded and worker failure falls back to the same local planner.
- A bounded overview image and camera replace document elements for every edge. The file cards remain interactive through coordinate picking. At 37% zoom the detail view mounts just the visible area and a small margin. It caches paths, skips off-screen segments, and limits animated signals. This reduces rendering work without removing relationships from analysis, navigation or downloads.
- The planner assigns horizontal and vertical tracks across the complete view. Only non-overlapping intervals reuse a lane. The center line stays clear of incoming branches from other rows. SVG and PNG use the same planner with their own card heights. After manual placement, large maps settle on a vacant grid cell. Small maps allow free dragging and use obstacle routing for arbitrary positions.
- Table shows 100 files per page for lists above 500. The inspector and individual relationship controls remain available. The detail view restores the selected file's page on entry.


## Reading a slow session

1. Check stage progress. Public download time and parsing time measure different work. Import a local ZIP to isolate file analysis.
2. Compare retained, excluded and metadata-only counts. Inspect Health for parser warnings and unresolved names. A smaller graph after a limit change may represent less coverage.
3. Switch from the overview to one neighborhood. Test Fit, center, selection, drag when unlocked and table pagination. Record any control that blocks input separately from optional replay.
4. Compare a fresh import with Update ZIP. Unchanged parser records can be reused, but graph-wide resolution or configuration changes can invalidate work.
5. For export pressure choose a smaller selection or raster size. Pixel count grows with both image dimensions. A small compressed download can still require substantial memory to prepare.

## Boundaries

The [resource table](PRIVACY_AND_STORAGE.md#input-and-output-boundaries) covers archive and graph limits. Static scanners stop on unusually long lines or after the file budget. Inspect warnings before assuming complete coverage. Default view policy switches to compact details at 100 nodes or 160 edges and limits automatic labels on dense maps. View filtering leaves the full project intact.

## Repeat the measurement

Use the [test environment](TESTING.md) and run `npm run benchmark` on an idle machine. Inspect [the benchmark driver](../tests/browser/phase08_benchmark.py) for exact workloads and limits. [Large project checks](../tests/browser/phasemajor1.py) exercise a synthetic archive with 1,500 files and 5,040 links. [Routing tests](../src/test/exploration/pipelines.test.ts) exercise lane separation and cycles.

The following JSON files are historical observations, each tied to a different earlier build. Use the same fixture and browser before comparing results. They give no guarantee for another device.

- [Phase 8](testing/phase08-measurements.json)
- [Phase 9](testing/phase09-measurements.json)
- [Phase 10](testing/phase10-measurements.json)

## Cost of a private review

Map-only uses the existing source-free snapshot projection. Opening Save estimates serialized sizes and can allocate temporary strings. Restoring a masked original for an explicitly authorized copy can require another bounded local read. A private page includes its workers and fonts, so extract once and keep local backups of large workspaces. Run `npm run benchmark` alone after browser checks. See the external evidence package for host-specific medians, distinct from the deliberate presentation countdown.

## Defeat 2 measurements

Run `python -B tests/browser/folder_benchmark.py` separately after a production build. The pairs, zip and shapes arguments select individual workloads. The unchanged gate is `npm run benchmark`. The new runs compare five fresh and incremental 800-file analyses and retain wall time separately. Search and selection record two warm-up interactions and 30 timed requests on a 2,500-file chain. Use nearest-rank p95. A browser JS heap estimate excludes some workers and graphics memory.

Directory batches read at most 64 entries or 4 MiB plus the single-file exception. Handles are checked in groups of 24. Verification checks six pairs at a time. Exact-source cache state remains bounded to 16 million binary units (16 Mi units). A worker can keep 4 MiB of validated compressed and expanded ZIP members. Per-scene card indexing, bounded labels and revision-keyed adjacency keep repeated work local. Diagnostics shows inventory/read, parsing, relinking, construction, layout and interaction timings. Picker time and post-analysis verification are outside the analysis total.

## Review budgets

Two maps and their available text can coexist during review. Select a single declaration to narrow expensive traces. Automatic starting points scale down from 48 with index size. Findings are bounded per section and exports are bounded separately. Check limit notices before relying on an absence. Use smaller scope or source-free snapshots on constrained devices. The large ZIP admission limit is not a memory guarantee for a pair of maps.

## Local reads in Defeat 3

Within the existing 64-file and 4 MiB read window, up to four ordered groups of 16 can read concurrently. Each group validates its length. The final directory check and cancellation still apply. If a worker receives a ZIP Blob it cannot read, the tab can retry once using bytes up to 8 MiB within the configured limit. Larger archives use the existing bounded local reader with a main-thread warning. A worker that can read the archive reports normal analysis errors without this retry.
