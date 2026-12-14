# 007 - Dependency resolution

| Macro-phase | Status | Priority | Dependencies | Completed |
|---|---|---|---|---|
| 1 | COMPLETE | Required for Phase 1 | 003, 004, 006 | 2026-12-12 |

## Problem and user story

Relative and root alias lookup existed but nested configuration, local manifests and competing targets were incomplete. As a maintainer, I want imports to point to local files when the available evidence supports one target and to remain explicit when it does not.

## Required behavior and implementation

Added scoped JS and TS configuration, safe JSONC parsing, alias lookup, extension candidates and local manifest indexing. Resolve relative files, barrels, re-exports, supported package subpaths, literal dynamic imports, CommonJS and Python package paths. Ambiguous or unsupported choices keep a reason.

## User experience and failure states

The graph displays a unique local target. Health and file details preserve missing, ambiguous, unsupported and external references. Invalid configuration appears as a warning. No network resolution or runtime package loading occurs.

## Data, boundaries and compatibility

configLookup selects the nearest recognized directory. indexPackages groups manifests by name. resolveImportStatement returns a target or reason, method, state and explanation. Resolution happens on import and is serialized in v1 evidence.

## Dependencies, privacy, accessibility and performance

Uses in-memory maps and sets, static JSON parsing and the imported file inventory. No package installation or fetch. Inspectable explanations provide keyboard-accessible alternatives to edge color. Resolution timings include link assembly. See the [resource and network inventory](../architecture/SECURITY_AND_PRIVACY.md) and [measured workloads](../testing/PERFORMANCE_BENCHMARKS.md). Core processing remains in the browser. The release adds no product dependencies.

## Added or changed files

- `src/core/contracts/relationships.ts`
- `src/core/resolution/dependencyResolver.ts`
- `src/core/resolution/scopedConfigs.ts`
- `src/core/resolution/tsconfig.ts`
- `src/core/resolution/workspacePackages.ts`
- `src/core/analysis/linkRelationships.ts`

No supplied file was removed. The [change inventory](../release/CHANGES.md) distinguishes additions from edits.

## Tests and observed results

src/test/analysisFoundation.test.ts and src/test/coreEngine.test.ts. Passed aliases, barrel indexes, JS-to-TS extensions, scoped manifests, explicit exports, re-exports, literal import and require, duplicate or absent targets, conflicting extensions and both Python package path styles. Invalid JSONC produced recoverable diagnostics.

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

Inspect the supplied repository after import. The graph recorded 84 local edges, 52 external references and zero unresolved local references. The path finder linked the synthetic main and lib files. The [QA record](../testing/MANUAL_QA.md) distinguishes visual inspection from automated interactions.

## Acceptance

- [x] Relative, alias, barrel, workspace and package fixtures pass
- [x] Missing, ambiguous, external and unsupported cases remain explicit
- [x] Python relative and absolute regressions pass

## Limits, non-goals and recovery

No full TypeScript compiler, bundler or Python runtime. Competing conditions, wildcard exports and config inheritance can remain unsupported. Indexed local package names may overstate workspace membership. Dynamic paths can be missed. The scope ends at the Phase 1 acceptance conditions. For rollback, export needed workspaces first and retain original repository archives. Restore the prior source and lockfile as a unit. No destructive database migration is required. See [decision 001](../architecture/ADR/001-phase-one.md) and the [feature registry](PHASE_STATUS.md).
