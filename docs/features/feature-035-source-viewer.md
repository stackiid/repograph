# 035 - Source viewer

Macro-phase 5 | COMPLETE | Priority High (current phase) | Verified 2026-12-13

Related features and dependencies include 003, 006, 009, 010 and 036. See [ADR 005](../architecture/ADR/005-phase-five.md).

## Problem and user story

The preview dropped lines after 4,000 and had no outline. As a reviewer I need to inspect late declarations and hostile markup without running the project.

## Scope and expected result

Show imported local source safely with syntax highlighting, line numbers, and outline. Render untrusted source strictly as text, never executable HTML. Handle large and binary files safely.

The scope is interactive static review. Execution, editing, remote indexing and inferred runtime behavior are excluded.

## Implementation and algorithm

Source Preview now shows numbered text, a declaration outline, a selected line and controls for direct and relative navigation. Highlighting produces React text children. Markup, script and event attributes are inert.

Index line starts once per 80-line block, including CRLF, CR, LF and Unicode separators. Tokenize short visible lines with fixed rules for keywords, numbers, comments and literals. Split a long line into 8,192-unit parts. Binary extensions, NULs and excessive lengths disable preview.

## Interaction and accessibility

The dialog names its file, announces paging and marks the current line. Arrow keys, Page Up, Page Down and the line field navigate. Escape restores the prior focus. Empty, unretained, oversized and invalid destinations get separate messages. An invalid jump shows the file start with a warning.

These controls operate on an already loaded graph. Import progress and cancellation stay with the importer. Synchronous projections have no pending job to cancel. Use Escape to close a dialog and return focus. Findings include text labels and keyboard controls.

## Contracts, persistence and privacy

The shared document module reads only own properties of ProjectGraph.sourceContents. The modal takes a FileNode and a one-based line. The line region scrolls the active selection into view.

The implementation uses the existing TypeScript, React and React Flow application. DOM events handle interaction. IndexedDB stores explicitly saved projects and localStorage stores validated preferences. No new dependency, permission or network request is needed. The view and queries are transient. There is no new persisted field or migration. Snapshot schema 1.2.0 remains in use. Treat source and identifiers as private. React renders them as text. Imported code is never executed.

## Performance

The 4 Mi UTF-16 unit ceiling bounds indexing. The viewer mounts at most 80 lines. Lines beyond 2,048 units use plain text and the outline grows in groups of 50. See [production measurements](../testing/PERFORMANCE_BENCHMARKS.md).

## Implementation and test inventory

- `src/core/source/document.ts` (added)
- `src/features/source-viewer/SourceViewerModal.tsx` (changed)
- `src/features/source-viewer/SourceLines.tsx` (added)
- `src/features/source-viewer/SourceOutline.tsx` (added)
- `src/features/source-viewer/HighlightedLine.tsx` (added)
- `src/features/source-viewer/source.css` (added)
- `src/app/App.tsx` (changed)
- `src/test/source/document.test.tsx` (added)
- `tests/browser/phase05.py` (added)

No files removed. See the [complete inventory](../release/CHANGES_05.md) for supporting integration and documentation changes.

## Verification

Three unit tests covered literal rendering, exact line endings, late pages and unavailable files. Chromium found no injected elements, dialogs or outbound loads and passed long-line and focus checks.

- `node_modules/.bin/vitest run src/test/source src/test/insights` passed all 21 Phase 5 tests in eight files.
- `npx --no-install tsc --noEmit` and `npx --no-install vitest run` exited 0. All 161 tests passed.
- `npm run build` exited 0.
- `CHROMIUM_BIN=/tmp/chromium AXE_JS=../qa/node_modules/axe-core/axe.min.js python -B tests/browser/phase05.py` exited 0.

## Manual reproduction and acceptance

Import the Phase 5 fixture. Preview hostile.html as literal characters. In late.ts use Outline to reach finalLabel on line 4101, then go to 2 and press Page Down in the source region to reach 82.

The Chromium workflow and focused fixtures passed. See the [QA record](../testing/MANUAL_QA.md) for the distinction between recorded checks and manual coverage.

- [x] XSS-oriented fixtures, large/binary-file handling, line navigation, and keyboard access.
- [x] The existing import, analysis, selection and save workflows passed the regression suites.

## Limits and recovery

Color is a line-local lexical hint. Multiline constructs may be colored incorrectly. Extension and NUL checks can miss unusual binary data or reject legitimate encoded text. No editing or execution is supported.

Reopen the view or reimport the original project to refresh the analysis. Preserve the original ZIP and a private snapshot before rollback to Phase 4. Earlier builds can show different framework and test classifications. No storage downgrade is required.
