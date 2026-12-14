# 049 - Shareable `.repograph` snapshots

Macro-phase 6. Baseline status PARTIAL.

## Observed boundary

v1 round trip lacks hostile validation. Evidence location: src/core/export/exporters.ts. coreEngine.test.ts (partial).

## Requirement

Create a versioned local analysis-only format and optional full-source bundle. Validate schema, size, paths, and contents. Make source inclusion explicit. Treat imported snapshots as hostile input.

## Acceptance pending

safe round-trip, migration, malformed snapshot, traversal, oversized archive, and source inclusion choice tests.
