# 009 - Python support

Macro-phase 2. Baseline status PARTIAL.

## Observed boundary

Line scan lacks general syntax validation. Evidence location: src/core/parsers/pythonAdapter.ts. coreEngine.test.ts (partial).

## Requirement

Parse Python modules and common syntax, extract imports, definitions, references where statically possible, and resolve common absolute/relative imports and package layouts. Document dynamic imports, reflection, namespace packages, and runtime limitations.

## Acceptance pending

fixtures for modules, packages, relative imports, aliases, cycles, syntax errors, and unresolved imports.
