# RepoGraph workspace guide

## Tracing connections

Both Graph and Folders reserve space around cards and separate parallel connections. Dotted branches attach near the top edge of each folder item. Dependency arrows use separate positions along the sides. Follow a line straight through a crossing. The arrow points to the dependency. Zoom in to distinguish closely spaced lanes on busy maps. Select an arrow to isolate a relationship, then choose **Why this link?** to check its evidence.

Opening and closing folders recalculates the routes. With dragging unlocked, moving a file changes the space around it. Release the file to see the settled routes. Large maps snap a dropped card to a free cell. Reset layout positions to return to the automatic layout.

## Folders

1. Start in **Graph**. Choose **Folders** to view the current project root. The folders reflect included file paths after filtering. Empty directories have no file records.
2. Click or tap a folder, or focus it and press Enter or Space. Only its immediate children appear. Each folder shows the number of immediate items and the total file count. Open sibling folders independently. Close one to fold its descendants, or choose **Collapse all** to start over.
3. Dotted lines describe containment. Dependency arrows connect visible files. A hidden endpoint hides its arrow. Select a file, choose **Reveal links** to open the paths to its direct dependencies and importers, then inspect a link. Moving dots follow the same motion settings and rendering limits as Graph. On phones, tap **Inspect** for details.
4. **Source** reads the selected file when source is retained. **Table** continues to list the full filtered results. A wheel or two-finger scroll over the file rows moves the table. Tab to the table region for keyboard scrolling.
5. Switching views preserves the open branches during this session. Folder layout follows the hierarchy. Use **Graph** for other layouts and grouping. Folder cards and dotted branches never create saved file records, exported dependency facts or analysis findings.

## Reading and navigation

- Choose **Insights** and select a file or view. After opening a health screen, use the back arrow to return with that context intact. Opening Architecture directly makes the arrow return to the Insights overview. The cross closes the review. Arrow keys move focus along the graph and health view strips. Use Home or End to reach the first or last tool, and Enter to activate it. Swipe sideways when the whole row cannot fit.
- Open Settings from the gear or phone dock. Excluded directories expand as text wraps. Change the local ZIP limit and leave the field to apply it. Below 1 GB a separate button restores the full limit for the next import.
- Source opens on one page through 3,000 logical lines. Longer files prefer a blank line or a closing delimiter within the last 80 lines if the page count stays the same. Otherwise a complete line ends the page at 3,000. This is a text heuristic, so a long function or comment can span two pages. Go to line accepts absolute line numbers. Page Up and Page Down move between pages or by a screen on a single page. The reader creates syntax spans near the viewport. Use project search to find text outside the rendered area.
- Diagnostics shows the recorded analysis total and two separate lists of durations. A bar compares a reading with the largest duration in its own group. Measurements can overlap. Not measured means no reading was recorded. Choose **Review diagnostics** to inspect the local JSON. Download remains disabled until you approve the preview.

## Trace a change

1. Open Import and choose **Try isolated demo**. Pulse Commerce starts on the map. On a phone, tap **Files**.
2. In Explorer, expand **src** and hover or focus **App.tsx**. The graph highlights its direct connections. Press Enter or click to keep that file selected. On a phone, tap **Inspect** in the bottom bar to open the details.
3. In **Used by**, find **src/main.tsx**. Its import points to **App.tsx**. In the opposite direction, **Uses** lists the modules that App.tsx imports. The numbers count neighboring files. One neighbor may have several pieces of evidence.
4. Open the import at line 3. Escape or Close returns to the same file evidence. For longer reading, choose **Source** above the canvas. The file stays selected when you switch to **Table** or **Graph**. A project saved without source can still show recorded evidence. Read the availability message if the text is missing.

## On a phone or tablet

- Tap a file or connection to highlight it. The graph stays visible and the **Inspect** button lights up. Tap it to read the evidence. Close the drawer or use browser Back to see the same selection. Tap empty graph space to clear it.
- Open **Table** and choose **Files** or **Links**. File rows show the name first, the folder underneath, the category and status, and counts for dependents (in) and imports (out). The bent arrow in a link row leads from the importer to the file it uses. Use the magnifying glass to filter within the list. Results are paged in groups of 50.
- **Search** opens project search. The magnifying glass next to Save opens Jump for files, symbols and commands. Use the close button to dismiss Jump. Swipe the workspace tools or tap their chevrons. A short landscape window places those tools beside the project name.
- Open **Settings** directly from the bottom bar or use the gear in Files. In Personalization, pick a light or dark theme or follow the device. Reduced motion skips the color transition. Use Full screen to hide workspace controls and Exit full screen to bring them back.

## Arrange the workspace

- The desktop bar identifies the project, its mode and local save status. Layout, Jump, Save and Export stay in reach. Open **More** for additional commands, including Import Another and Reset pane layout. Ctrl K or Command K opens Jump when enabled. Saving a project stores a local copy in this browser.
- Files, Search, Paths and Health share the left pane. On desktop, the inspector opens when you select a file. Toggle either pane using the outer buttons. Drag a divider or focus it with Tab. Left and Right move it by 12 pixels, Shift increases the step to 40, Home and End move to the permitted limits, and Enter or a double click restores its default.
- Each folder has its own disclosure. Up and Down move between rows, Right expands or enters a folder, Left closes it or goes to its parent, and Home and End jump to the first and last visible entries. Collapse folders changes the list. The adjacent grouping control changes the map. Typing a file filter reveals matches inside collapsed folders. Show more adds 150 files at a time. Indent guides stop growing at seven levels so a file name still fits. Full paths remain available in the row hint and inspector.
- Hover and focus offer a temporary trace. Select a file to pin it. Use the inspector for evidence, focus depth, paths and source. Read the relationship type and evidence status before assuming a confirmed dependency. A missing or unsupported analysis can leave a file without recorded links.
- Use Full screen graph to concentrate on the canvas. Escape restores the surrounding panels. Fit shows the visible graph. Center brings a selected node into view. Changing a graph layout or explicitly requesting a new view can move the camera. Changing reading surfaces preserves it.
- Large projects open fitted to the graph. On phones, select a file to narrow your view. Use Files, Search, Inspect, Settings and More at the bottom. The map tools menu keeps Fit available. Browser Back closes the active sheet first. Within an evidence preview, use Close or Escape to return to the inspector. Table gives a structured way to browse the same files.


## Follow a path

Set the first file as A and the destination as B. If the dependency points the other way, reverse the endpoints. A path that exists only when you include inferred edges needs a closer source check. File and call paths answer different questions. Clear the focus and evidence filters before concluding that an intermediate file is absent.

## Read a dense map

Follow one stem from the right of an importer to its branches. A dot marks a split. Crossings without a dot are independent. The arrow points to the dependency. Select a file to emphasize related links and inspect the statements behind one pair. Use the arrows in the bottom navigation control to pan, Fit to recover the overview and the wand to replay file entry. Reduce motion from Settings if movement distracts from tracing.

Choose **More > Coverage (new tab)** to look up a suffix, package or API while keeping the workspace open. The catalog contains public rules and examples. It receives no selected file, query or project identifier.

## Search and keyboard use

Open Jump with Ctrl K or Command K outside a typing field. Search by path, symbol or route. Try `lang:python` in Files, then clear it before switching languages. Use a command such as `/impact` in Jump. Escape returns focus to the opener. See the [command list](COMMANDS_AND_COVERAGE.md) for context and layout commands.

The Settings gear below Health controls network access, archive limits, ignored folders, indexing, scanning, motion, theme, size, density, preferred layout and keyboard shortcuts. Display changes are immediate. Import limits affect subsequent analyses. The device theme applies until you choose an override.

## Review findings

Start with the Insights overview. Pick a change candidate, inspect its incoming chain and compare risky files with cycle evidence. An unresolved import can hide downstream consumers. Read the full context before modifying an API or removing a file. The [analysis guide](ANALYSIS.md) explains the formulas.

## Save your place

Save opens a choice between a local map or a local map with original text. Review the size and any overwrite warning. A view captures a perspective on the project. Before a destructive update or browser reset, export a portable snapshot and review the source switch. Keep the original repository separately. A screenshot, decision entry or named view cannot reconstruct source.

## Control ownership

New interactions use shared controls, links, dialogs and menus under `src/shared/ui`. The More menu supports arrow navigation, Home, End, Escape and links that open a separate tab. The [control inventory](../tests/ui/controls.mjs) counts feature consumers. Update it only after inspecting a real change to the call sites.

## Profiles


Under Insights, choose Profiles. Give a draft a unique name and set nonnegative integer ceilings. An empty folder selects the whole graph. A trailing slash restricts the profile to that exact project-relative directory prefix. For example, use src/ui/ and a maximum of five outgoing links. Six links raise a flag. Five do not.

| Check | Evidence | Interpretation |
|---|---|---|
| Frontend | Number of indexed JSX sites per file | Includes unresolved indexed sites. The graph requires symbol indexing. |
| Dependency | Per-file fan-out and optional cycle membership | Counts distinct resolved file links across the graph. A scoped file can point outside the selected folder. |
| Maintainability | Line count and recorded branch decisions | Missing branch profiles are excluded. The panel reports coverage. |
| Secret patterns | Existing candidates in selected scanner families | No additional scan. Exclusions, reporting limits and missed patterns remain possible. |

Run profile evaluates the draft over the whole analysis independent of visual filters. Results sort by file ID, line and reason. Saving persists only the profile. Import accepts JSON as an unsaved draft. Export profile writes that draft after validation. Choose a saved preset to edit, rename or delete it. A stale revision or failed write leaves an error and permits exporting the draft. Reopen Profiles before retrying. Browser local storage is shared by tabs. Simultaneous writes cannot provide a transactional lock.

## Decisions and notes

Save the project explicitly before authoring entries. In Decisions choose the entry type and supply a title and Markdown. Use the optional module and view selectors to link, change or remove targets. A title, body, kind, path or view name can be searched. Link buttons open existing modules and named views. Renaming a view updates matching entries in the same transaction. Removing a view unlinks it while keeping the entry. A missing module after an update is marked and can be reassigned.

The app keeps authored Markdown as text and never renders it as active HTML. A dedicated download exports one saved entry. Its title, timestamp and links are included. HTML, brackets and URL delimiters are escaped. Common headings, emphasis and lists remain readable. The file is for review and is not a lossless backup of the editor state. No source-derived decision or business intent is generated. Changing tabs discards unsaved drafts. Close and reopen after refreshing stale data. Export entries before deleting their project.

## Design system

Open Design system and select a candidate. The summary and counts use the complete graph. Reuse groups use symbol identity, even when several components share a display name. Consumers count distinct files, including the defining file if it uses the component. Site counts retain repeated calls in one file. JSX aliases and supported re-exports use the existing binding resolver. A matching framework finding adds supporting evidence. Inferred bindings can be incorrect when runtime dispatch, wrappers, lazy loading or framework conventions intervene.

Unassigned JSX sites include unknown and indirect bindings. Other framework declarations appear separately. Template consumption outside JSX is unsupported. A declaration does not prove membership in an organization's design system. Inspect prop evidence reads explicit JSX attribute names at a specific line and column from available text. It never evaluates values. Spreads remain unknown. Additional syntax inspection is limited to 256 Ki characters per file and 40 names per site. Damaged syntax and missing source produce a reason. Reimport the original ZIP to recover source and index information.

## Inspect technologies

In **Insights > Technologies**, choose **Python**, **JS and TS** or **Other languages**, or filter the project inventory by framework, library or strongest evidence. Enter a distribution, module, package name or service folder. Open an entry to compare scopes and available version expressions. Choose **Show files on map** for a service. Use a file link to inspect it, or the line button to open the matching source if retained. Check the project-wide view by clearing the filter in Explorer.

For example, `tech:pandas evidence:usage` selects files with a known pandas API match. `tech:pandas evidence:declared` shows declarations. `scope:"tools"` adds a project-folder constraint. Available evidence filters are `declared`, `locked`, `imported`, `usage` and `inferred`. Language identity remains separate. An isolated file can still carry a technology mark. Try `tech:axios scope:"web"` to see evidence from one client package, then add `evidence:usage` to narrow the results to API uses. Older projects require a fresh import to collect new evidence.

### Shared control counts

The [component inventory](../tests/ui/controls.mjs) checks 330 standard buttons, 24 direct icon buttons, 10 shared close buttons, two view strips and one drawer. The 61 input consumers include 20 Input uses, 14 SearchField uses, six NumberField uses, 21 Checkbox uses and a FileInput with one shared use counted once. The folder dialog and neighborhood controls bring the totals to 12 dialogs, 38 selectors, 86 choices, seven text areas and 40 disclosures. Fourteen confirmation calls across eleven modules include the large ZIP and limited analysis prompts. Both variants use the same keyboard-accessible confirmation panel.

## Reviewing a link on a phone

Select a line or a relationship in Table. Use Why this link? above the surface to open Evidence or choose Inspect and expand Why this link? there. Source-free imports show a reason in place of the line button. Value links only filters the working graph. Return to Evidence to restore all roles. Settings in the bottom dock includes Session privacy.

## Work from an editor

Select **Open folder** on Import. Review the eligible source bytes, metadata and exclusions before analysis. Use **Select folder files** if the browser refuses access. A browser without directory selection can still open a ZIP.

1. In **Groups**, inspect folders or packages and expand the boundaries you need. Jump to a file or symbol to reveal a hidden match. **Neighborhood** starts from the file containing the selected symbol. Choose Uses, Used by or Both, one to three hops, confidence and role. Mixed statements match either role. Lazy imports count as values. Project metrics keep full scope.
2. After editing locally, use **Refresh folder** or **Reselect folder**. If the browser supplies an active handle, enable **Follow changes while open** to check in the foreground. Pause before reviewing a sensitive change. Hiding the page stops following. Resume explicitly after returning.
3. Choose **Changes** to review file names, unique move suggestions, parser reuse and exclusions. The comparison keeps at most one previous map of up to 24 MiB in file sizes and 25,000 links. Above this limit only change details remain. Reimport the original to obtain unavailable source. A snapshot cannot reconnect to a directory.
4. In Jump use `/refresh`, `/changes`, `/evidence`, `/tests` or `/previous`. The first two require an active folder. Previous requires history. Review candidates, not a guarantee that a test runs. Save changes deliberately if they should survive session close.

## Review changes

Open Insights, then Review changes. Compare and Impact also offer a shortcut. Inspect the base and candidate, check their source counts, exclusions and rules, and swap if needed. Use current and previous folder maps after Refresh, saved workspaces, ZIPs or snapshots. Optional files are local. Reattach LCOV after changing its revision. To compare a policy consistently, attach one shared rules file.

Compare, then filter Changes, Impact, Tests, Gaps and Activity. Open Source on a row or hop and use Back to finding. Pick a file and exported declaration to simulate removal. Mark a finding Reviewed, Needs investigation or Accepted with reason. Recheck stale decisions. Closing Insights discards this checklist. Preview before exporting. Match a location-enabled JSON only against a trusted local map.

In Pulse Commerce expand Guided review. Follow discountRules, cartEngine and useCart. Compare CheckoutPage with TopNav, then open cartEngine.test.ts. The subtotal assertion could pass with a wrong final amount. A useful new test would check the final total with a qualifying discount.
