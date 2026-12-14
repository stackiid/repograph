# 052 - Storage manager and recovery

Macro-phase 7. Baseline status PARTIAL.

## Observed boundary

No corruption or quota recovery. Evidence location: src/core/persistence/indexedDbStore.ts. Acceptance suite absent.

## Requirement

Show local storage usage where browser APIs permit. Allow export/delete. Handle quota errors, corruption, transaction failures, unavailable/private browsing, and autosave recovery. Confirm destructive actions. Never promise permanent browser storage.

## Acceptance pending

simulated quota, corruption, transaction, and recovery tests with honest UI outcomes.
