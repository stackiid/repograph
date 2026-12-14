# 045 - JSON/CSV graph export

Macro-phase 6. Baseline status PARTIAL.

## Observed boundary

JSON and CSV need hostile input checks. Evidence location: src/core/export/exporters.ts. coreEngine.test.ts (partial).

## Requirement

Define versioned JSON schemas and safe CSV escaping. Make source inclusion explicit and off by default where appropriate. Support validation and round-trip behavior.

## Acceptance pending

round-trip, malformed-input, compatibility, CSV injection, and escaping tests.
