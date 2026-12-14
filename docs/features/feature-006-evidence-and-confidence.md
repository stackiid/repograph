# 006 - Evidence and confidence

| Macro-phase | Status | Priority | Dependencies | Completed |
|---|---|---|---|---|
| 1 | COMPLETE | Required for Phase 1 | 003, 004 | 2026-12-12 |

## Problem and user story

Direct import syntax and inferred symbol use could share the same certainty label. As a reviewer, I need to see why a dependency exists and where the evidence came from.

## Required behavior and implementation

Added confirmed, inferred, unresolved and unsupported semantics. Preserved source file, statement location, kind, resolution method and explanation. Filtered edges recompute certainty from retained statements. File details, edge inspector, Health, state filters and Markdown expose evidence.

## User experience and failure states

Selecting an edge shows individual findings. Missing targets open source from the file view. State queries can return no files. Metadata-only files are discoverable as unsupported. No source text is invented for snapshots.

## Data, boundaries and compatibility

RelationshipEvidence and UnresolvedImportRecord feed linkRelationships, evidenceSearch and derived graph filters. Endpoint groups may mix evidence states. V1 readers use the reason where older unresolved records lack a method.

## Dependencies, privacy, accessibility and performance

No network work. Source-free JSON blanks snippets. Text labels supplement color. One-based line and column links use original spans. The evidence limit prevents unbounded link accumulation. See the [resource and network inventory](../architecture/SECURITY_AND_PRIVACY.md) and [measured workloads](../testing/PERFORMANCE_BENCHMARKS.md). Core processing remains in the browser. The release adds no product dependencies.

## Added or changed files

- `src/core/analysis/evidence.ts`
- `src/core/analysis/linkRelationships.ts`
- `src/core/graph/filterProjectGraphView.ts`
- `src/features/inspector/EdgeInspector.tsx`
- `src/features/inspector/RightInspector.tsx`
- `src/features/health/HealthPanel.tsx`
- `src/features/graph-explorer/panels/ExplorerPanel.tsx`
- `src/core/export/markdown.ts`

No supplied file was removed. The [change inventory](../release/CHANGES.md) distinguishes additions from edits.

## Tests and observed results

src/test/analysisFoundation.test.ts and tests/browser/phase01.py. Checked distinct states, one-based location preservation including non-LF input, query matches, mixed-edge filtering and report text. The keyboard-selected edge displayed the inferred call and state:inferred found both participating files.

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

Select the main-to-lib relationship, open its inspector, filter to inferred findings, then clear. The inspected call and two participating files matched the input. The [QA record](../testing/MANUAL_QA.md) distinguishes visual inspection from automated interactions.

## Acceptance

- [x] All four evidence states available
- [x] Locations, methods and explanations inspectable
- [x] State filtering, folded views and report tests pass

## Limits, non-goals and recovery

Shadowed names can produce spurious inferred calls. Runtime dispatch can hide actual dependencies. A confirmed import does not prove execution. Historical findings keep their original evidence until reanalysis. The scope ends at the Phase 1 acceptance conditions. For rollback, export needed workspaces first and retain original repository archives. Restore the prior source and lockfile as a unit. No destructive database migration is required. See [decision 001](../architecture/ADR/001-phase-one.md) and the [feature registry](PHASE_STATUS.md).
