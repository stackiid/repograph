# RepoGraph workspace guide

## Trace a change

1. Open Import and choose **Try isolated demo**. Pulse Commerce starts on the map. On a phone, tap **Files**.
2. In Explorer, expand **src** and hover or focus **App.tsx**. The graph highlights its direct connections. Press Enter or click to keep that file selected.
3. In **Used by**, find **src/main.tsx**. Its import points to **App.tsx**. In the opposite direction, **Uses** lists the modules that App.tsx imports. The numbers count neighboring files. One neighbor may have several pieces of evidence.
4. Open the import at line 3. Escape or Close returns to the same file evidence. For longer reading, choose **Source** above the canvas. The file stays selected when you switch to **Table** or **Graph**. A project saved without source can still show recorded evidence. Read the availability message if the text is missing.

## Arrange the workspace

- The desktop bar identifies the project, its mode and local save status. Layout, Jump, Save and Export stay in reach. Open **More** for additional commands, including Import Another and Reset pane layout. Ctrl K or Command K opens Jump when enabled. Saving a project stores a local copy in this browser.
- Files, Search, Paths and Health share the left pane. The inspector opens when you select a file. Toggle either pane using the outer buttons. Drag a divider or focus it with Tab. Left and Right move it by 12 pixels, Shift increases the step to 40, Home and End move to the permitted limits, and Enter or a double click restores its default.
- Each folder has its own disclosure. Up and Down move between rows, Right expands or enters a folder, Left closes it or goes to its parent, and Home and End jump to the first and last visible entries. Collapse folders changes the list. The adjacent grouping control changes the map. Typing a file filter reveals matches inside collapsed folders. Show more adds 150 files at a time. Indent guides stop growing at seven levels so a file name still fits. Full paths remain available in the row hint and inspector.
- Hover and focus offer a temporary trace. Select a file to pin it. Use the inspector for evidence, focus depth, paths and source. Read the relationship type and evidence status before assuming a confirmed dependency. A missing or unsupported analysis can leave a file without recorded links.
- Use Full screen graph to concentrate on the canvas. Escape restores the surrounding panels. Fit shows the visible graph. Center brings a selected node into view. Changing a graph layout or explicitly requesting a new view can move the camera. Changing reading surfaces preserves it.
- On phones, the first view centers a connected file on larger maps. Use Files, Search, Inspect and More at the bottom. The map tools menu keeps Fit available. Browser Back closes the active sheet first. Within an evidence preview, use Close or Escape to return to the inspector. Table gives a structured way to browse the same files.

## Feedback during work

UI 6 shows a full opening state immediately during internal navigation. The public and Import documents carry the same graphic before the main resources. The analyzer, saved list, ZIP refresh, source search, saving and export previews use the node indicator during pending work. A known total allows stage counts. Unknown totals keep a text description. The graph reports layout and paint using animation frames. Quick tasks can finish without showing an indicator. There are no synthetic speed tests, fixed display holds or invented percentages.

Panels slide and fade. Dialogs use a small scale change with a 200 ms entry and a 160 ms exit at full motion. Pointer resizing tracks the divider directly. Choose reduced motion in settings or use the device preference. Progress text, the selection border and focus outlines remain available without movement.

## State and implementation

The preference key `repograph_preferences_v1` stores Explorer visibility and the preferred left and right widths in `panes`. Defaults are 340 and 328 CSS pixels. Desktop mode begins at 1024 pixels and switches back below 984 pixels. Temporary width constraints do not overwrite a preferred width. Sheet history uses a single boolean marker without paths, queries or file contents. Source search mode, query, case setting and tree expansion are session state.

- `src/app/panes` and `src/features/settings/panes.ts` handle resize, persistence bounds and drawer history.
- `src/features/graph-explorer/tree` builds the nested list. `useFileTrace.ts` and the inspector handle direction and temporary focus.
- `src/features/navigation/CommandStrip.tsx` measures overflow. `src/app/WorkspaceToolbar.tsx` contains the permanent commands.
- `src/shared/ui/overlays/motion.ts` handles transitions. `src/shared/ui/feedback/loader.css` styles both the public and private indicators.

See [guided import](GUIDED_IMPORT.md), [interaction details](INTERACTIONS.md) and [acceptance checks](../testing/FINAL_ACCEPTANCE.md).
