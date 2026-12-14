# Performance and resource use

The import path validates ZIP directory metadata before inflation, skips ignored or oversized content, reads one selected member at a time and bounds output by the declared byte count. The worker handles extraction, parsing, resolution and metrics. Cancellation terminates that job. The main-thread fallback yields between batches. A synchronous parser or metrics pass can delay cancellation there.

Files and edges have a canonical representation. Views are derived and memoized. React Flow renders visible elements only above 140 nodes. Folder grouping is separate from persisted data. Layout, view filtering, IndexedDB serialization and exporting still use the main thread. Search uses literal substring matching with a minimum of two characters for source queries, at most 120 matches and a 120-character preview. There is no user-supplied regular expression engine. Worst-case search can traverse all retained text.

The [resource table](SECURITY_AND_PRIVACY.md) gives byte, nesting, node and edge ceilings. ZIPs can be expensive even within those limits. Default Mermaid output uses at most 120 nodes. Other browser downloads are capped at 64 MiB. Prefer smaller imports and narrow views on constrained devices. There is no wall-time guarantee. See [measurements and limitations](../testing/PERFORMANCE_BENCHMARKS.md).

## Scoped analysis

Abort checks run between files in the reference index and during flow construction. Reference indexing yields after each batch of 128 files. Index construction stops with an actionable error at the first record beyond 200,000 references or 200,000 flows. Disabling symbol relationships omits those collections' contents. Re-export lookup stops after 64 distinct file/name pairs. The memoized views initially show 60 definitions or 40 calls. The reference preview shows 80 matches per definition. Trace selectors show the first 100 filtered matches and paths display 60 steps. Breadth-first tracing scans the eligible call edges and visits each reachable owner at most once. A dense graph may still cost significant time. See [Phase 2 results](../testing/PERFORMANCE_BENCHMARKS.md).
