# UI Phase 7 review

20 December 2026 | Private build

The baseline is the approved 813-file RepoGraph_UI_Phase_6_Verified.zip with SHA-256 `40b8c130f038fed78a5ed39c55d1fb009cfe8397a1703823b86788dfad7194aa`. The [file inventory](CHANGES_UI_07.md) compares each path. The [deployment checklist](DEPLOY_UI_07.md) records the checks that remain outside the build.

## Graph interaction

On a 68-file synthetic ZIP with 61 imports, 33 connections intersected file interiors before routing. The router now uses padded file rectangles. It keeps a direct curve for clear spans, tests simple lanes first and searches a shared network of visible corners and ports on obstructed spans. Rounded bends stay inside the reserved margin. File cards sit above paths and transparent hit areas. Edge labels without a clear placement yield to file names. Accessible link descriptions and the evidence inspector retain the relationship details.

The route follows the actual card size, movement and manual positions. Dropped files settle clear of other cards. A focus, selection or traced path emphasizes the related links. Unrelated lines fade. Graphs with more than 40 links also use lighter idle paths. Connections can still share corridors or intersect other connections. On very long maps of at least 100 cards the initial camera opens on a connected neighborhood to prevent a hairline overview. Very low zoom cannot display every filename legibly. Use Fit, Center, file search, folder grouping, Table or the new directional pad to investigate. SVG, PNG and printed diagrams use the same routing rules with their own geometry.

Open **Pan graph** next to the wand. Press or tap an arrow to move by 24 percent of the current viewport. With focus inside the pad, use the keyboard arrows. Escape returns focus to the toggle. The camera preserves zoom, file positions and selection. Fit restores the overview. Short viewports use a single row.

Successful ZIP, public GitHub and saved-project openings each start a five-second presentation with five messages, project name and actual counts. This explicit owner choice supersedes the earlier immediate map reveal. There is no skip option. Analysis finishes before the countdown. Existing loading feedback still follows the work. Graph geometry can settle behind the cover while the graph is inaccessible. Other workspace tools remain available. The wand sequence starts after the countdown if the graph is active. Reduce motion keeps the countdown and makes the reveal static. Changing a filter, replaying or resuming the existing project does not start a new countdown. Standalone demos and snapshot imports retain their direct entry.

## Release work

- The settings link in Privacy opens the local controls. The guide covers pan, tracing and motion. The storage disclosure includes the preferences, profiles, project database, offline cache and source export boundaries.
- Optional analytics has no configured receiver. A consent component remains dormant unless an approved build supplies a receiver. The browser test uses an in-memory sink in an isolated page. No URL parameter enables it. Public CSP blocks connections. Contact stays simulated. No live user message or activation was attempted.
- The production audit checks the route set, indexability, social tags, Apple touch icon, raster dimensions, resources, sitemap and potential credential patterns. The hash-pinned scanner fixture contains two intentional dummy markers. A change to that fixture triggers full review again.
- The matched UI 6 release is accepted as a trusted offline upgrade source. The original Phase 10 and earlier UI checks remain available.

## Evidence

Run [integrated acceptance](../testing/FINAL_ACCEPTANCE.md). Phase 7 adds a browser suite with five automated accessibility scans, native SVG path sampling across five layouts, center hit tests, real countdown timing, keyboard, touch, strict mode and consent coverage. The original renderer benchmark measures graph preparation through mounted nodes and two frames. It excludes the deliberate wait before graph interaction. Measure that wait separately.

See the external verification record for actual outcomes, same-host measurements and checksums. The source preserves prior schema, analysis, rights and project data formats. No publication is authorized.
