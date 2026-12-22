# Navigation and data continuity

## Address map

All paths below are relative to [the existing project base](https://stackiid.github.io/repograph/). In UI 4 Home is the built root and `import/` is the private application. A browser rehearsal runs from `review-dist` under the same lowercase path on loopback. It is never published by the deploy workflow.

| Phase 10 action | Address or surface | Current behavior |
|---|---|---|
| First or returning visit | `./` and `index.html` show public Home | Staged root and explicit index, online and offline |
| Open ZIP, public GitHub or snapshot | `import/` and `import/index.html` | Local ZIP opens first unless this browser has saved projects. Only the selected method is visible. |
| Restart guide or use a sample | Import > Guide or isolated demo | Skip or restart a contextual three-step guide. Demos opens Pulse Commerce or Telemetry. |
| Saved projects, views, refresh, retry, open or delete | `import/#saved` | Bookmark focuses the dashboard. No project ID or name in a link. |
| Analysis, progress, cancel and retry | Import document, local state | Worker stages and file counts, with retry and cancellation. Refer to [guided import](GUIDED_IMPORT.md). |
| Open graph or evidence | `import/#workspace` when a live session exists | Back or Import Another shows Import with Resume workspace. Forward reopens the live map. Reload offers saved projects or a fresh import. |
| Explore, layout, select, search, inspect, navigate | Workspace graph, table, file list, source and inspector | Original app and fixed examples. Keep selection, scroll, zoom and filters on return. |
| Profiles, notes, architecture, comparison and overlays | Workspace insights and analysis | See the [ledger](COVERAGE.md) for all commands. |
| Export, print, PNG, data or snapshot | Workspace > Export | No public artifact link. Preserve opt-in source and existing format readers. |
| Saved views, notes, drafts and restore | Saved projects and workspace > Saved views | Keep local recovery prompts, restore or discard, and source replacement decisions. |
| Missing storage permission, invalid entry, quota or stale edit | Settings > Storage, retry, recover or export a safe copy | Preserve backups and valid records, refuse stale writes, never clear on load. |
| Remove saved project, clear local data | Project actions or Settings > Clear Local Data | Retain scoped confirmation, cancel and recovery behavior. |
| Privacy, exclusions, local-only, diagnostics and preferences | Settings or workspace diagnostic panel | Shared settings. Keep external navigation and public fetch behind existing controls. |
| Enable, check, update, repair, disable or clear offline copy | Settings > Offline launch | Root registration and verified document caches. Independent of project deletion. |
| Project link | [View source](https://github.com/stackiid/repograph) | Owner URL in the production contract and disclosure |
| New public navigation | Guide, About, origin, development, Contact, privacy, terms, permissions and 404 | Static routes and a custom 404 document. See [the public site guide](PUBLIC_SITE.md). |
| Design review | `review/` | Local fixture only. Home, three import sources, progress, rejection, saved empty, map, files, table and source. |

## Worker transition

1. Preserve the exact scheme, hostname and port to retain browser storage. Preserve `repograph_preferences_v1`, `repograph_local_db` version 1, existing object stores, snapshot bundle version 1 and graph schema 1.2.0 with 1.0.0 and 1.1.0 readers. Changing origin requires an independently planned export and restore. A public page must never inspect the private store.
2. Keep the existing script URL `repograph-sw.js` and project root scope. An import-only head marker chooses the parent in the split build. No registration until the user opts in. An already enabled registration may update in place.
3. Generate Home and Import in separate documents, and hash both. Validate every response before opening the new version cache. The activation check revalidates both before removing older versions under the same scope. Only exact document navigations are eligible. Never cache URLs, project responses, repository data, source, forms or analytics. Preserve unrelated caches.
4. The Phase 10 worker uses network first for the original root. Online it receives Home during transition. Offline before the upgrade it can still serve the old app. After upgrade both document forms support cold offline entry. Reconnect and repair if bytes are damaged. A failed install leaves the previous valid shell available.
5. Roll back by restoring the exact prior HTML and worker together at the same base, then check the registration online. Retire the split routes only after existing clients can recover. Never clear the profile to perform an upgrade or rollback. A tab containing unsaved work must keep a save or export route before leaving.

## Rehearsal

`npm run build:review` builds both outputs. Serve `review-dist` on loopback only. `npm run test:ui` runs the browser rehearsal with the QA environment in [acceptance](../testing/FINAL_ACCEPTANCE.md). Set `RG_UI_PREVIOUS` to the absolute directory of the unmodified Phase 10, UI 1 or UI 2 production pair to verify its hashes and run the upgrade from that exact release. Without this variable CI exercises a generated single-document to split-entry transition. The test creates its own temporary browser profile and static server. Live Pages settings, redirects, service worker rollout, custom 404 and analytics remain outside this rehearsal.

## UI 2 controls

`/repograph/controls/` is a local review path only. The isolated gallery is excluded from the production output and offline worker manifest. It uses no routing or workspace persistence. See the [interaction guide](INTERACTIONS.md).
