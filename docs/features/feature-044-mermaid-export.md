# 044 - Mermaid export

Macro-phase 6. Baseline status PARTIAL.

## Observed boundary

Mermaid lacks direction control. Evidence location: src/core/export/exporters.ts. coreEngine.test.ts (partial).

## Requirement

Export supported graph subsets with escaped labels, stable IDs, direction options, and size limits. Clearly report omitted/unsupported graph elements.

## Acceptance pending

syntax fixtures for special characters, duplicate labels, cycles, and truncation.
