# 069 - Design-system relationship map

Macro-phase 9 | COMPLETE | Required | Completed 2026-12-14

Related features and dependencies include 009-024, 035-042, 061. See [ADR 009](../architecture/ADR/009-phase-nine.md).

## Problem and user story

The app exposed per-file JSX and framework evidence without a project-wide consumer index.

As a UI maintainer I want to trace a component to its consumers and inspect the evidence before changing its public props.

## Scope, behavior and states

Added a searchable component and consumer map to Insights. Group resolved JSX sites by defining symbol, count distinct consumer files and repeated uses, show framework evidence and list unassigned uses separately.

Use the existing binding resolver for direct uses, aliases and supported re-exports. Keep identical names with different definitions separate. Resolve prop names on demand by source line and column. Show unavailable source, missing index, unknown spreads and unmatched bindings explicitly. Source links open read-only evidence.

## Interfaces, storage and privacy

Reuse is derived from the in-memory graph. The prop reader uses local source and the syntax adapter, with no value evaluation, persistent cache, new export fields or network traffic. Static evidence can survive source-free snapshots.

## Accessibility and performance

Text counts, search and labeled source controls support keyboard users. Lists bound initial results. Syntax inspection covers up to 256 Ki characters per file and 40 explicit names per site. The local cache holds eight files. See the [measured baseline and regression results](../testing/PERFORMANCE_BENCHMARKS.md) for project-level costs.

## Implementation files

- `src/core/design/reuseMap.ts` (Added)
- `src/core/design/propEvidence.ts` (Added)
- `src/features/design/DesignPanel.tsx` (Added)
- `src/features/design/UsageEvidence.tsx` (Added)
- `src/features/design/design.css` (Added)
- `src/features/insights/InsightsDialog.tsx` (Changed)

No files removed. See the [full inventory](../release/CHANGES_09.md) for shared changes.

## Tests and verification

- `src/test/workflows/design.test.ts` (Added)
- `tests/browser/design_checks.py` (Added)

`npm run verify` passed with 227 tests across 60 files. `python -B tests/browser/phase09.py` passed four workflows with eight axe scans. Both the setup and command results are in the [phase report](../release/PHASE_09_REPORT.md).

### Reproduction and observed result

Load the Card fixture, filter by its Tile alias and inspect props. Check the unknown tag and spread. Resize to 375 pixels and open the Home.tsx source at line 2, then return to the map.

Three resolved sites grouped into two files and one use stayed unassigned. The prop name appeared without its private value. Desktop and mobile scans passed and source navigation returned to the map.

### Acceptance

- [x] Aliases, barrels and duplicate names handled.
- [x] Prop names, missing source and dynamic limits checked.
- [x] Consumer counts, responsive layout and source jumps passed.

## Limitations and recovery

Static JSX cannot guarantee actual runtime use or design-system membership. Wrappers and dynamic composition can hide uses or mislead binding inference. Template-only consumption is unsupported. Reimport with indexing and original source to recover evidence. See the [release procedure](../release/RELEASE_PROCESS.md) for build rollback.
