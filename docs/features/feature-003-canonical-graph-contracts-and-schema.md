# 003 - Canonical graph contracts and schema

| Macro-phase | Status | Priority | Dependencies | Completed |
|---|---|---|---|---|
| 1 | COMPLETE | Required for Phase 1 | 001, 002 | 2026-12-12 |

## Problem and user story

The v1 snapshot reader accepted malformed nested data and storage records were trusted on read. As a returning user, I need a compatible saved graph to reopen and a corrupt graph to fail before it reaches the canvas.

## Required behavior and implementation

Kept schema 1.0.0. Added typed declarations and validators for project, file, derived folder, symbols, metrics, edges, evidence, diagnostics, summary and persisted records. Checked endpoints, positions, duplicate file and edge IDs and cross-record counts.

## User experience and failure states

JSON is checked before activation. A malformed or incompatible record raises a recoverable warning. Source-free results keep graph navigation while limiting source access. Export errors remain visible.

## Data, boundaries and compatibility

validateGraph and validateWorkspace guard analysis, worker replies, snapshot input and output, and IndexedDB reads and writes. The original serializer fixture remains readable. New column and unresolved method fields are optional. Folder membership is computed from paths.

## Dependencies, privacy, accessibility and performance

JSON parsing, Blob sizes and IndexedDB remain local. Source-free export strips statement snippets as well as the source map. Error alerts provide text recovery. Validation adds a full traversal and the snapshot byte limit bounds input. See the [resource and network inventory](../architecture/SECURITY_AND_PRIVACY.md) and [measured workloads](../testing/PERFORMANCE_BENCHMARKS.md). Core processing remains in the browser. The release adds no product dependencies.

## Added or changed files

- `src/core/contracts/types.ts`
- `src/core/contracts/files.ts`
- `src/core/contracts/relationships.ts`
- `src/core/contracts/project.ts`
- `src/core/contracts/guards.ts`
- `src/core/contracts/validateGraph.ts`
- `src/core/graph/groupFiles.ts`
- `src/core/export/snapshot.ts`
- `src/core/persistence/indexedDbStore.ts`

No supplied file was removed. The [change inventory](../release/CHANGES.md) distinguishes additions from edits.

## Tests and observed results

src/test/snapshotContracts.test.ts and src/test/fixtures/legacy-v1.json. Loaded the pre-change fixture, round-tripped full and source-free JSON, and rejected malformed roots, unknown versions, duplicate IDs, invalid nested records and broken references. Browser save, reload and snapshot import passed.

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

Export the three-file graph, reopen it and try a malformed snapshot. The restored graph retained its edges. The invalid file showed a warning without activating it. The [QA record](../testing/MANUAL_QA.md) distinguishes visual inspection from automated interactions.

## Acceptance

- [x] Canonical data types and stable file and edge identities
- [x] Legacy v1 and round-trip fixtures pass
- [x] Malformed nested records rejected with recovery

## Limits, non-goals and recovery

Schema checks assess structure rather than the truth of submitted claims. Custom fields and unknown versions can be rejected. Reimport the source ZIP to regenerate the record. The scope ends at the Phase 1 acceptance conditions. For rollback, export needed workspaces first and retain original repository archives. Restore the prior source and lockfile as a unit. No destructive database migration is required. See [decision 001](../architecture/ADR/001-phase-one.md) and the [feature registry](PHASE_STATUS.md).

## Phase 10 verification

Validate primary kind, confidence, evidence IDs and ordered file pairs before migration. See [Feature 070](feature-070-integrated-acceptance-and-release-hardening.md).
