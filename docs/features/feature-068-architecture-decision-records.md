# 068 - Architecture decision records

Macro-phase 9 | COMPLETE | Required | Completed 2026-12-14

Related features and dependencies include 050-054, 055-060, 061. See [ADR 009](../architecture/ADR/009-phase-nine.md).

## Problem and user story

Saved views held notes but lacked a project journal with independent records, search and module links.

As a maintainer I want to capture my own reasoning and find it later alongside the relevant file and saved view.

## Scope, behavior and states

Added Markdown decisions and notes to saved projects. Create, edit, search, link, unlink, navigate, explicitly download or delete an entry. A view rename updates links and its removal detaches them without deleting entries.

Unsaved workspaces prompt for local Save. Filter authored entries by text, kind or link. Empty matches and unavailable modules are explicit. Validate and commit through the existing book revision check. Cancel an edit without changing saved data. Confirm deletion.

## Interfaces, storage and privacy

The version 2 IndexedDB view book accepts an optional version 1 journal with up to 100 entries inside the 2 MiB book limit. Each entry links at most one module and one view. Older books open without the field. Entries remain inert text. Project and view exports omit the journal. Only explicit Markdown export includes it.

## Accessibility and performance

Labeled controls, search and status messages support keyboard use. Bounds on titles and bodies limit storage and search work. Authorship stays with the user. No intent is inferred or sent to a remote service. See the [measured baseline and regression results](../testing/PERFORMANCE_BENCHMARKS.md) for project-level costs.

## Implementation files

- `src/core/decisions/records.ts` (Added)
- `src/core/decisions/markdown.ts` (Added)
- `src/core/persistence/views/actions.ts` (Changed)
- `src/core/persistence/views/schema.ts` (Changed)
- `src/features/decisions/DecisionEditor.tsx` (Added)
- `src/features/decisions/DecisionsPanel.tsx` (Added)

No files removed. See the [full inventory](../release/CHANGES_09.md) for shared changes.

## Tests and verification

- `src/test/workflows/decisions.test.ts` (Added)
- `tests/browser/decision_checks.py` (Added)

`npm run verify` passed with 227 tests across 60 files. `python -B tests/browser/phase09.py` passed four workflows with eight axe scans. Both the setup and command results are in the [phase report](../release/PHASE_09_REPORT.md).

### Reproduction and observed result

Save a project and view, link a decision to both targets and rename the view. Inspect project and view exports, reload, search, export Markdown, edit into a note, unlink both targets and delete.

The renamed link persisted and search found the body across case changes. Script text was inert and escaped on download. Project and view exports excluded the entry. Detaching, editing and deleting passed.

### Acceptance

- [x] Linked entry creation, edits and deletion passed.
- [x] Search, persistence and link lifecycle passed.
- [x] Export boundaries and hostile text checks passed.

## Limitations and recovery

Switching tabs can discard unsaved drafts. Reopen on revision conflicts. Export entries before project deletion or downgrade because older clients can reject journal fields. Markdown is escaped for review and cannot restore the full editor state. See the [release procedure](../release/RELEASE_PROCESS.md) for build rollback.
