# Governance

RepoGraph is maintained by [Ubaid Ahmad](https://stackiid.github.io/portfolio/). The repository owner decides release scope, appointments, distribution and permission requests. This policy describes how to raise a change or a concern. It creates no public release schedule or service commitment.

## Who decides

| Participant | Responsibility |
|---|---|
| User or researcher | Report the observable problem using a minimal synthetic example. Explain which decision the current evidence makes difficult. |
| Contributor with permission | Describe implementation, tests, migration and rollback. Identify third-party material and any limits on the proposed use. |
| Maintainer | Check behavior, compatibility, privacy, accessibility and documentation. Record evidence, competing approaches and unresolved concerns. |
| Owner | Decide scope, breaking changes, reuse permissions and publication. Resolve disputes that remain after technical review. |

## Propose a change

1. Check the [feature reference](docs/FEATURES.md) and [language coverage](docs/LANGUAGES.md). Distinguish an inaccurate description from a missing analyzer capability.
2. Use the [proposal template](.github/ISSUE_TEMPLATE/PROPOSAL.md) for non-sensitive design questions. State the observed behavior, intended outcome, alternatives and how to reverse the change.
3. For a graph change, include one positive example, one lookalike that should fail and the expected direction of each edge. Include the impact on existing snapshots and saved projects.
4. Record the decision and reasoning in the issue. Mark it proposed, accepted, declined or superseded as appropriate. Describe accepted technical boundaries in [Architecture](docs/ARCHITECTURE.md).
5. After review, connect the implementation, regression tests, guide updates and change history. User-authored workspace decisions are private data and are separate from repository governance.

## Review and conduct

Keep feedback specific to the proposal. Use reproducible observations and explain tradeoffs. Respect other contributors, credit sources and disclose conflicts of interest. A reviewer with a conflict should ask for an independent review. Escalate unresolved disputes or conduct concerns privately to [the owner](mailto:iubaidahmad303@gmail.com). Do not publish private correspondence or personal details.

## Release decisions

Passing checks establishes technical evidence for the tested configuration. The owner separately reviews outstanding limitations, policy drafts, previous-version recovery, dependency notices and the intended release artifact. The [release procedure](docs/RELEASE.md) explains the manual deployment gate. A review ZIP does not authorize public deployment or redistribution.

## Support and rights

Use the [bug report](.github/ISSUE_TEMPLATE/BUG.md) for non-sensitive reproducible errors. Check older builds against a separate copy of the current version after backing up your data. There is no promised response time or backport period. Follow [Security](SECURITY.md) for sensitive findings and [License](LICENSE.md) for reuse. A contribution discussion cannot grant rights to somebody else's material.
