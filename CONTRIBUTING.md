# Contributing to RepoGraph

A good change starts with a small example. If an import points to the wrong file, show the importer, the intended target and the path RepoGraph chose. That lets a maintainer check the problem without access to your project.

## Before you write code

Read the [licence](LICENCE) and [governance policy](GOVERNANCE.md). Get written permission before modifying or redistributing original material unless an existing right already covers the work. An issue or proposal starts a discussion. It does not grant rights to the code or brand.

Use the bug report template for reproducible behavior and the proposal template for a new workflow. For possible data exposure, follow the [private reporting process](SECURITY.md). Share invented examples only.

## Prepare a checkout

Use the Node and Python versions in [Testing](docs/TESTING.md). Check the dependency inventory first.

```sh
npm run check:dependencies
npm ci --legacy-peer-deps --ignore-scripts --no-audit
npm ls --all
npm run dev
```

Keep browser test libraries in a separate directory. A runtime dependency change must have an explicit reason, exact pin, lock update and a review of the distributed terms.

## Decide where the change belongs

| Area | Review question |
| --- | --- |
| Parser or resolver | Can two targets match? Add examples for a unique match, an ambiguous match and a missing file. |
| Workspace control | Can someone reach it with a keyboard and on a phone? Check focus, contrast, motion preferences and long labels. |
| Graph contract | Will older snapshots still load? Test migration and rejection of inconsistent records. |
| Export | Are filenames, notes and text handled consistently? Inspect the output in its intended reader. |
| Public page | Check heading order, canonical URL, navigation, social card and behavior without scripts. |

Separate measurement from display. Keep the analysis layer independent of React, and place browser access behind the existing workers and adapters. Read [Architecture](docs/ARCHITECTURE.md) before moving responsibilities.

## Submit a reviewable change

Add a failing example first. Keep the fix focused, run the relevant tests, then run `npm run ci` with the documented browser environment. Measure performance separately for analysis or layout changes. Include the exact command and conditions for any unresolved failure.

Describe user-visible effects and recovery steps. Update the appropriate guide and [changelog](CHANGELOG.md). Regenerate derived references through their owning scripts. Never commit build directories, imported files, personal notes or browser profiles.
