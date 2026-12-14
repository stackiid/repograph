# 005 - ZIP safety and resource limits

| Macro-phase | Status | Priority | Dependencies | Completed |
|---|---|---|---|---|
| 1 | COMPLETE | Required for Phase 1 | 003, 004 | 2026-12-12 |

## Problem and user story

The previous archive loader could normalize names or inflate a member before enforcing critical checks. As a user, I want predictable memory use and explicit reasons when files are skipped or a ZIP cannot be opened.

## Required behavior and implementation

Preflighted directory offsets, local headers, descriptors, ranges, encoded names, file modes, entry count and declared sizes. Checked actual streamed expansion and CRC. Enforced relative path, depth, byte and retention limits before parsing.

## User experience and failure states

Unsafe names and special files appear in exclusions. Large files retain metadata only. Binary and ignored entries are skipped. Unsupported or damaged archives stop with a retry message. The user can cancel and choose another ZIP.

## Data, boundaries and compatibility

inspectZip returns a bounded inventory. readZipMember reads stored or raw DEFLATE entries. extractZipArchive returns safe text and explicit exclusions. Snapshots keep diagnostics and metadata, never the entire original ZIP.

## Dependencies, privacy, accessibility and performance

Uses DataView, TextDecoder, Blob and DecompressionStream. No path is extracted to the host filesystem. Limits are labeled in settings. Worker use and sequential inflation bound concurrent work. The security table gives defaults and hard ceilings. See the [resource and network inventory](../architecture/SECURITY_AND_PRIVACY.md) and [measured workloads](../testing/PERFORMANCE_BENCHMARKS.md). Core processing remains in the browser. The release adds no product dependencies.

## Added or changed files

- `src/core/archive/pathUtils.ts`
- `src/core/archive/zipDirectory.ts`
- `src/core/archive/readZipMember.ts`
- `src/core/archive/zipReader.ts`
- `src/core/archive/githubFetcher.ts`
- `src/features/settings/SettingsPrivacyModal.tsx`

No supplied file was removed. The [change inventory](../release/CHANGES.md) distinguishes additions from edits.

## Tests and observed results

src/test/archiveLimits.test.ts and src/test/recovery.test.ts. Verified stored and compressed UTF-8, exact and exceeded sizes, duplicate names, absolute paths, traversal, deep paths, links, binary bytes, malformed headers, expansion beyond declared output, wrong CRC and cancellation. Public blob failure returned a ZIP fallback.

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

Choose invalid ZIP bytes and retry with the original archive. The warning was visible and the subsequent import succeeded. The mobile test repeated DEFLATE import after disconnecting. The [QA record](../testing/MANUAL_QA.md) distinguishes visual inspection from automated interactions.

## Acceptance

- [x] Preflight names, sizes, offsets and modes
- [x] Bound actual output and check read-member CRC
- [x] Safe failures, exclusions and cancellation tested

## Limits, non-goals and recovery

Encrypted, ZIP64, split, unsupported compression and non-UTF-8 names may require repacking. Conservative filters may skip usable files. Byte limits cannot guarantee that all devices have enough memory. The scope ends at the Phase 1 acceptance conditions. For rollback, export needed workspaces first and retain original repository archives. Restore the prior source and lockfile as a unit. No destructive database migration is required. See [decision 001](../architecture/ADR/001-phase-one.md) and the [feature registry](PHASE_STATUS.md).
