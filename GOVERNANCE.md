# Project governance

Ubaid Ahmad maintains RepoGraph. The maintainer decides on supported formats, public releases, permissions and changes to the product's privacy boundaries. Contact [Ubaid](mailto:iubaidahmad303@gmail.com) with a proposal or a question about reuse.

## How decisions are made

Begin with an observable problem. For a proposed language adapter, provide a small source tree and the relationships that a reviewer should find. For an interface change, describe a task, the device used and the action that currently blocks it.

A decision should record the expected behavior, affected users, alternatives considered, compatibility risks and evidence needed for acceptance. Keep the decision close to the code or guide that it governs. If the change affects saved data, describe how someone with a previous snapshot can recover the same project.

| Decision | Evidence to review |
| --- | --- |
| Broader analysis | Positive, negative and ambiguous examples, including a mixed repository |
| New dependency | Purpose, browser cost, licence, lockfile and install behavior |
| New outbound request | User action, destination, fields sent, cancellation and behavior in Private |
| Change to a public file format | Reader validation, older fixtures and a round trip |
| Release | Clean source, successful checks, package smoke tests and documented limits |

## Responsibilities

Contributors describe what they have verified and identify anything still uncertain. Reviewers check the behavior from a user's perspective and examine the handling of untrusted input. The maintainer decides whether the change is ready and authorizes any public deployment separately.

Passing automation alone does not approve publication. No contribution changes the terms for the rest of the application. The [licence](LICENCE) and applicable third-party terms continue to govern use.

## Working together

Discuss the example and the evidence. Respect other contributors' time, credit original work and avoid sharing information about anyone else's project. Send a private report to the maintainer if a public conversation exposes sensitive information. Use [Security](SECURITY.md) for issues that could affect other users.
