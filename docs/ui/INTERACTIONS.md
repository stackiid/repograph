# Interaction guide

UI Phase 5 adds the [editor workspace](WORKSPACE.md). UI Phase 4 routes the launch choices through a tab list. See [the import guide](GUIDED_IMPORT.md) for key bindings, return visits and layout. The Major-2.1 JSX audit counts 265 Button, 21 IconButton, 5 Link, 2 Tabs, 62 Notification, and 25 Disclosure consumers. The 287 button and drawer sites and 50 field sites including the language guide search are checked in `tests/ui/controls.mjs`. Font Awesome supplies all interface icons.

## Historical UI 3 inventory

UI Phase 3 adds the Import wordmark link and one saved-list link in the cold recovery notice. Resume workspace adds a Button. The application now has 238 Button sites, 14 IconButton sites and four Link sites. The source number uses the shared row variant with an editor-specific box. Static public documents use styled HTML controls and share the theme, motion, font and graphic assets. See [public controls](PUBLIC_SITE.md) and `tests/browser/phaseui03.py`.

## Historical UI 2 inventory

UI Phase 2 | 16 December 2026

## Try the controls

Run `npm run build:review` and start `python -m http.server 4173 --bind 127.0.0.1 --directory review-dist`. Visit `http://127.0.0.1:4173/repograph/controls/`. The generated controls document also opens directly from disk. Use a local server for the full analyzer. WebKit can block local reads when the page itself uses a file URL.

The gallery uses the same components as production. It keeps a six-file illustration in memory, with independent sample status messages. The app retains the full Pulse Commerce demo. Gallery file selection shows only the local filename. No upload, extraction, storage write or live project deletion occurs. Refresh to start over.

| Try | Expected behavior |
|---|---|
| System, Dark, Light and Compact | System follows the device. A manual choice overrides it. Compact decreases spacing while keeping touch targets usable. |
| Files, then the src folder | The drawer opens with Close focused. Right expands, then moves into the folder. Left returns or collapses. Home, End and the vertical arrows move. Enter chooses a file. Escape closes. |
| File node or Next file | The chosen filename is announced and incoming or outgoing connections become solid orange-red. The remaining connections are dashed in the illustration. Reset graph returns to the starting point. |
| Graph layout | Enter or Space opens the list. Arrow keys skip disabled choices. Home, End and letter prefixes move the active option. Enter or Space commits. Escape, Tab or an outside press dismisses an uncommitted choice. |
| File names and Label size | Space toggles the switch. The slider is unavailable while names are hidden. The range responds to pointer, touch, arrows, Home and End. |
| Import | Choose or drop a ZIP. Try a different extension. Check settings with an empty name or a file limit outside 1 to 20,000. The first invalid control receives focus and an associated message. Correct it and try again. |
| Feedback | Filter to zero results, clear the query, and scroll the table. Show state offers loading, error, partial, offline, conflict, cancelled and complete examples. An unavailable action is skipped. Run again restores the loading sample. |
| Remove sample | Verify the project name. Cancel is focused first. Tab and Shift+Tab cycle between the choices. Escape and Cancel dismiss. Confirming removes only this sample and reveals Restore sample. |

## Control inventory

`node tests/ui/controls.mjs` parses syntax trees. Counts refer to call sites, so one option inside a loop may produce many rows. The plan counted 48 input-like strings. Two were `Input` type parameters in ComparePanel. There were 46 actual input elements.

| Approved UI 1 source | UI 2 responsibility |
|---|---|
| 253 button sites | 237 Button, 14 IconButton, 1 close button owned by Drawer and 1 relationship toggle converted to a native Checkbox with a row label |
| 46 inputs | 15 Input, 1 aliased FileInput, 11 SearchField, 6 NumberField and 13 Checkbox. The relationship toggle brings the new checkbox total to 14. |
| 33 selects | 33 Select and 74 Choice sites. Select uses a single Combobox and Listbox implementation. |
| 5 text areas, 5 forms, 2 links | 5 TextArea, 5 Form, 2 Link |
| 22 disclosure blocks, 1 table, 1 tab strip | 22 Disclosure, 1 Table, 1 Tabs |
| 11 dialog surfaces and 11 blocking confirmations | 10 Dialog consumers, 1 Drawer and 11 asynchronous requests to ConfirmationProvider across 8 modules |
| Upload drop region, inline and native progress, status and alert containers | 1 FileDrop, 2 Progress, 63 Notification and 9 ScrollArea consumers. The shared Form also associates inline validation with the affected field. |
| Native title hints | Button, Link and text field details feed one delegated Tooltip. Keep a separate accessible name, including for graph controls and compressed icon actions. |

All product controls are in `src/shared/ui/`. Controls are reusable inputs and actions. Navigation owns tabs, disclosure, menu and tree behavior. Overlays own positioning, panel motion, modal focus integration and temporary hints. Layout owns scroll and table surfaces. Feedback owns progress and announcements. Switch, Slider, Radio, Tree and Menu have interactive gallery coverage. The existing explorer retains its folder folding and file commands, separate from the simpler tree example.

## Keyboard, touch and feedback

- Use Button with an explicit submit type for forms. Buttons default to a non-submitting action. Use Link for navigation. Name every IconButton. Keep busy actions disabled until the operation settles. Only show success after a completed operation.
- Preserve native editable inputs, autofill, radio grouping, number limits, file selection, table structure, progress values and scrolling. Form uses the constraint API and a custom error linked by `aria-describedby`. Product-specific validation stays with the relevant feature.
- Left and Right move across tabs. Home and End move to the outer tabs. Menus use Up, Down, Home, End and Escape. The listbox keeps focus on the combobox and exposes its active option. It opens above or below according to the visual viewport.
- A modal has a name, starting focus, Tab loop, Escape behavior and focus restoration to a surviving trigger. A nested listbox receives Escape first. Confirmation names the affected record and describes the consequence. Cancellation resolves false. A second request during an active confirmation also resolves false.
- The 11 requests cover replacing an existing project, deleting from the dashboard, leaving via the import command, removing the offline cache, replacing and discarding a draft, deleting a view, removing a stored or damaged record, deleting a journal entry, clearing local data and deleting a profile.
- Primary feedback uses a 90 ms press and 120 ms hover. A hint appears after 400 ms of keyboard focus or hover. Escape dismisses it. Motion Mini animates a panel by 6 px or a drawer by 8 px over 200 ms. No timer delays a save, local analysis or cancellation. Disabling movement keeps focus, status text and selection visible.
- Standard scrollbars use the platform hit area with themed tracks and thumbs where supported. Forced colors preserves native checkbox, radio and slider rendering and uses system highlight outlines. OS file choosers, print panels, security prompts and some overlay scrollbars remain outside app control.
- The phone toolbar separates project identity and commands. The shortest viewport retains scrolling, including the horizontal workspace command strip. Source and project text uses React text nodes. Masked snippets stay masked in tooltips.

## Verification

`npm run test:ui` follows a production build with both review suites. See [acceptance](../testing/FINAL_ACCEPTANCE.md) for the QA setup. The controls suite checks the standalone gallery and the running app. To repeat the narrower comparison with installed browsers, run `RG_CONTROL_ENGINES=chromium,firefox,webkit python -B tests/browser/phaseui02.py` on a prepared host. Use real Windows Chrome and Android devices to check font rendering, zoom, screen readers, touch scrolling and system file selection before public deployment.
