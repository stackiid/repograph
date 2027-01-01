# Privacy in RepoGraph

RepoGraph analyzes files in your browser. Opening a local project does not send the archive, source text or dependency graph to a project analysis service. You decide whether to save a copy or create a file to share.

## When a service is involved

| Action | What the service receives |
| --- | --- |
| Visit a hosted page | The site host receives the page request and ordinary connection information such as the IP address. |
| Import from public GitHub in Standard | GitHub receives the requested repository, revision and file paths, along with connection information. |
| Send a message from Contact | Formspree receives the fields you submit and request information for delivery to the maintainer. |
| Open an external link | The destination receives a normal browser request. |
| Enable offline launch | The browser retrieves application files from the same host and may check for updates. |

The contact form is separate from your workspace. Leave sensitive details, source, private paths, passwords and access tokens out of messages. Provider policies apply to information those services receive. RepoGraph has no analytics or telemetry client.

For a disconnected review, open the extracted Private application and select a local project. Private excludes public repository import and the contact site. Your browser, extensions, operating system and any software used to sync downloaded files have their own settings.

## What stays on this device

A project can remain in the open tab without being saved. A saved copy may include source, names, paths, views and notes. Preferences can persist independently of saved projects. Other people using the same browser profile may be able to read that data. Private browsing and storage limits can shorten its lifetime.

Use **Settings and privacy** to review storage and remove saved material. Close and forget the active session when you finish on a shared device. Delete any exported files separately. Clearing site data may remove your only saved copy.

## Before sharing

A graph can reveal an internal architecture even if source text is absent. Check the project name, paths, labels and notes on every page. Source inclusion for a snapshot is a one-time choice. Use the [format guide](docs/EXPORT_FORMATS.md) to choose the right output.

For a question about a message or a privacy request, email [Ubaid Ahmad](mailto:iubaidahmad303@gmail.com) in Pakistan. Identify the relevant action and approximate date without attaching a repository. See [Privacy and storage](docs/PRIVACY_AND_STORAGE.md) for implementation details.
