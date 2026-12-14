# 037 - Full-project search

Macro-phase 5. Baseline status PARTIAL.

## Observed boundary

Bounded substring results lack regex cancellation. Evidence location: src/features/graph-explorer/LeftSidebar.tsx. Acceptance suite absent.

## Requirement

Search source text, identifiers, filenames, and safe regular expressions. Apply resource limits, cancellation, binary exclusion, malformed-regex handling, and clear result counts.

## Acceptance pending

regex safety and resource-bound tests; search remains responsive on benchmark repositories.
