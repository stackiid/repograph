# Handling private projects

Local imports run in the browser. Limit the archive to necessary files, omit credentials and use Strict Local-Only Mode to disable public imports. Saved workspaces can contain full source. Use a trusted browser profile and static host. Browser storage is not an encrypted vault. Review JSON, text and diagrams before sharing. Credential pattern matches are incomplete and can include examples.

For a suspected issue, use a private channel to the maintainers. Supply browser and version, the failing stage, a minimal synthetic reproduction and the unexpected behavior. Omit real project files, access tokens, raw snapshots and personal paths. The supplied repository lists no dedicated reporting address.

See [input validation, storage, network and limits](docs/architecture/SECURITY_AND_PRIVACY.md).

Strict mode also blocks external links and manual offline downloads. Browser checks for an installed offline worker can still reach the static host. Clear its cache to unregister it. Prefer the reviewed diagnostics JSON for support. It contains aggregate counts, timings, capability flags and error categories. Review even those details before sharing them.

Scanner exclusions affect the next analysis across projects. The parser processes a masked copy of scanned files. False matches can alter static evidence. Disabled, excluded or undetected cases may leave sensitive metadata. Remove credentials at the source. See the [dependency inventory and review policy](docs/dependencies/REVIEW.md).

Build-time extensions are reviewed, privileged code. Avoid remote modules and runtime loading. Treat profile JSON and downloaded Markdown as private. Journal entries stay out of project, diagnostics and view downloads. A separate entry export can include paths, view names and private text. The [privacy guide](docs/architecture/SECURITY_AND_PRIVACY.md) covers removal and browser storage.

A valid graph shape cannot authenticate an export. The importer checks relationships against their evidence before migration. Recover a rejected record from trusted source or a known good export. If another tab changed a saved project, export unsaved work privately and review the latest copy before replacing it. See [current limitations](docs/release/KNOWN_LIMITATIONS.md).
