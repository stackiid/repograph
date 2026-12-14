# 015 - Dead-code and orphan candidates

Macro-phase 3. Baseline status PARTIAL.

## Observed boundary

Orphan heuristic lacks configurable entries. Evidence location: src/core/graph/metricsEngine.ts. Acceptance suite absent.

## Requirement

Use entry points, exports, routes, symbols, and references to identify possible unused code. Mark all results as candidates because runtime registration, reflection, dynamic imports, and external consumers may be invisible.

## Acceptance pending

entry-point assumptions are configurable/documented; false-positive and false-negative cases are tested.
