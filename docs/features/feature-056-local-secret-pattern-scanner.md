# 056 - Local secret-pattern scanner

Macro-phase 8. Baseline status PARTIAL.

## Observed boundary

Masking exists, exclusions and leak tests missing. Evidence location: src/core/security/secretScanner.ts. coreEngine.test.ts (partial).

## Requirement

Detect possible keys/tokens locally using maintainable patterns. Mask matched values in UI and diagnostics. Avoid logging or network transmission. Support exclusions and explain false positives/negatives. Do not market it as a complete security audit.

## Acceptance pending

synthetic match fixtures, masking tests, false positives, exclusions, and no leakage tests.
