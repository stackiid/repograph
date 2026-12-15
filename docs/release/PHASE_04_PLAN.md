# Phase 4 implementation plan

2026-12-12. Phase 3 input SHA-256 2dbfbb671fe57762937af6540af9e7fccbd47686f063d5c567a9d5fc9aa4d723. Byte verification passed for all 293 files. TypeScript, 119 tests, 155-module boundary audit, Vite build (2,047.85 kB, gzip 633.34) and nine chain benchmark runs passed. No lint configuration. The targeted renderer benchmark ran before product edits. Median first display was 308.6, 474.5, 484.7, 1189.1 and 1311.2 ms at 40, 100, 200, 400 and 800 files. Measure after the same workloads. Use existing React Flow, local storage and test tools. Do not change the analysis schema or upload repository data.

| ID | Baseline gap and intended action | Verification |
|---|---|---|
|025|Split three existing layouts, add circular and tree, avoid repeated whole-graph scans.|Stable IDs, geometry, disjoint components, rings and long chains.|
|026|Expose incoming, outgoing and both with hop control and reset.|Directional fixture and no graph mutation.|
|027|Directory folding drops hidden connections. Add lossless grouping by folder, package and feature.|Track every real link once, including loops. Inspect members and restore nested groups.|
|028|Trace by direction and relationship kinds.|Disconnected, cyclic, filtered, reversed and highlighted paths.|
|029|Combine bounded field and numeric predicates.|Invalid terms, empty states, intersection and scale.|
|030|Unify palette, breadcrumbs, selection, explicit fit and keyboard help.|Focus, typing, hidden targets and history.|
|031|Add persisted presentation controls to existing themes and motion options.|Validate storage, contrast, keyboard and reduced motion.|
|032|Use baseline thresholds for detail, culling and automatic overviews.|Repeat identical workloads and verify original graph records.|
|033|Project-scoped history, pins and named bookmarks.|Add, rename, remove, reopen, stale paths, unavailable storage and clear.|
|034|Build a complete semantic legend from renderer metadata.|Coverage tests plus mobile, keyboard and accessible alternatives.|

Validate focused fixtures in order, then all old workflows, hostile inputs, accessibility, production benchmarks, registry, file inventory, ZIP and clean build. Stop after Phase 4.
