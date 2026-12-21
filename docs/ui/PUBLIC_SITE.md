# Public site and source preview

UI Phase 3 | 18 December 2026 | Local review

## Running the build

Use Node 24 and the locked install in [integrated acceptance](../testing/FINAL_ACCEPTANCE.md). Run `npm run dev` for local changes. Run `npm run build` followed by `npm run preview` to serve the generated documents and custom missing-page response. Run `npm run build:review` to include the separate local design frames and control gallery under `review-dist`. Never deploy that review directory.

The Home heading asks “What depends on this file?” Use **Reveal my code map** to open Import. Try the isolated demo or choose a project. Back from a live map shows Import and a resume action. Forward or Resume workspace returns to the in-memory map. A new import replaces that map. Save or export before leaving the tab or replacing a project. Reloading a workspace link offers saved projects and a fresh import. A shared URL cannot reconstruct unsaved work.

## Ownership by folder

| Location | Responsibility |
|---|---|
| `site/settings.mjs` | Approved identity and base, static routes, draft pages and asset inventory |
| `site/shared` | Reusable public layout, metadata, navigation, theme, icons, footer and article structure |
| `site/pages` | Per-page content and the interactive, fixed Pulse Commerce example. Its imports are checked against the bundled repository. |
| `site/contact` | Six topic choices, field validation, status messages and a simulated delivery adapter |
| `site/styles` | Common controls, editorial pages, Home and Contact layouts |
| `site/build.mjs` and `site/server.ts` | Static generation, manifest and Vite middleware for development and preview |
| `src/app/useWorkspaceRoute.ts` | Browser history and workspace state. Only the route fragment changes. |
| `src/features/project-import` | Existing import experience, return notice and wordmark link |
| `src/features/source-viewer` | Read-only source rows, masked syntax tokens, pagination and editor styles |
| `src/features/offline` | One root registration, integrity checks, opt-in caching and recovery |

All routes resolve relative to the project base. See [navigation and continuity](ROUTES.md) for bookmarks and upgrade behavior. `site/settings.mjs` uses `https://stackiid.github.io/repograph/` for canonical and social URLs. The custom 404 resolves recovery links at the project base even for a nested miss. A static host must serve `404.html` with HTTP 404 for unknown paths. A direct request for the existing file can return 200.

## Private data and public content

The public documents contain no workspace code, catalog access, project titles from storage or automatic external requests. They read only the preferences record for display settings. Changing the theme updates its display selection while preserving other fields. Blocking storage leaves page-local theme controls available. Fonts, artwork and scripts are embedded. No project content or user-supplied markup enters public HTML.

The contact form has no live endpoint. Delivery is simulated, the submit control starts disabled and the public content policy blocks network and form submission. The hidden field rejects automated fills. Use synthetic values. The email link opens a mail application at the user's request. Before live delivery, review the provider, retention, notice, abuse controls, request limits, failure handling and consent. No analytics provider, consent event stream or optional cookies are active. Keep measurement off Import and Workspace.

Privacy, Terms and Permissions are review drafts. The operator is Ubaid Ahmad in Pakistan and the audience is worldwide. Review dates, jurisdiction, local rights, retention and any new processors remain pending. Request written permission for reuse of original UI, branding and code, subject to existing rights. Current licenses and third-party terms remain unchanged. A separate engine license needs a future decision.

## Reading source

Use a line number, Go to line, Up or Down to change the selection. Page Up and Page Down change the 80-line window. The highlighted row has a narrow amber rule. Numbers stay visible during horizontal scrolling and do not enter copied code. At normal size, desktop uses 14 px JetBrains Mono on 22 px rows. A coarse pointer uses at least 24 px per row. The separate line field and Go to line command provide a larger equivalent target. Larger reading sizes scale the code.

Masking runs before indexing and coloring. Lezer distinguishes tokens in TypeScript, TSX, JavaScript, JSX, Python, Go, Java, HTML, CSS, JSON and Markdown. HTML can include nested JavaScript and CSS. Unknown files stay plain. Source is always text. It cannot insert executable markup into the viewer. Static token coloring does not include VS Code extensions, semantic language servers or editing.

The previous page supplies context for multiline constructs. Styling is bounded to about 131,072 UTF-16 code units, 80 visible rows and 4,800 highlighted tokens. Very long lines use the existing 8,192-unit part controls. Long constructs that start outside the window and budget-limited areas may lose color. All original masked characters remain available.

## Build integrity and release holds

The generated `build-manifest.json` records SHA-256 for all 25 other files, including the worker. `tests/pages.mjs` checks the complete inventory, embedded fonts, social metadata, exact app and Home hashes, static file bytes and public size limits. The offline worker validates both self-contained documents before activation. It ignores query strings, other pages and ordinary data requests. Guides and policies need a connection unless already available to the browser.

Public icon artwork comes from the approved local brand family. The 1200 x 630 social card is a capture of `site/social.mjs` rendered at that viewport and device scale 1 after fonts are ready. Its reviewed PNG is pinned in `tests/ui/assets.json`. Fonts, icon notices and license files ship with the build. See [dependency review](../dependencies/REVIEW.md).

Publishing is withheld. The workflow requires a manual run on main and an approved repository release variable. Before authorization, confirm host HTTPS, real 404 responses, new and existing installs, policy clearance and social URLs. Draft and private routes are excluded from the sitemap. Project-local `robots.txt` is staged. Effective host-wide crawler rules on GitHub Pages require the account root. No domain or live settings were changed.
