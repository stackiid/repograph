# 013 - Call graph and static data flow

Macro-phase 2. Baseline status PARTIAL.

## Observed boundary

Imported name links lack data-flow paths. Evidence location: src/core/analysis/analyzeProject.ts. Acceptance suite absent.

## Requirement

Build statically detectable call relationships and limited data-flow relationships. Resolve direct calls when possible; represent dynamic dispatch, reflection, callbacks, higher-order functions, unresolved symbols, and ambiguous targets honestly. Do not claim full runtime call graphs or taint analysis. Provide traceable paths and explanations.

## Acceptance pending

fixtures distinguish proven direct calls from inferred/unresolved calls; limitations and false-positive/negative risks are documented.
