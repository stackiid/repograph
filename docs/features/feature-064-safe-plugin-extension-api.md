# 064 - Safe plugin/extension API

Macro-phase 9. Baseline status PARTIAL.

## Observed boundary

No versioned extension contract. Evidence location: src/core/parsers/adapterRegistry.ts. Acceptance suite absent.

## Requirement

Define versioned contracts for parser adapters, analyzers, overlays, and exporters. Do not execute arbitrary uploaded JavaScript or load remote plugins by default. Extensions must be explicitly installed/registered through a safe, documented mechanism with failure isolation.

## Acceptance pending

API contract tests, compatibility/version checks, failure isolation, and security documentation. If safe third-party runtime loading cannot be provided without violating the frontend-only security model, implement a safe build-time/local adapter API and document the boundary.
