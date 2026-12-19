# 066 - CI and release quality gates

Macro-phase 9 | COMPLETE | Required | Completed 2026-12-14

Related features and dependencies include 001-004, 050-060, 065. See [ADR 009](../architecture/ADR/009-phase-nine.md).

## Problem and user story

The Pages workflow did not enforce a common lint, deployment, browser and accessibility gate.

As a reviewer I want the same commands to block a broken build locally and before a Pages deployment.

## Scope, behavior and states

Added scripts for dependency policy, type checking, six TypeScript AST lint rules, unit tests, schema, module boundaries, build, documentation, Pages output and a mandatory Chromium and axe smoke test.

The CI script stops on a failing command. The smoke gate requires a local axe bundle. A relative Vite base supports nested paths. Static verification checks the two dist files, the worker digest, workflow commands and artifact path. Pull requests verify only. Main can upload after successful checks.

## Interfaces, storage and privacy

The workflow sets up Node, Python, Playwright and axe. Package installation and the hosted workflow use external infrastructure. Local fixtures run at a loopback subpath. No user project is needed. No persistent app schema changed in this feature.

## Accessibility and performance

The smoke test covers keyboard and mobile actions and runs automated checks against eight states. Tests fail on uncaught page errors or unexpected observed page HTTP requests. CI blocks on browser failures. See the [measured baseline and regression results](../testing/PERFORMANCE_BENCHMARKS.md) for project-level costs.

## Implementation files

- `.github/workflows/deploy.yml` (Changed)
- `package.json` (Changed)
- `vite.config.ts` (Changed)
- `tests/lint.mjs` (Added)
- `tests/pages.mjs` (Added)

No files removed. See the [full inventory](../release/CHANGES_09.md) for shared changes.

## Tests and verification

- `tests/browser/ci.py` (Added)
- `tests/browser/phase09.py` (Added)
- `tests/pages.mjs` (Added)
- `tests/lint.mjs` (Added)

`npm run ci` passed locally, including verification, production build and the required browser gate. Both the setup and command results are in the [phase report](../release/PHASE_09_REPORT.md).

### Reproduction and observed result

Check the lock and install in a clean extraction. Run npm run ci with the QA environment. Confirm the worker references the built HTML digest. Load /RepoGraph/ and exercise all four workflows.

Dependency checks, 371-file lint, all 227 tests, build, static pair and four nested-path flows passed locally with eight clean axe scans.

### Acceptance

- [x] Real package scripts verified.
- [x] Nested path and digest passed.
- [x] Local CI and required axe gate passed.

## Limitations and recovery

The lint rules target specific source patterns and can miss other style issues. Hosted Actions, repository permissions and public deployment were outside the local run. Restore the matching source, lockfile and static pair for rollback. See the [release procedure](../release/RELEASE_PROCESS.md) for build rollback.

## Phase 10 verification

The release workflow now runs all eleven browser suites, performance budgets and source packaging. Use the [current setup](../testing/FINAL_ACCEPTANCE.md). See [Feature 070](feature-070-integrated-acceptance-and-release-hardening.md).
