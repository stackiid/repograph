# Navigating the workspace

Use the explorer to find a starting file, the center pane to understand its surroundings and the inspector to read the evidence. The map and the table share the project analysis. Switching views should not require another import.

## Choose a starting point

**Files** shows the repository tree and the active filters. Expand the directory path one level at a time. The number beside a folder counts files below it. Large trees can show the first batch of files before offering more.

**Jump** accepts a filename or a command. Type `/` for the choices available in this context. **Search** looks through retained code. A source-free snapshot still supports navigation by recorded name and path.

## Four views

| View | First action | What to look for |
| --- | --- | --- |
| Graph | Select a node and use Center. | Incoming and outgoing links relative to that file. |
| Folders | Open a top-level directory. | Its immediate children, separate from files inside closed branches. |
| Table | Scroll through files or expand individual relationships. | Fan-in, fan-out, status and a keyboard path to evidence. |
| Source | Enter a line number or use the outline. | Declarations, uses and the text behind a recorded location. |

In **Folders**, select an open folder again to contract it. **Collapse all** returns to the root. A dotted containment line answers where the file lives. A dependency arrow answers what the file uses. Open both branches to compare the underlying files.

The source viewer is read-only. Up to 3,000 lines fit on a page. Use **Go to line** for an absolute line number in a longer file. Use the displayed range when describing a location. Pattern masking can change what appears on screen.

## Follow a relationship

Select a file and read **Uses** and **Used by** in opposite directions. Select a link and choose **Why this link?** to compare the recorded sites. Check the kind and confidence before deciding whether a type import, render relationship or possible call matters to your change.

If a map is too dense, use a neighborhood or filter by relationship. Use Paths to choose two endpoints. A directional search can have no result even when the reversed pair is connected. Reset filters and fit the graph before you conclude a file is missing.

## Touch and keyboard

On a small screen, tapping a link keeps the graph visible. Use **Inspect** in the bottom bar when you want the details. Close panels with the cross button. Table supports wheel, trackpad and touch scrolling. On a keyboard use Tab to reach controls and Enter to activate the focused result. Escape dismisses a dialog.

Use Settings to adjust density, contrast and motion. When a layout makes two relationships hard to distinguish, open the table or use the legend. See [Commands and coverage](COMMANDS_AND_COVERAGE.md) for other routes to the same controls.
