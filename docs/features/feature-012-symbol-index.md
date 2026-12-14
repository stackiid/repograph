# 012 - Symbol index

Macro-phase 2. Baseline status PARTIAL.

## Observed boundary

Per-file symbols lack a global scope index. Evidence location: src/features/inspector/RightInspector.tsx. Acceptance suite absent.

## Requirement

Build a stable symbol index for functions, classes, methods, interfaces, types, exports, components, and references where parsers support them. Include source spans, scope, stable snapshot identity, and relationships. Support symbol lookup and navigation.

## Acceptance pending

symbol IDs are deterministic for the same snapshot; definitions and references are tested across files and language adapters.
