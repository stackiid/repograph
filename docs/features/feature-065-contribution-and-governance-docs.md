# 065 - Contribution and governance docs

Macro-phase 9 | COMPLETE | Required | Completed 2026-12-14

Related features and dependencies include 001-004, 055-060, 066. See [ADR 009](../architecture/ADR/009-phase-nine.md).

## Problem and user story

Basic contribution guidance existed without issue templates or an explicit process for proposals, ownership and support.

As a contributor I need reproducible setup steps and a clear route for review, support and release decisions.

## Scope, behavior and states

Updated checkout, coding, architecture, testing and rollback instructions. Added bug and proposal templates, a PR checklist, and guidance covering roles, conflicts, support, licensing and private security reports.

Start with a synthetic case. Propose changes affecting public contracts, record the outcome and run the documented gates before review. Failed checks block release. Escalate unresolved decisions to the owner. No runtime UI or migration is involved.

## Interfaces, storage and privacy

Markdown, workflow and package scripts are the interfaces. The archive includes the templates. Installation may fetch locked dependencies. Filing an issue is an explicit separate action. Guidance excludes sensitive project data and credentials.

## Accessibility and performance

Heading structure and linked instructions support text navigation. Contributors must record accessibility evidence and performance tradeoffs. These documents add no runtime work. See the [measured baseline and regression results](../testing/PERFORMANCE_BENCHMARKS.md) for project-level costs.

## Implementation files

- `CONTRIBUTING.md` (Changed)
- `docs/community/GOVERNANCE.md` (Added)
- `docs/contributing/CONTRIBUTOR_GUIDE.md` (Changed)
- `docs/release/RELEASE_PROCESS.md` (Changed)
- `.github/ISSUE_TEMPLATE/bug.md` (Added)
- `.github/ISSUE_TEMPLATE/proposal.md` (Added)
- `.github/pull_request_template.md` (Added)
- `SECURITY.md` (Changed)

No files removed. See the [full inventory](../release/CHANGES_09.md) for shared changes.

## Tests and verification

- `tests/verify_release.py` (Changed)
- `tests/pages.mjs` (Added)

`npm run ci` passed locally, including verification, production build and the required browser gate. Both the setup and command results are in the [phase report](../release/PHASE_09_REPORT.md).

### Reproduction and observed result

From the extracted root follow CONTRIBUTING.md through dependency checks, installation, verification and local startup. Inspect issue and pull request fields, follow release links and check the owner licensing statement.

The setup and validation commands passed. Templates and local documentation links were present. No license was selected on the owner's behalf.

### Acceptance

- [x] Clean contributor workflow exercised.
- [x] Issue and pull request templates present.
- [x] Owner decision on licensing preserved.

## Limitations and recovery

The owner still controls licensing and release decisions. No service commitment or organization staffing is assumed. Restore prior documents together with matching scripts on rollback. See the [release procedure](../release/RELEASE_PROCESS.md) for build rollback.
