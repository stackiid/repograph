# 014 - Circular dependency detector

Macro-phase 3. Baseline status PARTIAL.

## Observed boundary

Large graph and exact path tests. Evidence location: src/core/graph/cycleDetector.ts. coreEngine.test.ts (partial).

## Requirement

Use a deterministic, tested strongly connected component or equivalent algorithm. Show exact cycle members and paths, including self-loops, multiple cycles, disconnected graphs, and large graphs.

## Acceptance pending

deterministic algorithm tests and evidence in UI/report.
