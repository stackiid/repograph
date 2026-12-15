# Phase 3 implementation plan

2026-12-12. Baseline is RepoGraph_Phase_2_Verified.zip, SHA-256 912a036c05ed20cc71c1f41b05c3a19d1bfaff4888c425be2e8814f4890ddaca. The 248 files matched. TypeScript, 95 tests, 124-module boundaries and the browser build passed (1,997.81 kB, gzip 617.23 kB). No lint command. Keep the static application and existing dependencies.

| ID | Baseline and implementation step | Evidence required |
|---|---|---|
|014|Recursive SCC traversal risks stack failure. Replace with ordered iterative passes and exact closed paths.|Self-loop, overlapping and separate cycles, reversed input, long chain, report and edge inspection.|
|015|Degree-only orphan test. Add automatic or explicit roots, route, export and reference checks.|External consumers, dynamic loading, saved roots, used declarations.|
|016|Inconsistent roots. Share entry set with multi-source traversal.|Shortest direction, disconnected and cyclic cases, path evidence.|
|017|Expose fan-in, fan-out, instability and folder cohesion.|Hand counts, contributor IDs, zero denominators.|
|018|Replace opaque weights with normalized directed degree.|Hand values and ordering with cycles and isolates.|
|019|Add versioned layer allow lists.|Valid directions, exceptions, invalid references, persistence.|
|020|Add independent ownership, allow and deny policy.|Overlap, folder boundaries, exclusions and one-way exceptions.|
|021|Collect branch and nesting indicators from Babel, reuse function spans.|Comment and string decoys, nested syntax, unavailable states.|
|022|Build a dashboard over the complete graph.|Provenance, empty/error states and responsive inspection.|
|023|Add an inspectable risk matrix.|Stable order, measurable explanations and threshold boundaries.|
|024|Build a local editor with presets, validation, preview, JSON and explicit workspace persistence.|Invalid and stale drafts, round trips, recovery and browser workflows.|

Use one versioned schema and recompute derived results from validated graph data. Keep old v1.0 and v1.1 records readable. Review network and exports, keyboard operation, accessibility, cancellation, scale and storage failures. Run focused fixtures, all regressions and clean extraction checks. Deliver the full archive and report and stop.
