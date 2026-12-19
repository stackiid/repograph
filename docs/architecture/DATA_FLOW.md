# From archive to workspace

1. The import hook aborts an older job. It accepts ZIP bytes, a local demo created by JSZip, explicit public repository requests or a snapshot. Snapshot import checks size before reading and bypasses parsing after validation.
2. An inline worker receives a versioned archive request. The directory reader validates entries before selecting files. The member reader bounds actual expansion and checks the CRC. The inventory records rejected paths, ignored directories, binary assets and limits. A common wrapper directory can be stripped.
3. Config lookup groups JS and TS configurations by directory. Package indexing reads local manifests. parseInventory chooses an adapter from the language classification, scans supported text and records a node for each retained file. A fatal parse is isolated to its file.
4. linkRelationships resolves syntax records against the local inventory and traces imported bindings. It groups evidence by the source and target pair. External names, ambiguity and unsupported expressions retain their own records and never generate placeholder targets. The definition catalog indexes local and exported names. Scoped observations and import bindings produce graph.references, including call sites. Argument, assignment and return records in graph.flows refer to a specific call ID. The symbol relationship setting controls both stages. The cycle detector and metrics engine enrich the resulting graph.
5. validateGraph checks the assembled graph and the receiving worker boundary. Progress is scoped to the current job. Abort terminates the worker. When worker creation or transport fails, local code reruns the same analysis with a visible diagnostic. Archive or parser errors do not cause a silent retry.
6. The app keeps the canonical graph separate from search, fold and layout projections. Folder IDs derive from directory paths. Selecting a folded link expands the view to the first contributing real edge. A file or evidence selection can open plain source text. A snapshot without source has limited preview and search.
7. Save validates a workspace and awaits transaction completion. Restore validates each record independently. A bad entry remains available in storage for recovery and produces a warning. Export uses the full graph for JSON and Markdown and the displayed selection for SVG, PNG, Mermaid and CSV.

## Meaning of results

A confirmed statement has static support for a local reference. Inferred links use name binding, package conventions or inferred source roots. Unresolved references lack a unique local target and can include ordinary external packages. Unsupported expressions require behavior outside the adapter. A mixed edge can contain confirmed imports and inferred calls. Read individual statements for confidence. Search with `state:confirmed`, `state:inferred`, `state:unresolved` or `state:unsupported`. Unsupported search also includes metadata-only files.

Project IDs distinguish new imports and survive save or export. Normalized paths identify files. Endpoint pairs identify edges. Symbol names and one-based locations identify declarations within a file. End positions are exclusive. Each reference ID uses the file path and its observation ordinal. Framework findings keep a rule, location and explanation with the file. See [schema compatibility](ADR/002-phase-two.md). A fresh analysis can produce new project IDs and timings. Renames and edited lines can change file and statement IDs. There is no cross-revision identity inference.

## Phase 3 analysis

Clean Babel syntax supplies a compact decision profile during parsing. The worker computes ordered cycle groups and shared file metrics from resolved edges. Graph and workspace validation accept older schema records through [the 1.2.0 migration](ADR/003-phase-three.md). The architecture dialog builds an in-memory projection over the full validated graph. A rule draft has no effect until validated, previewed and applied. Application produces a new graph with the selected entries, recalculated metrics and validated rules. Save writes that graph only after user action. Findings and risk rows are derived again after restore. Source-free JSON keeps structural records and configuration. Markdown reports the applied findings and evidence.

## Phase 4 view projection

Start with canonical files and links. Derive enabled evidence and confidence, discover the neighborhood, intersect file predicates, then limit edges to matching endpoints and optionally drop isolates. Retain this filtered list. Project folded members and internal links separately from boundary contributors. Layout and rendering consume projected records. Inspectors resolve original IDs. Table View consumes filtered originals. The path finder uses the full graph and enabled kinds. Explicit Save stores a sibling navigation record. Portable JSON continues to use the canonical graph alone.

## Phase 5 review flows

Import continues to produce a canonical graph. A source selection reads retained text by own key, checks type and length, and translates one-based coordinates into a bounded page. The symbol index maps recorded uses to declarations. Code scans canonical records independently of canvas filters. Input changes abort pending scans and clear stale hits.

Insights uses the project graph, focused file and saved project list. Opening source preserves dialog focus for return. Impact traverses incoming edges and joins symbol and test maps. Route and component panels join framework findings and optional selected-file syntax. Test links feed metrics, Impact and Tests. Comparison passes two independent inputs through validation and optional migration before matching paths, declarations and directed edges. Changing an input cancels a pending worker. Only the active response may update the dialog. Neither input is installed into the workspace.

## Phase 6 export and import paths

1. The dialog receives the canonical project and the ungrouped filtered files and links. The filtered view determines SVG, Mermaid and CSV. The canonical graph determines JSON, bundle, Markdown and report totals.
2. Presentation settings produce SVG text. A local Blob URL loads it as an image. Download uses the same string, while report preview uses the same image. The print model reads a bounded projection of the architecture dashboard.
3. Large data exports run as version 1 local worker tasks. A request consumes the source choice immediately. The UI checks response type and size, requests the download and revokes the Blob URL. Cancellation terminates the active worker or discards fallback results.
4. Opening a snapshot validates size, encoding, record shape, versions and semantic consistency before activation. The .repograph reader additionally verifies ZIP members and the manifest. Comparison passes the result to the existing diff without activating it. A new import never writes a saved workspace by itself.

## Phase 6.1 PNG

Filtered files and links feed the shared diagram scene. Project counts, analysis date and display identity come from the full graph. The preview uses the same poster plan as the export. Download sets a fresh UTC timestamp, decodes local vector artwork at final dimensions and encodes strips to one PNG. The export hook owns cancellation. Unmount aborts the active job and releases image resources. There is no change to imported records or workspace state.

## Phase 7 state changes

1. Read keys and records in one transaction. Validate each row independently, sort projects by descending save time and join views by workspace ID. Show invalid keys separately. A refresh generation prevents older requests from replacing newer responses.
2. Capture the explicit filter state, layout and selection. Apply changes after checking that the project exists and the view revision still matches. Publish the new record to the UI only on transaction completion. The optional draft uses the same checks. A stale revision needs a refresh.
3. On restore, discard absent node, edge, focus, group, folder and extension IDs from the applied state. Keep the original named view until the user chooses to update it. Preserve the query text even when no files match.
4. On Update ZIP, read and validate every member as usual. The worker can reuse cloned parser results. Recompute resolution, indices, cycles, findings and metrics. Validate the graph, restore the project ID, name and rules, and reconcile the active view. A failed or cancelled update leaves the current graph open. Saving the revised graph is explicit.
5. Offline launch is independent of the workspace. Fetch the app from the network first and use a verified cached response on a connection failure or server error. A failed offline integrity check shows a recovery message when the network is unavailable.

## Phase 8 processing boundaries

1. Local-only policy gates the public action before requests. Toggling it aborts a pending public job. Local archive extraction receives only resource and graph options.
2. The worker validates scanner exclusions, retains original source separately and masks eligible text before configuration, parsing and linking. Findings carry public previews. Excluded files still participate in analysis. Local-only options stay outside serialized graphs.
3. Optional edge construction timing travels with a successful worker reply. The UI associates recent operation durations and failure categories with the timing record in memory. Save still uses the original workspace contract.
4. Review diagnostics creates a fresh scalar-only JSON string. Approval releases that exact string through the download helper. Cancel discards the preview, each download resets consent and no server receives the result.

## Phase 9 workflows

1. A landing or project context produces a typed action list. The opening shortcut respects focus and user preferences. Palette commands invoke the same workflow callbacks as other controls. Project activation resets the open palette, previous overlay, navigation and selection.
2. The guide can open a built-in sample in an isolated analysis. Display and guide state use local preferences. Samples enter saved storage only on explicit Save.
3. Registered parsers produce the usual typed records. Other extension roles consume frozen projections. Overlays apply temporarily by file ID and exporters offer a user-triggered download.
4. Profiles consume the selected graph and produce sorted review flags. A JSON import changes only the editor draft. Named profiles use separate, versioned browser storage.
5. Decisions are private children of a saved view book. Writes check the project and revision before committing. Rename updates the target and deletion detaches it. The view export is a separate projection and omits the journal.
6. The component index joins source references with the symbol catalog. Expand a site to inspect prop evidence on demand. Unknown bindings are kept separate from linked uses.

## Phase 10 restore and save

A decoded graph passes structural and relationship checks before migration. A successful local open keeps the saved revision in the app. An unrelated import with a matching ID requires replacement confirmation. Save validates the payload, reads the expected key or row and writes within one transaction. A completed transaction updates the in-memory revision and dashboard. A mismatch aborts with a recovery message and the open graph stays available for export. No code from a snapshot is run.
