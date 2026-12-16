# 005 - Local source search and graph comparison

Accepted 2026-12-13 for Features 035 through 042.

## Context

Local ZIP contents and snapshot data are untrusted. Workspaces may omit every source string. The application must stay deployable as a single static HTML file and preserve the existing portable graph format.

## Decision

Use text children, fixed highlighting and explicit page boundaries. Keep searches cancellable between bounded batches. Restrict regex to a finite-state subset with a work budget. Project symbol, impact, route, component and test relations from existing evidence. Reuse the parser for short selected files. Avoid storing a second copy of source or ASTs. Compare snapshots with a versioned inline worker, a visible local fallback and the shared validation and migration path.

## Consequences

No new runtime dependencies or storage fields. Complex regex patterns are unsupported. Search limits and inferred links are visible. A worker may duplicate graph memory. Earlier snapshots can lack source or newer findings. A declaration move or formatting edit can appear as a difference. Keep possible renames separate from confirmed path changes. Review results against the original code.
