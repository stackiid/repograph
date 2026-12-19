# Contribution, decision and support policy

## Roles and decisions

The repository owner controls distribution, appointments, releases and licensing. Maintainers review proposals and code and record decisions in the relevant issue. Contributors should have permission to submit their work and disclose conflicts of interest. A conflicted reviewer should request independent review. Discuss the technical tradeoffs respectfully, avoid personal remarks and raise conduct concerns privately with the owner. Unresolved disputes go to the owner for a recorded decision. There is no named standing committee or implied support contract.

## Proposals

Use the proposal template to describe a reproducible need, affected module, design, alternatives, compatibility, privacy, performance budget, accessibility, test fixtures and rollback. Ask a maintainer to record the outcome and reasoning. Track proposed, accepted, declined or superseded status. For accepted design changes, add an engineering decision under docs/architecture/ADR and reference the proposal in the PR. User-authored local decisions in the app are separate private project data.

## Support

Use the bug template for errors on the current release and provide a synthetic case, browser version, operating system, actual result and expected result. The tested browser is documented in the release report. Other current browsers are best effort. Reproduce older issues against a separate copy of the current release. Back up local data first. No response time or backport promise is made. Send sensitive findings privately following [security guidance](../../SECURITY.md). There is no published dedicated address.

## Review and releases

A maintainer reviews evidence and compatibility before merge. Resolve failing checks before publishing. The owner approves breaking formats and release scope. Record the release identifier, schema changes, test results, limitations, dependency review and archive checksum. Follow the [release procedure](../release/RELEASE_PROCESS.md). Pull requests verify only. Deployment is restricted to the main branch. To roll back, restore the prior matching source and lock, rebuild, verify and publish the matching static pair. Check migration compatibility and saved data before any downgrade. The repository owner has not selected a distribution license.
