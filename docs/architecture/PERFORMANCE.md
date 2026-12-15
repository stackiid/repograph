# Performance and resource use

The import path validates ZIP directory metadata before inflation, skips ignored or oversized content, reads one selected member at a time and bounds output by the declared byte count. The worker handles extraction, parsing, resolution and metrics. Cancellation terminates that job. The main-thread fallback yields between batches. A synchronous parser or metrics pass can delay cancellation there.

Files and edges have a canonical representation. Views are derived and memoized. React Flow renders visible elements only above 140 nodes. Folder grouping is separate from persisted data. Layout, view filtering, IndexedDB serialization and exporting still use the main thread. Search uses literal substring matching with a minimum of two characters for source queries, at most 120 matches and a 120-character preview. There is no user-supplied regular expression engine. Worst-case search can traverse all retained text.

The [resource table](SECURITY_AND_PRIVACY.md) gives byte, nesting, node and edge ceilings. ZIPs can be expensive even within those limits. Default Mermaid output uses at most 120 nodes. Other browser downloads are capped at 64 MiB. Prefer smaller imports and narrow views on constrained devices. There is no wall-time guarantee. See [measurements and limitations](../testing/PERFORMANCE_BENCHMARKS.md).

## Scoped analysis

Abort checks run between files in the reference index and during flow construction. Reference indexing yields after each batch of 128 files. Index construction stops with an actionable error at the first record beyond 200,000 references or 200,000 flows. Disabling symbol relationships omits those collections' contents. Re-export lookup stops after 64 distinct file/name pairs. The memoized views initially show 60 definitions or 40 calls. The reference preview shows 80 matches per definition. Trace selectors show the first 100 filtered matches and paths display 60 steps. Breadth-first tracing scans the eligible call edges and visits each reachable owner at most once. A dense graph may still cost significant time. See [Phase 2 results](../testing/PERFORMANCE_BENCHMARKS.md).

## Phase 3 resource use

After ordering adjacency and IDs, the iterative SCC passes take linear work in nodes and edges. Representative closed paths stay within disjoint groups. Requesting another path searches one component. Depth uses a queue cursor and sorted neighbors. Directory counts use one pass over directed pairs. Project and snapshot validation recomputes topology for integrity. Rule checks index literal path segments and use a bounded bit mask for matching directional exceptions. The 64 KiB rule limit bounds the pairwise overlap check. Policy matching, sorting, validation and report building still require main-thread work on interactive previews and exports. Most lists initially render 40 rows or fewer. A long selected path and complete Markdown can still be large. See [measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Phase 4 view cost

Build adjacency once per neighborhood or trace. Group membership uses path ancestry and one ordered-pair bucket per boundary connection. Use iterative traversal and preserve original filtered lists for inspection. Limit query length to 256 characters and 12 terms. Initially show 150 matching tree entries and 25 palette files. Native table rows remain complete. Initial card detail, labels, culling and folding are justified in the [measured renderer comparison](../testing/PERFORMANCE_BENCHMARKS.md).
