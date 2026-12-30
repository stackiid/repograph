# Security and privacy

## Start with a private review

Prepare an archive containing only code you can inspect. Turn on Strict Local-Only Mode before loading sensitive material. For an isolated session use the extracted preview on a device with network access disabled. Local-only settings do not control browser extensions, host access logs or link navigation. Review [SECURITY.md](../SECURITY.md) before submitting an issue.

Public pages include a local theme preference. The Coverage filter runs in the active document and never sends the query or saves it to a project. This build leaves analytics disabled. Contact validates sample data and simulates responses. Use the maintainer email for actual requests.

## What leaves the browser

This inventory covers the production application. Local ZIP, demo and snapshot analysis, search, comparison, source review, persistence, printing and file generation need no remote service. Inline code and workers, bundled icons, embedded fonts and Blob URLs avoid CDN requests. There is no analytics transport, external parser, AI integration, account or upload endpoint.

| When | Destination and method | Data and bounds |
|---|---|---|
| Open or reload | Static deployment URL, normally GET to the base or index.html | Host sees the requested location, IP and usual browser metadata. Avoid secrets in URLs. |
| Opt in to offline launch, check or repair | Same deployment directory, GET repograph-sw.js and canonical index.html and import/index.html | Browser registration and update checks. Installer fetches HTML without credentials, rejects redirects and verifies its hash. No workspace data in the cache. Coverage and other reference pages are outside the installed shell. The extracted preview contains the complete site. |
| Analyze Public Repo | GET `https://api.github.com/repos/{owner}/{repo}` | Public identifiers for metadata and default branch. |
| Continue public import | GET `https://api.github.com/repos/{owner}/{repo}/git/trees/{ref}?recursive=1` | Encoded identifiers and branch. Truncation or more than 260 candidate files offers ZIP fallback. |
| Fetch public text | GET `https://raw.githubusercontent.com/{owner}/{repo}/{ref}/{path}` | Public file paths, up to eight concurrent requests. These three fetch types omit credentials and referrer, reject redirects, bypass HTTP cache and have no body. The host may see IP, Origin and browser headers. |
| Follow project or fallback link | User navigation to https://github.com/stackiid/repograph or `https://github.com/{owner}/{repo}/archive/HEAD.zip` or the refs/heads/{ref}.zip variant | GitHub may redirect downloads. Navigation uses the browser's own cookies and policies. |

In Limits and privacy, expand Requests and storage. Strict Local-Only Mode cancels active public imports, blocks new ones, restricts outbound project actions and disables manual offline installation, updates and repairs. Cancellation cannot retract identifiers already sent. The preference is local to this browser origin. Recheck it if storage is unavailable. Normal navigation, browser checks for an installed worker and its same-host refresh are still possible. Remove the offline cache to unregister it. Browser extensions, OS print services, hosting infrastructure, development hot reload, package registry and CI traffic are outside the production app.

In Chromium a fresh local import and Save made no request after the document. Intercepted public import produced only the three expected GETs for one public file. Tests also covered fallback, forced form submission, reload and in-flight cancellation. No live GitHub content was requested.

## Input and output boundaries

| Input | Default | Enforcement |
|---|---|---|
| Local ZIP and Update ZIP | 1 GB | 1,000,000,000 bytes checked before directory or member reads. Saved lower limits remain in effect. Select **Use 1 GB for local ZIPs** to adopt the new maximum. |
| Public GitHub | 60 MiB | Transfer is capped independently and honors a smaller configured limit. |
| Declared expanded ZIP | 4 GiB | Includes entries skipped during analysis. The reader uses bounded ranges of the original file. |
| Retained input | 150 MiB | Separate analysis budget for eligible members. Maximum 256 MiB. Deflate output cannot overrun its declared member size. |
| Files | 2,500 retained | Settings allow 100 to 10,000. Directory cap is 20,000 records including directories. Extra files are listed as exclusions. |
| Single file | 1.5 MiB | Metadata only above the configured threshold. Hard ceiling 8 MiB. |
| Paths | Relative UTF-8 | Up to 4,096 characters and 65 slash-separated segments. Reject drive, absolute, parent, null, reserved and special-file entries. Reject a duplicate normalized name for the entire archive. |
| Graph | Schema 1.7.0 | Up to 20,000 nodes and 200,000 edges or evidence statements. Validate IDs, types, counts, locations and references. |
| Snapshot or download | 64 MiB | Check input size and serialized download bytes. Creating a large string can require additional memory. |

Only single-volume, standard stored and raw DEFLATE ZIP members are supported. Unsupported encoding, encryption, ZIP64 and invalid headers can require repacking. Check central and local metadata, member ranges, data descriptors and checksums for read content. Skipped paths and Unix links never become executable files. No files are written to disk during analysis. Nested archives are binary assets. Text is decoded as UTF-8 with replacement for malformed bytes and rendered through React text nodes. No repository scripts, dependencies, plugins or configuration code run.

## Local data

The active graph and available source live in memory. Save asks whether to store just the map or also original source under the project ID in IndexedDB database repograph_local_db, store workspaces, version 1. The preference key repograph_preferences_v1 contains UI choices and analysis limits. Clearing saved data removes saved workspaces and that key after confirmation. Current UI state remains in memory. Changing settings later writes preferences again. Site data is subject to browser limits, eviction and origin access.

Source-free JSON clears the source dictionary and relationship snippets. Framework names, route literals, symbol names, aliases, parameter names, flow labels, file paths, specifiers, diagnostics and masked scanner previews may still reveal information. Source-inclusive snapshots are sensitive. Review every export. CSV formula prefixes are guarded, XML text is escaped and Markdown interpolations are encoded. Serve the application from a trusted origin and avoid shared browser profiles for private work. No static scanner guarantees that a project is free of secrets.

## Compatibility

Validate schema 1.0.0 on read through the compatibility path. Check framework evidence locations, reference ownership, callable targets, flow IDs, confidence and parameter positions. References and flows are limited to 200,000 records each. Static metadata remains untrusted even after structural validation. No package code is executed to resolve imports. Locally bundled parsers require no grammar or source requests. Review analysis boundaries before drawing conclusions.

## Rule files and architecture measurements

Local JSON rules contain selectors, ownership and entry information that may identify internal teams and services. They are retained in saved workspaces and default snapshots. Review the standalone rule export and all reports before sharing. Selectors are literal and bounded. Duplicate JSON keys, unsafe paths, overlapping assignments, unknown versions and inconsistent topology or metric records fail validation. Preview imports do not mutate active or saved rules. No repository-defined executable policy, remote request or plugin is supported. Source-free branch counts are supplied metadata. Structural validation cannot authenticate their origin. See limits and matching.

## Navigation

History, pins and bookmark names can reveal private project details. They remain in memory until Save writes a validated navigation record in IndexedDB. Delete a saved workspace or clear application storage to remove its persisted record. Removing a bookmark in the session requires Save to update its stored copy. Local preferences contain presentation enums, never the visit trail. Foreign snapshots cannot set navigation. Search uses bounded literal matching, fixed numeric comparisons and text rendering. No new remote request or dependency was introduced.

## Source review

Source, diagnostics, prop names and comparison labels can contain untrusted or sensitive text. The viewer emits text nodes with fixed class names. No repository markup, script, import or test is run. A fixed lexical scanner colors short lines. Regular expression searches use a bounded state machine without compiling user queries. Oversized or binary files and long search lines are reported. See limits.

The comparison worker is built into the app. It receives two inputs under protocol version 1. The receiver validates graphs and schema versions. The UI validates reply structure and can rerun locally if workers fail. JSON inputs are limited to 64 MiB each. A comparison or query does not save, upload or replace a project. Retained source still belongs to the workspace. Review exports privately and delete local projects when no longer needed. No new endpoint, network dependency or remote script is involved.

## File boundaries

The app never renders uploaded Mermaid, Markdown, HTML or SVG in an active frame. SVG is constructed from fixed elements and escaped labels. The visible preview is a local image. Mermaid paths become quoted text with a restricted alphabet. Markdown controls and formatting characters are escaped. CSV preserves field boundaries and guards formula prefixes, including control, invisible and fullwidth variants. Check untrusted data before enabling spreadsheet features.

Source inclusion is a one-request opt-in for JSON or .repograph. Both still disclose paths, configuration, symbols, diagnostics and findings. The app does not encrypt files or authenticate their author. Never interpret a successful structural check as proof of provenance. The printed document excludes workspace controls, source bodies and snippets. Review titles and notes before sharing.

Import validates canonical paths and allowed ZIP names, directory and member bounds, CRCs, strict UTF-8, duplicate keys, depth, source count and mode. A source field cannot reference a file outside the graph. No archive member is executed or written to the filesystem. Malformed data fails before activation. Local QA renderers are separate from the shipped app. No new service, production dependency or remote request was added.

## PNG

A poster is generated from fixed SVG elements with escaped text. Graph-provided values cannot supply markup, image references or fonts. User files are never used as renderable SVG. The local PNG includes visible labels, notes, project metrics and timestamps. Its only text chunks identify RepoGraph and the UTC creation time. Review metadata before sharing. No source text, evidence snippets, search terms, raw source URL, serialized graph or comments from code are embedded. Preview and raster images use short-lived local Blob URLs. No persistent preference, network request, dependency or service is added.

## Local boundaries

Saved views and opt-in recovery can contain private searches, paths, notes and tags. Their JSON download includes named annotations. Drafts and views stay out of project snapshots. Deleting a project removes its companion record. Clear Local Data also clears preferences and releases the parser cache. It leaves the open graph available in memory. Separate controls manage the offline app.

Local ZIP updates retain successful parser outputs and matching text only in the current worker. Terminating the session drops them. Imported snapshots cannot seed the parser cache. The fingerprint detects differences and exact text comparison prevents a hash collision from reusing changed source.

After opt-in, browser updates can request the sibling service worker and static HTML on the same origin. Install and repair fetch both launch documents without credentials, reject redirects and verify the full HTML digest. Cache Storage receives only this file. Only GET navigation to the deployment folder or its index.html without a query is eligible. No upload, GitHub request, API response, object URL or arbitrary matching subpath is added. Updates require a trusted static host. A digest detects a mismatched deployment and accidental corruption. Anyone able to replace both files can replace the app. Clear offline cache only touches the current scope's own registration and named caches.

## Local scanner and reviewed diagnostics

The scanner checks retained text for GitHub, AWS, Stripe, Slack, bearer, private key and generic assignment patterns. It suppresses common examples, keeps at most 500 findings, hides a whole line on reaching 64 candidates and masks key blocks through their footer. Matches list a rule, file, line and safe preview. Analysis uses a same-length masked copy for retained files, including files excluded from finding reports. This preserves offsets but may change symbols, imports, configuration or parser results. A candidate is a review prompt. There is no validation request or assurance that a credential works.

Settings accept up to 64 case-sensitive project-relative file names or slash-terminated directory prefixes of up to 256 characters each. For example, fixtures/ skips fixtures/key.txt but leaves fixtures2/key.txt eligible. Exclusions persist across projects on this origin, stay outside snapshots and do not remove nodes. They apply on the next analysis. An invalid list leaves the last valid preference intact. Changing the setting does not rescan an imported snapshot.

The preview and source search also mask recognizable text. Source retained for explicit Save map with source or source-inclusive export remains original. Excluded, unrecognized, split, encoded or suppressed values, names, notes and foreign metadata can still expose sensitive data. Review every export. A missing footer can hide the remainder of a file.

Diagnostics export is a separate allowlisted projection. It ignores even the masked finding text. No stack, raw error, URL, path, source or graph object is forwarded. A reviewed file can still describe project scale and environment. The user must decide whether to share it.

## Extensions and authored data

The application adds no runtime destination. No uploaded script is evaluated. Only statically imported, reviewed code may register an adapter. Browser APIs cannot confine a malicious code contribution. Review all code before building. See extension boundaries.

A profile may reveal names and relative folders. Its file is a limited JSON data document. Import checks size, UTF-8, version, unique keys and types before replacing a draft. No arbitrary expression or regular expression is accepted. The profile collection and guide preferences are local to the browser origin. A profile filters already recorded candidates. It cannot prove the absence of credentials.

Authored decisions can contain confidential rationale. The app displays Markdown as text. Keep the local browser profile private. Export Markdown writes the chosen entry and its links. Treat downloaded files as private. Project snapshots, support diagnostics and view export exclude journal entries. Removing a saved workspace deletes its journal. Clear Local Data removes workspaces, view books, local profiles and the preference key. Current in-memory UI choices can be written again after later changes. Removal of the offline shell remains separate.

Build and test setup can contact package registries and the Playwright browser distributor. The hosted workflow also uses GitHub Actions and Pages. These are maintainer tools outside the running app.

## Trust boundaries

Contradictory relationship evidence fails on import. Source availability requires an actual retained string for that key. The save guard prevents a stale tab overwriting another save or reviving a removed workspace when it still expects the previous revision. It cannot prevent a privileged same-origin script from modifying storage. The checks add no network requests or retained source fields. See release limitations.

## Decide what to keep

| Action | What to check afterward |
|---|---|
| Close an unsaved import | Reopen Import. A temporary analysis alone does not create a saved workspace. |
| Save in the browser | Confirm the project name in Saved. Check whether you retained original source. |
| Send a snapshot | Reopen it in a separate profile, inspect Source availability and review identifiers. |
| Remove a project | Verify the Saved list. Check exported files, backups and other profiles separately. |
| Change origin | Export first. Different hostnames, ports or protocols have different local storage. |

Read the [portable formats](EXPORT_FORMATS.md) for byte limits and validation behavior.

## Private ZIP reviews

The standard app has an optional GitHub path and hosted page loads. Strict Local-Only Mode is an application preference. The private distribution removes the public import path, external navigation and shell management at build time. Its HTML policy blocks network connections, remote content and form submissions. Open the extracted file in a fresh Chromium profile. File origins can have different storage rules across browsers. Export a backup before moving the file.

Session privacy describes the build and saved state. To observe requests, open the Network panel before loading, keep the log, select a local ZIP, inspect source, search, save and export. Repeat offline. Expect only the document and local data or blob resources. A hosted Standard page, an explicit public import or offline shell maintenance is a separate workflow.

Close and forget resets the active session and releases analysis, preview and download references. It leaves saved records and downloads intact. The browser and operating system control memory reclamation, caches and swap. Delete one saved project from Saved. Clear Local Data removes app records and preferences. Remove optional offline launch separately in the Standard build. Extensions, browser sync, system traffic and unrelated workers are outside this boundary.

## Temporary folder access

Open folder asks only for read access in response to a user action. Use a trusted root. The browser may omit links, special files or entire folders, and may maintain its own permission history. The application never requests write permission. No directory handle, absolute path, manifest fingerprint or background task is stored in a project, route, settings or report. Saving and exporting can include file names and the root label. Prior source in this tab is subject to the same disclosure controls as the current map.

When connected, checks use observation when supported, with periodic verification. Otherwise visible-tab checks back off from 5 to 60 seconds. Closing the session, hiding the page, pausing or losing access stops checks. A file-list selection is a one-time snapshot. Verify the root before each replacement. A browser picker itself must be dismissed by the user.

## Change reviews

Close Insights to drop the change checklist, reasons, input files and optional trace data. Existing project decisions and saved workspaces have their own storage rules. Downloaded JSON, Markdown and print files persist separately. A location-enabled report can identify files and a revision. Disable browser print headers and inspect the preview. Remove downloads, recent files and backups separately. A redacted summary can still reveal counts and decisions.
