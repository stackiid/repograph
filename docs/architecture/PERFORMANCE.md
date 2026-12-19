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

## Phase 5 UI budgets

All character counts here refer to UTF-16 units. Viewer and search accept up to 4 Mi units per text. The importer may apply lower configured byte limits. Store one index per 80-line page and show long lines in 8,192-unit parts. Color short lines up to 2,048 units. Additional JSX and consumer inspection stops at 256 Ki units per selected file.

Debounce for 180 ms. Yield to timers at file or record boundaries after about 8 ms or 128 Ki text units. This is a scheduling target. A single operation can exceed it. Text and regex search stop at 32 Mi source units, 500,000 records or 200 hits. Lines beyond 16,384 units are skipped. Regex also stops at 32 Mi line-length times pattern-length units. Queries are limited to 256 units, or 128 for patterns.

Compare in an inline worker by default. Validated snapshots can still require memory for both graphs and their maps. A synchronous fallback can delay input. Changed source spans share one sweep across sorted declaration boundaries. Impact builds reverse adjacency once and expands individual paths on request. See [repeated measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Phase 6 output limits

See [format limits](../contracts/FORMATS.md) and the [production measurements](../testing/PERFORMANCE_BENCHMARKS.md). Diagrams are bounded before layout. SVG preview retains only the current Blob URL. Mermaid uses a sorted subset. The print projection limits sections and rows and never inserts the graph source map into print markup. JSON, CSV, Markdown and portable archives use an inline module worker by default. Cloning data, holding two comparison inputs and image decoding still consume browser memory. A synchronous operation can delay cancellation in the announced local fallback. Use smaller imports or filter the diagram when needed.

## Phase 6.1 PNG

Limit each dimension to 16,384 pixels, the strip to 1,048,576 pixels and the compressed download to 64 MiB. PNG uses the SVG data and artwork limits. The default long edge is 8,192 pixels. The renderer retains compressed chunks and yields between strips. The budget is not a cap on browser caches, decoding, compression buffers or viewer memory. See [measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Phase 7 storage and revision costs

A dashboard load reads all saved workspaces into memory. Each project summary counts nodes and findings once per record reference. A view write reads the project key and its own small companion record. Recovery waits for 750 ms of inactivity. The view book allows 100 named entries and 2 MiB total serialized UTF-8 data including its draft. Browser quota is shared by the origin.

ParserSession budgets 16,777,216 UTF-16 code units for path, source, serialized outputs and configuration. This is a retention budget. Actual peak memory can be higher during parsing, cloning and validation. Overflow discards the pending generation. Checking a warm generation scans the cached data. All archives still undergo extraction and full graph reconstruction. See the [measured revision and browser timings](../testing/PERFORMANCE_BENCHMARKS.md).

## Phase 8 stage timings

The Diagnostics panel reads five existing analysis fields and seven optional session fields. Extraction includes archive checks. Parsing times the file adapter pass. Resolution includes relationship linking, reference indexing and flows. Construction measures the part that finalizes grouped edges. Metrics includes cycles. Total includes extraction and the masked analysis pass through metrics, before final graph validation.

Layout times computation. Render spans the end of layout through two frame callbacks. Filter covers file search and filtering. Code search excludes debounce. Save includes transaction completion. Generated file export ends at the browser download request. Printing, clipboard and direct SVG preview actions are outside this sample. Reopen the panel after an operation to refresh. Missing timings read Not measured. Imported analysis times may describe a different environment.

Per-session data uses weak references keyed by analysis timing records. No history or telemetry leaves the browser. Scanning and display masking add work proportional to text checked and can allocate extra strings. See [three fixture sizes and budgets](../testing/PERFORMANCE_BENCHMARKS.md).

## Phase 9 costs

Registration and alias checks are linear in the command count. Project command search returns at most 25 files. Profile evaluation counts JSX sites once, traverses files and recorded candidates and sorts the resulting flags by file, line and reason. Large profiles still run synchronously. The journal has at most 100 entries. The design map groups uses by declaration identity, sorts candidates by reuse and initially displays up to 40 rows per list. Prop inspection is on demand with an eight-file cache of prop summaries, up to 256 Ki characters per eligible input and 40 explicit names per site. These limits do not measure peak browser memory. See [benchmark results](../testing/PERFORMANCE_BENCHMARKS.md).
