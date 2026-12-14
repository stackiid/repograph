# 001 - Baseline audit and feature inventory

| Macro-phase | Status | Priority | Dependencies | Completed |
|---|---|---|---|---|
| 1 | COMPLETE | Required for Phase 1 | None | 2026-12-12 |

## Problem and user story

A starter-era audit and grouped statuses obscured the capabilities of the supplied product. As a maintainer, I need a reproducible inventory before changing code so I can separate regressions from existing gaps.

## Required behavior and implementation

Inspected all 49 files, CRCs, dependencies, scripts, data flow, storage, requests and Pages setup. Recorded the original typecheck, 17 tests and build. Indexed 70 requirements individually against available evidence.

## User experience and failure states

Documentation has no runtime state. A missing status, duplicate ID or broken local link fails verification. Future features retain their assessed gaps.

## Data, boundaries and compatibility

The input file inventory records size and digest prefixes. The registry links each ID to its requirement and acceptance conditions. No browser state changes.

## Dependencies, privacy, accessibility and performance

Read-only inventory. No repository upload or new browser API. The feature table and headings provide text navigation. Baseline timings are recorded separately from browser tests. See the [resource and network inventory](../architecture/SECURITY_AND_PRIVACY.md) and [measured workloads](../testing/PERFORMANCE_BENCHMARKS.md). Core processing remains in the browser. The release adds no product dependencies.

## Added or changed files

- `docs/architecture/BASELINE_AUDIT.md`
- `docs/features/FEATURE_INDEX.md`
- `docs/features/PHASE_STATUS.md`
- `docs/features/phase-001-baseline-audit.md`
- `tests/verify_release.py`

No supplied file was removed. The [change inventory](../release/CHANGES.md) distinguishes additions from edits.

## Tests and observed results

tests/verify_release.py. Checked the original ZIP and compared the inventory with registry rows. Counts and local links passed. Rejected the old grouped completion claims as insufficient evidence.

The following checks exited 0 in the working tree.

```sh
npx --no-install tsc --noEmit
npx --no-install vitest run
node tests/architecture.mjs
python tests/verify_release.py
npm run build
CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python tests/browser/phase01.py
```

The full suite passed 69 tests in seven files. The architecture check covered 91 production modules. The registry check covered 70 feature IDs. The build produced one HTML file. Chromium passed the interaction scenarios and both targeted accessibility scans. See [phase verification](../release/PHASE_01_REPORT.md) for command scope and earlier failures.

## Reproduction and QA

Open the original ZIP in the built app. The 49 files produced 33 analyzed modules, 16 metadata files and 84 resolved edges. The [QA record](../testing/MANUAL_QA.md) distinguishes visual inspection from automated interactions.

## Acceptance

- [x] Original inputs and baseline commands recorded
- [x] 70 unique IDs with matching documents
- [x] Observed facts separated from later acceptance work

## Limits, non-goals and recovery

A dependency import site establishes use only. Original interactive accessibility, network timing and hosted Pages behavior had no verified baseline. The scope ends at the Phase 1 acceptance conditions. For rollback, export needed workspaces first and retain original repository archives. Restore the prior source and lockfile as a unit. No destructive database migration is required. See [decision 001](../architecture/ADR/001-phase-one.md) and the [feature registry](PHASE_STATUS.md).
