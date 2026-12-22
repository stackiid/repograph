# UI Phase 4 review

18 December 2026 | Local candidate | Based on RepoGraph_UI_Phase_3_Verified.zip

## Changes

The owner approved guided source selection, a contextual three-step guide and Pulse Commerce as the first demo. The additional Home sections, separated workspace panels, phone map focus and scrollbar updates are included in this handoff. The remaining workspace phase requires separate approval.

The [guided import guide](../ui/GUIDED_IMPORT.md) documents sources, controls, recovery, progress and implementation. See the [interaction inventory](../ui/INTERACTIONS.md), [component and feature coverage](../ui/COVERAGE.md), [asset provenance](../ui/BRAND.md) and [file inventory](CHANGES_UI_04.md).

## Compatibility

- Home remains at the root. Import and saved bookmarks retain their current addresses and service worker scope.
- The parser, schema, saved record formats, graph algorithms, snapshot readers and export formats remain in place. Import Another keeps the map in memory until a successful replacement. The existing source replacement and stale edit safeguards remain active.
- GitHub accepts public repository addresses and explicit branch links. Credential-bearing parameters and unsupported source paths are rejected before fetch. Counts track completed files. No provider credentials, new runtime dependencies, analytics or network probes were added.
- The distribution uses local Font Awesome icons and the approved RepoGraph identity. Existing source rights and notices remain intact. The former Material diagram asset remains only in the historical source inventory.

## Acceptance and handoff

Run the [full acceptance procedure](../testing/FINAL_ACCEPTANCE.md) and [packaging checks](RELEASE_PROCESS.md). UI 4 adds six unit checks, a production browser suite and ten accessibility scans. These cover responsive methods, keyboard control, both themes, drag and drop, connection failures, retry, local recovery, demo isolation, source availability, panel geometry and scrollbars. The earlier browser suites continue to check old data, offline launch, privacy, source preview, saved views and exports. The external verification record supplies actual measurements and archive hashes to avoid a self-referential checksum.

No deployment, domain changes or contact delivery are authorized. Contact remains simulated. Legal drafts, retention, final rights and analytics provider approval remain open. Restore the entire previous matched build for rollback. Preserve local project storage.
