# Security and responsible reporting

## Defeat 05 review boundary

Both editions analyze local inputs. Keep sensitive work on a trusted device. Source-bearing exports and local saves can include secrets. Even redacted outputs can disclose paths, names and structure. Inspect previews before sharing. Standard's optional shell install or repair on a trusted origin fetches only app assets and checks the deployed worker header and both HTML hashes. This integrity check assumes a trustworthy origin. Private needs no worker. Never run an imported project to establish a dependency.

## Defeat 04 scope

Both editions analyze local data in the browser. Standard can request a public repository on explicit submission. The browser sends read-only requests to api.github.com and raw.githubusercontent.com without credentials or referrer. Do not enter secrets. Private omits the network importer and blocks outbound connections. A path-bearing report, source-inclusive snapshot or downloaded file can expose sensitive information. Inspect the preview and use local protected storage. Changing evidence requires a fresh decision. Do not treat an offline handoff as a trusted approval or as proof of execution.

## Report privately

Email [Ubaid Ahmad](mailto:iubaidahmad303@gmail.com) with a brief description of the affected release and the unexpected behavior. Use a subject such as `RepoGraph security report`. The Contact form in the review build simulates delivery. Do not send sensitive findings through a public issue, the simulated form or a public pull request.

Include the browser and operating system, how the build was opened, the import type, a minimal synthetic reproduction, expected behavior, actual behavior and what information might be affected. Specify whether the behavior requires a saved workspace, a connection or a particular setting. Ask for an appropriate private transfer method before sending additional material.

Leave out credentials, live tokens, proprietary repositories, browser storage dumps, private paths, original screenshots and unsanitized diagnostics. If you exposed a real secret, revoke or rotate it with its provider. Deleting a saved project cannot invalidate a credential.

## Before analyzing a repository

- Use a build and browser profile you trust. The application and other scripts on the same origin can have access to origin storage. Host sensitive sessions on an isolated origin.
- Prepare a ZIP without credentials, dependency trees or generated artifacts. Only analyze material you are authorized to inspect.
- Use **Strict Local-Only Mode** to turn off public imports. For disconnected review, extract the static preview and disable network access independently. Normal page navigation, an installed worker and browser extensions have their own network behavior.
- Keep default limits unless you have measured the need for higher values. A valid compressed archive can still exhaust browser resources.

## What the implementation checks

The ZIP reader validates paths, sizes, supported compression, structural metadata and checksums for read content. The analyzer uses data and syntax from the repository. It does not install dependencies or execute the supplied program. Snapshot readers validate versions, references and evidence relationships. Structural validation cannot establish the author's identity or the truth of a graph.

The local pattern scanner recognizes selected credential shapes. False matches can affect analysis. Exclusions, unsupported formats and unknown patterns can leave sensitive text undetected. A masked preview does not remove the original retained text from a source-bearing save or download.

## Storage and disclosure

| Surface | Review before sharing or leaving a device |
|---|---|
| Save and recovery | IndexedDB can hold complete source. Use the project controls to remove copies and inspect other profiles or backups. |
| JSON and .repograph | Source inclusion is a one-time choice. Even the default export can reveal symbols, internal paths, framework names and policies. |
| Images and reports | Filenames, identifiers, timestamps, annotations and project names can disclose context. |
| Decisions and profiles | Notes and paths can be private. Check dedicated exports separately. |
| Support diagnostics | Prefer the allowlisted summary over a storage dump. Inspect its counts, timings and categories before sending. |

## Maintain a safe build

Review changes to the [dependency inventory](docs/DEPENDENCIES.md), importer, network allowlist, validators, workers, offline scope and rendering paths. Keep production secrets out of client files, build variables and URLs. Register only reviewed local extensions. Use synthetic fixtures for validation, output escaping and storage failure tests.

For an incident, preserve a minimal private reproduction, stop sharing affected artifacts and verify the fix against the same scenario. Check the [data boundaries](docs/PRIVACY_AND_STORAGE.md), [test procedure](docs/TESTING.md) and [release recovery steps](docs/RELEASE.md). The project has no published guaranteed patch window.

## Defeat 1 boundary

For a sensitive ZIP, use the extracted private entry on a disconnected machine with a fresh profile. Check the browser Network log and restrict extensions. Explicit source saves or exports can retain original material that is masked in the preview. A redacted report limits fields to counters and optional alias pairs. Inspect the preview for identifying structure. Do not submit sensitive material with a bug report.

## Folder review

Select a trusted root. RepoGraph does not execute files, import project dependencies, follow known symbolic links or write to your project. Platform APIs can conceal filesystem details. Review scope, keep sensitive folders excluded, and do not rely on a file name or timestamp as proof of identity. On a stale warning, confirm access before retrying. Close and forget the session before changing reviewers. Remove saved data and downloads separately.

## Review boundary

Treat patches, history, coverage and reports as untrusted input. Choose only local files you are allowed to read. No Git hook, patch command or test is invoked by the application. A compatible revision key does not certify the sender. Keep path-bearing reports private and validate observations against your own copy. Missing source, unsupported records and stale inputs limit what a review can establish.
