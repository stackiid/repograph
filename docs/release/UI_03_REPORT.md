# UI Phase 3 release report

18 December 2026 | Private review | Based on the approved UI Phase 2 source

## What changed

- Home now opens at the root. One main action opens the working Import screen. Four sample connections show their original line and direction.
- Added Guide, How it works, Story, About, Contact, Privacy, Terms, Permissions and a custom missing-page response. The first-person story and profile use Ubaid Ahmad’s approved material.
- Added a local six-topic contact preview, accessible validation, privacy guidance and test responses. Nothing is delivered. Contact and the three policy drafts remain excluded from indexing.
- Moved the private app to `import/`, retained saved bookmarks, added same-tab workspace history and cold recovery, and carried the existing offline registration over to the split build.
- Replaced oversized source number controls with a sticky gutter and compact aligned rows. A masked, parser-based token layer handles eleven languages. Other text remains readable.
- Replaced the two-file output gate with a full digest manifest. Source packaging includes the new site modules, reviewed artwork and regression tests. Changed deployment to a manual, separately authorized release.

## Evidence

The previous 1536 x 726 fixture showed 11 complete rows with 40 px controls. The updated build shows 24 at 22 px. At 390 x 844 with touch, the same fixture changed from 10 to 24 rows. Existing page, outline, references, navigation, source masking and long-line behavior remain in scope.

The [UI coverage ledger](../ui/COVERAGE.md) retains all 70 feature IDs, PNG exports and command coverage. Test the [public and private routes](../ui/PUBLIC_SITE.md) with the [integrated acceptance sequence](../testing/FINAL_ACCEPTANCE.md). The external verification record accompanying the archive lists measured results, clean rebuild, hashes, browser limits and open review decisions. The [file inventory](CHANGES_UI_03.md) compares the source with the approved 698-file baseline.

## Release boundary

No live publication, external delivery, analytics, new license or engine split. Legal details and retention remain for review. The guided import redesign is UI Phase 4 and requires explicit approval. Preserve the last approved deployment and existing browser storage for rollback.
