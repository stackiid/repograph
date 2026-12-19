# 052 - Storage manager and recovery

Macro-phase 7 | COMPLETE | Priority High | Verified 2026-12-13

Related features and dependencies include 003, 004, 049, 050 and 051. See [ADR 007](../architecture/ADR/007-phase-seven.md).

## Problem and user story

Explicit save and clear existed, with no usage panel, individual damaged row cleanup or recoverable view draft. As a developer with limited browser storage I want to export important work before cleaning up and recover my last saved draft after a reload.

## Behavior and scope

Show the estimated project and view payload separately from site-wide usage and quota. Let users download analysis without source or export named views. Revalidate damaged rows before deleting them. Confirm destructive actions. Optional recovery saves one draft for the current project after 750 ms of inactivity.

## Interface and accessibility

Limits and privacy shows reading, retry, unavailable estimate, quota and failure states. A labeled progress meter includes numeric text. A recovery draft can be opened or discarded with confirmation for deletion. Autosave starts off each session. A failed autosave stops further automatic writes. Cancelling removal keeps the original.

## Contracts, persistence and privacy

Use IndexedDB completion and abort events to distinguish a committed write from a failed request. A draft shares the version 2 book and never saves a graph. navigator.storage.estimate is optional. Removing a project deletes its companion in the same transaction. Clear Local Data also attempts to remove preferences and reports failure separately. The offline cache has separate controls. This operation sends no project data over the network. No new package dependencies.

## Performance

Draft writes are debounced and use only the companion record. Storage refresh queries quota on demand. Saving an 800-file test project took a median 213.1 ms including browser acknowledgement. See [measurements and environment](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation

- `src/core/persistence/database.ts` (added)
- `src/core/persistence/catalog.ts` (added)
- `src/core/persistence/indexedDbStore.ts` (changed)
- `src/core/persistence/repair.ts` (added)
- `src/features/workspaces/storage/StorageManager.tsx` (added)
- `src/features/workspaces/storage/StorageMeter.tsx` (added)
- `src/features/workspaces/views/RecoveryControls.tsx` (added)
- `src/features/workspaces/views/useRecovery.ts` (added)
- `src/features/settings/SettingsPrivacyModal.tsx` (changed)
- `src/app/App.tsx` (changed)

No files removed. See the [full change inventory](../release/CHANGES_07.md).

## Verification

Tests added in `src/test/workspaces/storage.test.ts` and `tests/browser/workspace_checks.py`. The integrated browser entry point is `tests/browser/phase07.py`.

| Command | Result |
|---|---|
| `npx --no-install tsc --noEmit` | Passed |
| `npx --no-install vitest run` | 202 tests passed |
| `npm run build` | Passed |
| `python -B tests/browser/phase07.py` | Passed under Chromium with six axe checks |
| `python -B tests/browser/phase01.py` | Abort and unavailable storage passed |

## QA walkthrough and observed outcomes

Enable session recovery, change layout, filter and draft notes. Wait for confirmation, reload, restore and discard the draft. Simulate quota, blocked access and transaction abort. Insert a damaged record beside a valid one, export the good project and remove the damaged row.

Draft text and circular layout were recovered after reload. Denied storage, simulated quota and transaction abort produced errors. Healthy records survived damaged-row removal. The downloaded analysis had an empty source dictionary. The browser steps ran under automation. See the [manual checklist](../testing/MANUAL_QA.md).

## Acceptance

- [x] Browser usage is optional and eviction risk is visible.
- [x] Export, confirmation, recovery, corruption, denied storage, quota and transaction failure checks passed.

## Limitations and recovery

Estimates exclude damaged payloads and database overhead. No permanent storage guarantee. Browser eviction and private sessions can lose data. A draft must commit before closing. Save revised graphs explicitly. Damaged projects require a good backup or reimport. See [compatibility and rollback](../architecture/ADR/007-phase-seven.md) and the [verification report](../release/PHASE_07_REPORT.md).

## Phase 10 verification

A workspace save compares the opened revision in a single IndexedDB transaction. On conflict export open work and reload. See [Feature 070](feature-070-integrated-acceptance-and-release-hardening.md).
