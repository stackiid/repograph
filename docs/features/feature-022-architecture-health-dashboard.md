# 022 - Architecture health dashboard

Macro-phase 3. Baseline status PARTIAL.

## Observed boundary

Health counts lack complexity and rules. Evidence location: src/features/graph-explorer/LeftSidebar.tsx. Acceptance suite absent.

## Requirement

Create a dashboard for language distribution, graph size, unresolved edges, cycles, complexity indicators, architecture rule findings, and other implemented metrics. All values must come from real analysis. If a composite score is used, publish its formula and avoid misleading precision.

## Acceptance pending

dashboard empty/loading/error/success states and metric provenance tests.
