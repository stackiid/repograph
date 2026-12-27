# Contributing to RepoGraph

Start with the [reuse policy](LICENSE.md). Original code, UI and branding require written permission for copying and reuse subject to existing rights. Ask [Ubaid Ahmad](mailto:iubaidahmad303@gmail.com) before preparing or redistributing a change that needs permission. You can describe a defect with a synthetic example without sharing private project code.

## Choose a channel

- Use the [bug template](.github/ISSUE_TEMPLATE/BUG.md) for a reproducible error. Include build, browser, operating system, input method, smallest example and expected result.
- Use the [proposal template](.github/ISSUE_TEMPLATE/PROPOSAL.md) for a design, analyzer, dependency or contract change. Identify edge cases, alternatives and rollback.
- Send sensitive reports privately. Follow [Security](SECURITY.md). The review Contact page sends no message.

## Prepare a local working copy

Use an authorized source tree with Node 24, npm 11 and Python 3.12. From the directory containing `package.json`, run the dependency policy check before installing.

```sh
npm run check:dependencies
npm ci --legacy-peer-deps --ignore-scripts --no-audit
npm ls --all
npm run dev
```

Open the local URL printed by Vite. Try Pulse Commerce and inspect the import from `src/main.tsx` to `src/App.tsx` before changing behavior. Keep the original archive and a separate browser profile for comparisons.

## Keep changes focused

| Change | Start here | Evidence to add |
|---|---|---|
| Language or resolver | [Catalog](src/core/languages/catalog.ts), [adapters](src/core/parsers/adapterRegistry.ts) | A positive pair, an isolated fixture, a decoy, mixed-project behavior and explicit limitations |
| Framework or library signal | [Detection](src/core/frameworks/detect.ts), [reference rows](site/catalog/signals.mjs) | Value import, alias, type-only or shadowed negative case, location and confidence |
| Explorer or menu | [Workspace](docs/WORKSPACE.md), shared controls | Keyboard, pointer, mobile, theme, reduced motion and focus return |
| Snapshot or workspace | [Formats](docs/EXPORT_FORMATS.md), [storage](docs/PRIVACY_AND_STORAGE.md) | Prior-version read, malformed data, source opt-in, conflict and recovery |
| Documentation | [README](README.md) and the relevant guide | Links, actual command, accessible diagram and matching UI text |

Keep analysis independent of React. Put presentation in the feature that owns it and generic controls under `src/shared/ui`. Split unrelated responsibilities into separate modules. Avoid new global state, untrusted markup, embedded credentials or runtime plugin loaders. Follow the local file's formatting and use existing theme tokens and icon assets.

## Verify the change

Run `npm run verify` from the root. For a focused iteration, use `npm test -- src/test/languages` or the relevant test directory. Run the [browser checks](docs/TESTING.md) for user-facing behavior. Run the benchmark separately for changes affecting import, analysis, graph rendering or export.

The repository checks filenames, local links, the ordered language table, feature references and release paths. Review the [release guide](docs/RELEASE.md) before refreshing generated data. When the project contract changes, review migrations and schemas before regenerating fixtures. Keep one uppercase name per Markdown file, underscores between words and a lowercase `.md` extension.

## Submit for review

Follow the [pull request checklist](.github/PULL_REQUEST_TEMPLATE.md). Explain the observable change, list commands and results, note what could not be verified and include recovery instructions. Attach only synthetic examples you can share. Keep dependency installations, build outputs, logs, review captures and private project exports outside the source ZIP. See [Governance](GOVERNANCE.md) for decisions and publication approval.
