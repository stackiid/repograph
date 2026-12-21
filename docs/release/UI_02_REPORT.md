# RepoGraph UI Phase 2

16 December 2026 | Shared controls, motion and the warm palette

## Scope

The approved archive is `RepoGraph_UI_Phase_1_Verified.zip`, SHA-256 `42bbcca87ff2034e295914c6204415bb0d227919e51936b5864b94c39eef1d05`. Its 643 files matched the original inventory. Before editing, the baseline passed 237 tests, 12 browser suites, 61 axe scans and the existing three benchmark sizes. The original codebase remains available for rollback.

Ubaid chose amber highlights, orange-red actions and selected paths, comfortable spacing with a compact option, subtle motion, and both a charcoal and an ivory theme. The seven-node shape is retained. The palette applies to the running app, reference frames, favicon family, illustrations, graph styling, export presentation, raster diagrams and printable output. User content and raw data exports retain their original values. See [brand and provenance](../ui/BRAND.md) and the [interaction guide](../ui/INTERACTIONS.md).

## Compatibility

| Area | Behavior and acceptance |
|---|---|
| Analysis, layout and local storage | Existing contracts, parser, ZIP limits, IndexedDB records and preference keys remain. Visible file cards measure their actual height to prevent a WebKit resize loop. Offscreen nodes keep their estimates. |
| Shared controls | `src/shared/ui` owns five groups of components. All 33 selects use one popup implementation. The 11 blocking confirmations have named subjects, safe focus and asynchronous results. The previous keyboard, storage and cancellation checks use roles and labels. |
| Import and project review | Native file pickers remain accessible through styled ZIP and snapshot buttons. The last local selection appears in the active session. A narrow toolbar keeps the project name and file drawer reachable. |
| Published entry | The production target remains the analyzer with the existing root service worker. The Home rehearsal, guided frames and state gallery live only in `review-dist`. Nothing has been published or sent to a third party. |
| Rights and privacy | Existing licensing and permissions are unchanged. Analytics remains off. No new API, key, remote asset or collection route. |
| Release checks | 70 features, PNG, 30 command aliases and dynamic bookmarks remain in the [coverage ledger](../ui/COVERAGE.md). [File inventory](CHANGES_UI_02.md) covers every source path. |

## Evidence and rollback

- `npm run verify` runs manifest and integrity checks, production and gallery type checks, lint, unit tests, schemas, module boundaries, production build, worker and Pages contract, asset hashes, contrast, control inventory, packaging and documentation checks.
- `npm run ci` adds review builds and 13 browser suites. UI 2 exercises mouse, keyboard, emulated touch, viewport changes, custom validation, cancel and commit, forced colors, reduced motion and gallery isolation. The phase 7 suite cancels draft replacement and discard, then checks the original draft. Phase 10 covers stale saves and project replacement. The browser suite still checks 4K to 16K PNG exports.
- Run `npm run benchmark` for the 20, 200 and 800 file workloads. The separately supplied verification record contains timings, ZIP hashes, size deltas and device limits. A visual review PDF and standalone controls document accompany the source archive.
- Restore the matching UI 1 `index.html` and `repograph-sw.js` together at the same base. Retain the root registration. Wait for the online update, then confirm saved projects and offline reopening before retiring the replacement. The expected UI 1 hashes are in `tests/browser/phaseui01.py`.
- Review the four touch and keyboard examples before the next phase. Real Windows, Android, iOS and native assistive technology checks remain owner-side checks. Automated results do not establish full accessibility conformance.

UI Phase 3 awaits explicit approval.
