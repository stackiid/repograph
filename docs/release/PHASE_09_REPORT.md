# RepoGraph Phase 9 verification

14 December 2026 | Release phase-9 | Features 061 to 069

## 1. Macro-phase summary

**COMPLETE.** Phase 9 covers product workflows, onboarding, personalization, extension, governance and CI. The release builds on the accepted 523-file Phase 8 archive. All nine features passed their local acceptance checks. Features 001 to 069 and the Phase 6.1 high-resolution PNG export are included. Feature 070 remains planned.

On the start screen use the guide or Try isolated demo. Open Commands with Ctrl or Cmd + K outside editing fields. Type /settings to personalize the interface. After importing a project, open Insights for Profiles, Decisions, Design system and Extensions. Saving the project locally enables authored decisions.

## 2. Feature-by-feature results

### 061 [Unified command and shortcut manager](../features/feature-061-unified-command-and-shortcut-manager.md)

**COMPLETE.** File and bookmark navigation existed in a project palette. Landing actions and shortcut handling were separate. Registered typed actions for the landing screen, project, selection and busy states. The registry rejects duplicate IDs and ambiguous slash aliases. Commands, Jump and the optional Ctrl or Cmd + K shortcut use the same palette.

As a keyboard user I want to reach import, search, analysis, graph, settings and exports without losing my place while typing.

**Files**  `src/features/commands/registry.ts`, `src/features/commands/useShortcuts.ts`, `src/features/navigation/CommandPaletteModal.tsx`, `src/features/navigation/ExploreDialog.tsx`, `src/features/navigation/NavigationPanel.tsx`, `src/features/navigation/history.ts`, `src/features/workspaces/views/WorkspaceViews.tsx`, `src/app/App.tsx`, `src/features/source-viewer/SourceLines.tsx`, `src/shared/hooks/useDialogFocus.ts`

**Tests**  `src/test/workflows/commands.test.ts`, `tests/browser/welcome_checks.py`, `tests/browser/phase04.py`, `tests/browser/phase05.py`, `tests/browser/phase061.py`

Typing stayed in the input, the opt-out persisted and the palette opened Code and Export. The Phase 4 navigation regression passed after the focus fix.

Browser or assistive technology bindings can take priority. Use the buttons or turn the shortcut off. Physical screen reader combinations were not exhaustively tested.

### 062 [Onboarding and isolated demo](../features/feature-062-onboarding-and-isolated-demo.md)

**COMPLETE.** Bundled examples were available without a resumable introduction to local data handling. Added three inline steps covering import, evidence and local saving. Users can skip, resume, finish, restart or reset from settings. Try isolated demo starts a labeled sample through the normal analyzer.

As a first-time visitor I want to try a sample without mixing it into the project I import next.

**Files**  `src/features/onboarding/FirstUse.tsx`, `src/features/project-import/LandingScreen.tsx`, `src/features/project-import/LandingHeader.tsx`, `src/features/demo/DemoPreview.tsx`, `src/features/settings/SettingsPrivacyModal.tsx`

**Tests**  `src/test/workflows/commands.test.ts`, `tests/browser/welcome_checks.py`

Progress survived reload and reset correctly. The DEMO label appeared. IndexedDB held zero workspaces after leaving and the next JSON contained three real files and no sample identity.

Clearing local preferences restarts onboarding. Explicitly saved samples remain local until deleted. Use storage management to remove them.

### 063 [Personalization settings](../features/feature-063-personalization-settings.md)

**COMPLETE.** The app exposed a theme switch and graph preferences. A unified display reset, live color tracking and interface size choices were missing. Added dark, light and system color choices, three interface sizes, density, default layout, motion and shortcut controls with an independent personalization reset.

As a reader I want a legible interface and a predictable default layout across visits, with an easy way to restore defaults.

**Files**  `src/features/settings/Personalization.tsx`, `src/features/settings/display.ts`, `src/features/settings/display.css`, `src/features/settings/preferences.ts`, `src/features/settings/SettingsPrivacyModal.tsx`, `src/app/App.tsx`, `src/app/WorkspaceToolbar.tsx`

**Tests**  `src/test/workflows/commands.test.ts`, `tests/browser/welcome_checks.py`

The root theme followed both media changes. Size, motion, density, radial layout and opt-out persisted. Reset restored hierarchical layout. The light settings screen passed axe.

Canvas cards and some compact labels keep bounded dimensions. Storage restrictions can prevent retention. Reset display preferences to recover the defaults without clearing projects.

### 064 [Safe plugin/extension API](../features/feature-064-safe-plugin-extension-api.md)

**COMPLETE.** Parser adapters existed. Project analyzers, overlays and exporters lacked a shared versioned registration boundary. Added API 1 for parser adapters, analyzers, overlays and count exporters. Registration is by static TypeScript import and rebuild. Insights exposes installed capabilities, results, graph highlighting and explicit JSON download.

As a maintainer I need to add reviewed local functionality while keeping imported projects inert and bad results isolated.

**Files**  `src/core/extensions/contracts.ts`, `src/core/extensions/registry.ts`, `src/core/extensions/builtins.ts`, `src/core/extensions/run.ts`, `src/core/parsers/adapterRegistry.ts`, `src/features/extensions/ExtensionsPanel.tsx`, `src/features/graph-explorer/FileGraphNode.tsx`, `src/features/graph-explorer/GraphCanvas.tsx`, `src/features/graph-explorer/GraphTable.tsx`, `docs/architecture/EXTENSIONS.md`

**Tests**  `src/test/workflows/extensions.test.ts`, `tests/browser/welcome_checks.py`

Counts matched the three files. One direct consumer appeared in both views and clearing removed it. Contract, registration and failure checks passed.

Reviewed extensions have the privileges of application code. Synchronous error handling cannot contain hostile code or infinite loops. Static link counts can miss runtime imports. Remove a registration and rebuild to roll back.

### 065 [Contribution and governance docs](../features/feature-065-contribution-and-governance-docs.md)

**COMPLETE.** Basic contribution guidance existed without issue templates or an explicit process for proposals, ownership and support. Updated checkout, coding, architecture, testing and rollback instructions. Added bug and proposal templates, a PR checklist, and guidance covering roles, conflicts, support, licensing and private security reports.

As a contributor I need reproducible setup steps and a clear route for review, support and release decisions.

**Files**  `CONTRIBUTING.md`, `docs/community/GOVERNANCE.md`, `docs/contributing/CONTRIBUTOR_GUIDE.md`, `docs/release/RELEASE_PROCESS.md`, `.github/ISSUE_TEMPLATE/bug.md`, `.github/ISSUE_TEMPLATE/proposal.md`, `.github/pull_request_template.md`, `SECURITY.md`

**Tests**  `tests/verify_release.py`, `tests/pages.mjs`

The setup and validation commands passed. Templates and local documentation links were present. No license was selected on the owner's behalf.

The owner still controls licensing and release decisions. No service commitment or organization staffing is assumed. Restore prior documents together with matching scripts on rollback.

### 066 [CI and release quality gates](../features/feature-066-ci-and-release-quality-gates.md)

**COMPLETE.** The Pages workflow did not enforce a common lint, deployment, browser and accessibility gate. Added scripts for dependency policy, type checking, six TypeScript AST lint rules, unit tests, schema, module boundaries, build, documentation, Pages output and a mandatory Chromium and axe smoke test.

As a reviewer I want the same commands to block a broken build locally and before a Pages deployment.

**Files**  `.github/workflows/deploy.yml`, `package.json`, `vite.config.ts`, `tests/lint.mjs`, `tests/pages.mjs`

**Tests**  `tests/browser/ci.py`, `tests/browser/phase09.py`, `tests/pages.mjs`, `tests/lint.mjs`

Dependency checks, 371-file lint, all 227 tests, build, static pair and four nested-path flows passed locally with eight clean axe scans.

The lint rules target specific source patterns and can miss other style issues. Hosted Actions, repository permissions and public deployment were outside the local run. Restore the matching source, lockfile and static pair for rollback.

### 067 [User-defined analysis profiles](../features/feature-067-user-defined-analysis-profiles.md)

**COMPLETE.** Analysis metrics and scanner findings were available without reusable local review presets. Added local profile creation, update, rename, deletion, validated import and download. Evaluate frontend JSX, fan-out, cycles, line count, branch evidence and selected secret-pattern families, optionally within a directory.

As a reviewer I want to apply the same thresholds to different projects and exchange the rules without exporting source.

**Files**  `src/core/profiles/schema.ts`, `src/core/profiles/evaluate.ts`, `src/core/profiles/storage.ts`, `src/features/profiles/ProfileFields.tsx`, `src/features/profiles/ProfilesPanel.tsx`, `src/features/profiles/profiles.css`, `src/core/persistence/indexedDbStore.ts`

**Tests**  `src/test/workflows/profiles.test.ts`, `tests/browser/profile_checks.py`

One outgoing link exceeded zero. The profile survived reload. The JSON was version 2 and omitted file evidence. Invalid input preserved the draft. Migration, quota handling, stable results under reversed node order and clearing passed.

The review inherits false positives and omissions in the underlying scanner and parser. It does not rescan excluded content. Concurrent localStorage writes lack a transactional lock. Export the draft and reopen after a conflict.

### 068 [Architecture decision records](../features/feature-068-architecture-decision-records.md)

**COMPLETE.** Saved views held notes but lacked a project journal with independent records, search and module links. Added Markdown decisions and notes to saved projects. Create, edit, search, link, unlink, navigate, explicitly download or delete an entry. A view rename updates links and its removal detaches them without deleting entries.

As a maintainer I want to capture my own reasoning and find it later alongside the relevant file and saved view.

**Files**  `src/core/decisions/records.ts`, `src/core/decisions/markdown.ts`, `src/core/persistence/views/actions.ts`, `src/core/persistence/views/schema.ts`, `src/features/decisions/DecisionEditor.tsx`, `src/features/decisions/DecisionsPanel.tsx`

**Tests**  `src/test/workflows/decisions.test.ts`, `tests/browser/decision_checks.py`

The renamed link persisted and search found the body across case changes. Script text was inert and escaped on download. Project and view exports excluded the entry. Detaching, editing and deleting passed.

Switching tabs can discard unsaved drafts. Reopen on revision conflicts. Export entries before project deletion or downgrade because older clients can reject journal fields. Markdown is escaped for review and cannot restore the full editor state.

### 069 [Design-system relationship map](../features/feature-069-design-system-relationship-map.md)

**COMPLETE.** The app exposed per-file JSX and framework evidence without a project-wide consumer index. Added a searchable component and consumer map to Insights. Group resolved JSX sites by defining symbol, count distinct consumer files and repeated uses, show framework evidence and list unassigned uses separately.

As a UI maintainer I want to trace a component to its consumers and inspect the evidence before changing its public props.

**Files**  `src/core/design/reuseMap.ts`, `src/core/design/propEvidence.ts`, `src/features/design/DesignPanel.tsx`, `src/features/design/UsageEvidence.tsx`, `src/features/design/design.css`, `src/features/insights/InsightsDialog.tsx`

**Tests**  `src/test/workflows/design.test.ts`, `tests/browser/design_checks.py`

Three resolved sites grouped into two files and one use stayed unassigned. The prop name appeared without its private value. Desktop and mobile scans passed and source navigation returned to the map.

Static JSX cannot guarantee actual runtime use or design-system membership. Wrappers and dynamic composition can hide uses or mislead binding inference. Template-only consumption is unsupported. Reimport with indexing and original source to recover evidence.

## 3. Engineering quality review

- **Architecture and types.** React features own presentation, commands and navigation. Typed core modules validate extensions, evaluate profiles, maintain the decision journal and derive component relationships. All 308 production modules passed import-boundary and cycle checks. TypeScript and targeted AST lint passed. No new production package was added.
- **Privacy and network.** Sample data is bundled. Profile files and Markdown are data. New tools operate locally and export through explicit actions. The four new browser scenarios observed only page loads at the local project URL. Public imports and offline installation retain their existing opt-in paths. Read [privacy](../architecture/SECURITY_AND_PRIVACY.md) and [extension trust](../architecture/EXTENSIONS.md).
- **Storage and compatibility.** Existing preferences fall back to supported choices. Profile JSON accepts an earlier version and writes version 2. View books can omit the journal. Graph format 1.2.0 and IndexedDB version remain unchanged. Export private decisions separately before rollback. See [formats](../contracts/FORMATS.md).
- **Keyboard and responsive UI.** Keyboard interaction, focus recovery, virtual reader navigation, narrow screens, larger controls, system colors and reduced motion were exercised. Screenshots were inspected at desktop and mobile widths. All 45 axe samples in the regression run had empty violation lists. These checks cannot certify accessibility or replace physical assistive technology testing.
- **Performance.** For 20, 200 and 800 files, median opening times were 305.7, 661.1 and 1152.5 ms. Analysis took 69.6, 196.1 and 588.2 ms. All measured budgets passed. Three runs per size used synthetic chains in Chromium at 1440 by 960. These results do not predict every JSX-heavy workload. See [method and raw results](../testing/PERFORMANCE_BENCHMARKS.md).
- **Release safety.** The lockfile stayed byte-identical. The dependency gate checks inventory and policy offline. The Phase 8 advisory review is historical. The new Pages workflow runs the CI script, requires browser accessibility checks, verifies the relative base and static pair, and restricts deployment to main. Local verification did not access a hosted runner or publish the site.

## 4. Verification table

Commands run from the RepoGraph root. All listed rows ran. Browser commands used local bundles and CHROMIUM_BIN, AXE_JS, RG_READER, MERMAID_JS and MARKED_JS as appropriate. See [test setup](../testing/TEST_STRATEGY.md). Node 24.24.0, npm 11.21.3, Python 3.12, Playwright 1.62.0, Chromium 158.0.8127.0, axe-core 4.10.3 and Guidepup virtual reader 0.33.0 were used. Vite 7.3.8 and Vitest 4.1.12 came from the project lock.

### Phase 8 baseline

| Command | Exit | Observed result |
|---|---:|---|
| `sha256sum ../RepoGraph_Phase_8_Verified.zip` | 0 | 63861f0235a98c9e214e9d206f5d19699f6dfd0cd598c0bf587bbdd781ac39b0 |
| `python -B tests/verify_release.py ../RepoGraph_Phase_8_Verified.zip` | 0 | CRC and 523 source files matched |
| `npm run check:dependencies` | 0 | 238 locked packages |
| `node tests/graph_schema.mjs` | 0 | 22 definitions |
| `npx --no-install tsc --noEmit` | 0 | No errors |
| `npx --no-install vitest run` | 0 | 214 tests in 55 files |
| `node tests/architecture.mjs` | 0 | 285 modules |
| `npm run build` | 0 | 495 modules, 2307.58 kB HTML, 720.08 kB gzip |
| `python -B tests/browser/phase08.py` | 0 | Privacy, scanner, accessibility and diagnostics passed |

### Phase 9 release checks

| Command | Exit | Observed result |
|---|---:|---|
| `npm run check:dependencies` | 0 | 238 locked packages and five negative checks |
| `npm ci --ignore-scripts --legacy-peer-deps --no-audit` | 0 | Clean locked install with lifecycle scripts disabled |
| `npm ls --all` | 0 | Dependency tree resolved |
| `npx --no-install vitest run src/test/workflows` | 0 | 13 tests in five new files |
| `npm run typecheck` | 0 | No type errors |
| `npm run lint` | 0 | Six targeted rules across 371 files |
| `npm test` | 0 | 227 tests in 60 files |
| `npm run check:schema` | 0 | 22 graph definitions |
| `npm run check:architecture` | 0 | 308 modules, no cycles or boundary violations |
| `npm run build` | 0 | 521 modules, 2346.40 kB HTML, 731.47 kB gzip |
| `npm run check:pages` | 0 | Exactly two files, scoped worker digest and workflow commands matched |
| `npm run check:docs` | 0 | 70 documents and registry entries, 69 complete, templates and local links |
| `npm run verify` | 0 | All non-browser gates passed |
| `npm run test:browser` | 0 | Four production workflows on /RepoGraph/ with eight required axe checks |
| `npm run ci` | 0 | Combined verification and browser gate passed locally |
| `CHROMIUM_BIN=/tmp/chromium python -B tests/browser/phase08_benchmark.py` | 0 | Nine samples, all median budgets passed |
| `python -B tests/verify_release.py` | 0 | Registry and links passed independently |
| `python -B tests/browser/phase01.py` | 0 | Import safety, core navigation, downloads, cancellation, local storage and mobile |
| `python -B tests/browser/phase02.py` | 0 | Trace, data flow, aliases, framework locations, symbol navigation and legacy snapshots |
| `python -B tests/browser/phase03.py` | 0 | Analytics, dependency risk, rules, invalid input and evidence |
| `python -B tests/browser/phase04.py` | 0 | Five layouts, keyboard focus, palette, groups, filters, history, bookmarks and large graphs |
| `python -B tests/browser/phase05.py` | 0 | Source, search, impact, comparisons, worker fallback and offline rendering |
| `python -B tests/browser/phase06.py` | 0 | SVG, CSV, Mermaid, Markdown, PDF, bundles, independent consumers, cancellation and recovery |
| `python -B tests/browser/phase061.py` | 0 | 4K through 16K PNGs, row decoding, CRC, metadata, filters, offline, cancellation and responsive controls |
| `python -B tests/browser/phase07.py` | 0 | Views, revisions, reuse parity, opt-in offline shell, rollback and upgrade |
| `python -B tests/browser/phase08.py` | 0 | Privacy, masking, diagnostics, virtual reader and keyboard |
| `python -B tests/browser/phase09.py` | 0 | Welcome, profiles, decisions, design map and eight axe scans |

### Findings and corrections

The accepted baseline had no failing gate in the listed checks. During Phase 9 a layout callback type mismatch failed compilation. The callback was narrowed to the values it accepts. Browser runs identified an unnamed mobile link and a scrollable sample without a keyboard stop. Both were fixed. A profile selector was made role-specific. Project commands now wait for the active project and palette state resets on activation. An earlier navigation run lost focus after bookmark editing. Focus now transfers to the field before Save is disabled, with a regression assertion. The first clean regression run also caught a timing-dependent focus loss in Source Preview. Next part disabled itself at the end of a long line and the subsequent Escape could miss the dialog. Source paging now focuses the source region before disabling a boundary button. The Phase 5 suite now checks both directions, first-page focus and dismissal. The next run found a similar race when the PNG download button disabled at the start of rendering. The shared dialog hook now monitors disabled and hidden controls and restores focus to an available control before Escape can be lost. The PNG test checks the focus target and Escape during active rendering. All affected suites passed again. npm emitted a nonfatal environment proxy configuration warning. The browser ran from a local executable.

## 5. Regression report

| Area | Result |
|---|---|
| Import and analysis | Passed ZIP, snapshots, bundle restore, invalid and cancelled imports, partial analysis, worker fallback and offline fixtures. Public API responses were simulated. |
| Graph and selection | Passed five layouts, edges, table, keyboard selection, grouping, overlays and navigation history. |
| Search, filter and paths | Passed code and path queries, reset, impact, scoped paths and unavailable results. |
| Source | Passed evidence jumps, hostile text, paging and missing-source handling. |
| Save and reopen | Passed explicit save, views, bookmark edits, journal, migration, stale revisions and quota handling. |
| Export | Passed JSON, CSV, SVG, PDF, Markdown, Mermaid, .repograph and PNG. The 16384 by 10150 PNG passed row decoding, CRC and metadata checks. |
| Delete and clear | Passed workspace deletion, entry removal, profile cleanup, local clear and scoped offline removal. |
| Static deployment | Passed local root and nested path checks, worker hash verification, cold offline startup, version replacement and failed-update rollback. No public deployment was made. |

## 6. Documentation and registry

Updated the nine linked feature records, [index](../features/FEATURE_INDEX.md), [status](../features/PHASE_STATUS.md), [system overview](../architecture/SYSTEM_OVERVIEW.md), [workflow guide](../architecture/WORKFLOWS.md), [ADR 009](../architecture/ADR/009-phase-nine.md), [governance](../community/GOVERNANCE.md), [contributor setup](../../CONTRIBUTING.md), [release process](RELEASE_PROCESS.md), [manual walkthrough](../testing/MANUAL_QA.md) and [changelog](../../CHANGELOG.md). The [inventory](CHANGES_09.md) lists every packaged path.

## 7. Artifact

The complete source archive is RepoGraph_Phase_9_Verified.zip with a single RepoGraph root. It contains 573 files. The comparison with Phase 8 found 464 unchanged, 59 edited, 50 added and none removed. Source, tests, all documentation, configuration, templates, workflows and lockfile are included. Dependency folders, build output, caches, repository history, environment files, temporary logs and private QA data are excluded.

Release verification uses `python -B tests/verify_release.py ../RepoGraph_Phase_9_Verified.zip` for CRC, member safety, exact file set and byte checks. The companion verification report records the final archive digest and the clean extraction results outside the archive.

## 8. Remaining work

No unresolved Phase 9 acceptance failures in the tested scope. The owner has not chosen a distribution license. The release contains no invented license. Native assistive technology, physical devices, other browser engines, hosted CI and public Pages deployment were not verified. The extension boundary, static analysis coverage and downgrade constraints are documented above.

## 9. Next macro-phase

Phase 10 covers Feature 070, integrated acceptance and final release hardening. It depends on acceptance of Phase 9 and explicit instruction to continue. Phase 10 has not started.
