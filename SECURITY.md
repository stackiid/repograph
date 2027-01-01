# Reporting a security problem

If a file can cause RepoGraph to run code, send local data elsewhere, bypass an import limit or display active content in a report, write privately to [Ubaid Ahmad](mailto:iubaidahmad303@gmail.com). Use the subject **RepoGraph security report**. Keep the reproducer out of public issues and the general contact form.

## What to send

1. Identify the edition, version, browser, operating system and whether you opened an extracted file or a hosted page.
2. Describe the action, what you expected, what happened and what information may be affected.
3. Give the smallest set of steps you can reproduce with invented paths and dummy values. Describe any special archive structure in words first.
4. If a network request surprised you, include only the destination host, method and action that preceded it. Remove cookies, query strings, repository names and identifiers.

Keep real repositories, secrets, private snapshots and raw traces on your device. Ask before attaching a file. If you suspect exposure, stop sharing the affected export, remove access to any exposed copies you control and follow your organization's incident process.

## What the implementation protects

The [ZIP reader](src/core/archive/zipReader.ts) checks the archive and its resource limits. The [graph reader](src/core/contracts/validateGraph.ts) checks paths, identifiers and internal references. A reader must be safe even when the producer is unknown. Treat pasted rules, a diagram label and a saved project as external input.

Source is displayed as text. The analysis engine reads declarations and references without invoking the imported application's package scripts, plugins or build. A browser worker moves work off the interface thread. It shares the trust boundary of the application.

The local scanner can miss secrets or flag ordinary text. It cannot authorize disclosure. Review exports even when scanning reports no matches. Use [Privacy](PRIVACY.md) to distinguish optional requests from local operations.

## Maintaining a fix

Reproduce the issue in an isolated environment with a synthetic input. Add a regression for the unsafe case and one for a legitimate file using the same format. Check failures leave the current project usable. Review Standard and Private separately and record the affected version range before publishing details. See [Testing](docs/TESTING.md) for the clean build checks.

For crashes or import questions without a confidentiality concern, see [Support](SUPPORT.md).
