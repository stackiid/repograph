# 057 - Dependency and supply-chain hygiene

Macro-phase 8. Status COMPLETE. Required for this release. Completed 2026-12-13. Related features and dependencies include 001, 002, 008.

## Problem and user story

A lockfile alone did not document licensing, script exceptions or which dependency changes warranted review.

As a maintainer I can reproduce the install, inspect declared licenses and reject unexpected lock or install behavior.

## Before this change

The release had a working npm lockfile, ranged versions and no license inventory gate. The original audit returned high and low findings.

## Scope and implemented behavior

Pinned 25 direct packages, removed GSAP and unused regular icons, updated Vite and esbuild, disabled install scripts and added a deterministic check before CI installation.

Compare manifest and lock, exact versions, allowed tarball sources, integrity, bundled exceptions, script declarations, license expressions and inventory digest. The gate includes five negative checks. Online advisory review runs separately.

## Interaction and recovery states

The local command exits zero on agreement or fails with an actionable mismatch. A failed check stops CI. An unavailable registry prevents a fresh install or audit. No new runtime settings.

## Contracts and persistence

Node reads package.json and lockfile data and compares a committed Markdown inventory. Regenerate with the write flag after review.

Commit the manifest, lock, review decisions and generated inventory as a set. Existing user data is untouched.

## Runtime boundaries

Node 24, npm 11 and built-in modules. The Web Animations API replaces a single entrance effect.

The inventory command works offline. Install, outdated and audit use the configured registry and package metadata outside the application.

Scripts are disabled for the tested platform. No deployment credentials are required in the verification job.

## Accessibility and cost

Reduced motion disables the entrance effect. Without the browser animation API the content appears immediately.

Vite reported HTML of 2307.58 kB and 720.08 kB gzip compared with 2357.93 and 741.37 before this phase. This measures all changes together.

## Implementation files

- `tests/dependencies.mjs` (Added)
- `package-lock.json` (Changed)
- `package.json` (Changed)
- `.github/workflows/deploy.yml` (Changed)
- `docs/dependencies/INVENTORY.md` (Added)
- `docs/dependencies/REVIEW.md` (Added)
- `src/shared/hooks/useMotion.ts` (Changed)
- `src/features/project-import/LandingScreen.tsx` (Changed)

No source files were removed. See [the full inventory](../release/CHANGES_08.md) for shared changes.

## Tests and outcomes

- `tests/dependencies.mjs` (Added)

`npm run check:dependencies` exited 0. 238 entries and five negative checks passed. The clean installation, npm ls and revised audit passed. `npx --no-install vitest run` exited 0 with 214 tests across 55 files. The [release report](../release/PHASE_08_REPORT.md) records setup, other commands and outcomes.

## QA steps and observations

Compared the direct dependency uses, declared licenses, integrity exceptions and lifecycle flags. A clean install selected 164 packages on Linux. npm ls succeeded and the revised npm audit returned zero findings.

## Acceptance criteria

- [x] Clean lockfile installation with scripts disabled
- [x] Inventory of all 238 lock entries, license and exception review
- [x] Offline gate, registry review and documented update policy

## Limits, interpretation and recovery

Results describe the tested platform and registry snapshot. License metadata is not legal clearance. Unrelated major upgrades were deferred. Advisories can miss unpublished issues or report an unreachable development path. Package declarations can be incomplete.

Restore a matching manifest, lock and inventory and reinstall. See [review policy](../dependencies/REVIEW.md) before changing exceptions.

See [ADR 008](../architecture/ADR/008-phase-eight.md), [test instructions](../testing/TEST_STRATEGY.md) and the [feature index](FEATURE_INDEX.md).
