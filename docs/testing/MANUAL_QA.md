# QA record

## Phase 1

Checked 2026-12-12 in headless Chromium. The visual review used rendered screenshots. The interaction results below were checked by Playwright assertions. They are reproducible manual steps. No independent human or assistive-technology session was performed.

## Visual and real repository review

1. Open the production build at 1366 by 880. The ZIP picker, optional GitHub input and labeled demo section appeared separately. The settings and theme controls remained visible.
2. Select the supplied repository ZIP and download analysis-only JSON. The canvas, sidebar and inspector appeared together. The original 49 files produced 33 analyzed modules, 16 metadata records, 84 local edges and 188 statements. There were 52 external references, no unresolved local references and no parser errors. The original masking test contains a synthetic credential example.
3. Resize to 820 by 970. The side panels collapsed into drawers. The canvas, layout switch, save, export and table controls remained visible. Large graphs fit at small scale. Use zoom or Table View to read individual modules.

## Interaction checklist

| Steps | Observed result |
|---|---|
| Load under /repograph/ in a clean profile. Select malformed bytes and retry with a three-file ZIP. | Visible ZIP alert, then worker-created graph with three nodes. |
| Focus a graph link and press Enter. Select the main module by keyboard in Table View. | Edge evidence included an inferred call. The inspector switched to the selected file. |
| Open source, press Escape, search for state:inferred, then a missing name. | Source displayed as text. Focus returned to the trigger. Two results then zero. |
| Search Code for greet, then choose main and lib in Path. | A matching definition and shortest directed path appeared. |
| Save, download JSON, SVG, Mermaid, CSV and Markdown. Reload and reopen. | Each download contained its expected format. JSON held three nodes, one edge and no source dictionary entries. The workspace reopened. |
| Reimport the JSON, then try malformed JSON. Dismiss and confirm separate delete prompts. | Valid import restored the graph. Invalid data produced an alert. Only confirmation deleted the record. |
| Enable local-only mode, reload, start a 1,200-file import and cancel. Retry with a broken JS file alongside valid modules. | GitHub form disabled. Cancellation surfaced. Four nodes survived with a parser diagnostic. |
| Seed one corrupt IndexedDB row alongside a valid save. Clear after confirmation. | Warning visible with valid record still accessible. Reload showed an empty list after clearing. |
| Disable Worker, abort a write transaction, then disable IndexedDB. | Fallback diagnostic, transaction error without a success toast, then storage availability warning. |
| Open at 390 by 844. Disconnect after page load. Import a ZIP and open and dismiss the left drawer. | Landing page fit the width. Local import, Files tab and Escape worked offline. |

The main workflow observed no external HTTP requests or page exceptions. axe-core found zero violations for WCAG 2.0 and 2.1 A and AA tags on the landing and table-with-inspector states. This is limited coverage. Screen reader behavior, Firefox, WebKit, live GitHub and cold offline startup were not tested.

## Phase 2 reproduction record, 2026-12-12

Serve the production build under /repograph/ and use the in-memory ZIP defined in tests/browser/phase02.py. The steps below are repeatable by hand. Playwright executed the interactions in Chromium 158.0.8127.0. Desktop screenshots were also visually reviewed. There was no independent human usability study or screen-reader session.

| Action | Observed result |
|---|---|
| Import the eleven-file project. Select Page.tsx in Table View. Expand Framework evidence and activate the React Router /orders location. | The source dialog opened at LinkRoute. Only the intentionally broken Python file was counted as a parse error. |
| Escape, open Code and Symbols. Search a missing name, then twice. Expand by keyboard and activate Definition and Reference. | An empty message preceded the real match. Definition opened lib.ts and the double reference opened run.ts. |
| Open Calls. Filter double and inspect data flow. Trace Page to twice, then filter unresolved calls. | The display showed input to value, twice to output and two call steps through run. The callback had no resolved target. The trace and inspector were legible together on desktop. |
| Save, export JSON and Markdown, reload and restore, then import source-free JSON. | Calls survived reload. JSON contained references and flows with no source contents. Markdown included the selected flow. Source actions reflected unavailable text. |
| Change a flow's call ID to a missing ID, then import a 1.0.0 snapshot. | The first produced an error. The second opened with a legacy notice and no fabricated references. |
| At 390 by 844 open the file drawer and Symbols. | One visible search control and no document overflow. The first run exposed duplicate controls. Rendering one sidebar at a time fixed this. |

The two browser suites reported no unexpected external requests during local analysis and no axe findings on four tested states with the configured WCAG tags. The Phase 1 suite also exercised cancellation, retry, worker fallback, offline import after load and storage failure. These checks do not establish compliance across all browsers or assistive technologies.

## Phase 3 reproduction record, 2026-12-12

The seven-file fixture is generated by tests/browser/phase03.py. Playwright executed these interactions against the production single HTML under /repograph/. Desktop dashboard, risk map, editor and mobile risk screenshots were also inspected visually.

| Action | Observed result |
|---|---|
| Use Enter on Architecture health. Review file counts and open Cycles. Trace the opposite edge and select the UI member. | One group, two distinct closed-path starting points, depth 1, folder metrics and four decisions for the UI file. |
| In Findings check unused exports and missing imports. Open Rules and enter a duplicate key. | The export and missing target were visible. Duplicate JSON keys raised an alert and disabled application. |
| Load Layer preset and preview. Add src/data/io.ts as the only entry, then add Client and Storage style owner rules. | Two layer findings, then a stale preview that could not be applied. A fresh combined preview had three findings. An evidence click retained the editable draft. |
| Download the draft, try a malformed import and then import the correct file. Preview and apply. | Failed import was explicit. The valid file matched exactly. The UI module had five explained review signals. |
| Inspect an offending edge, save, reload and reopen. Export Markdown and source-free JSON. | The evidence inspector opened. Rules and findings survived reload. Markdown contained the closed path and policy count. JSON preserved the applied policy without source. |
| Reimport on a 390 by 844 viewport and visit all six sections. Use Escape, import a snapshot with an invalid explicit entry, then an empty graph. | No horizontal overflow in the panel or active section. Unavailable source was identified. Invalid entry was rejected. The empty project showed a recovery message. |

In Chromium 158.0.8127.0, axe-core reported no tagged WCAG 2.0/2.1 A or AA violations on Overview, the rule preview and the risk map. The four earlier states were retested. No unexpected external HTTP requests or page errors were observed. This is a sampled browser check. No live screen-reader or cross-browser session was performed.

## Phase 4 reproduction record, 2026-12-12

These are manual reproduction steps. The recorded outcomes come from Chromium automation with focused unit fixtures. Desktop and mobile captures were also inspected visually during development. No live assistive technology or physical phone session was conducted.

| Feature | Procedure and expected observation | Result |
|---|---|---|
| 025 | Choose each layout with a cycle and a disconnected file. Confirm six separate cards, five links and unchanged IDs. Change spacing and reset. | Passed |
| 026 | Select a.ts. Choose outgoing for three files, incoming at two hops for four. Exit to restore six. Check the current scope in the footer. | Passed |
| 027 | Switch from package to feature. Fold two feature files, inspect one internal and four boundary links, open the x2 arrow and inspect the second original source. | Passed |
| 028 | Trace main.ts to io.ts. Check two hops and the third numbered card. Disable static imports to get no path. Enable them and reveal the trace. | Passed |
| 029 | Enter in:bad, then lang:typescript symbol:greet edge:import out:>=2. Check the error followed by one match. Reset to six files. | Passed |
| 030 | Use Ctrl+K in a search field, then on Shortcut help. Select a.ts with arrows and Enter, jump through a breadcrumb, center it, step back from README and move forward. | Passed |
| 031 | Change every selector, use reduced motion, switch themes, save, reload and reopen. Confirm all choices and no animated trace edges. Inspect dark appearance and light graph and legend with axe. | Passed |
| 032 | Import 400 layered files. Observe 20 automatic groups with 400 files and 760 original links. Open the table, count 400 rows, search n0.ts, then clear to restore the overview. | Passed |
| 033 | Pin a.ts, add Home, rename to Start, save and reload. Reopen through Start, remove the bookmark and pin, clear history, check focus, then open a separate archive. | Passed |
| 034 | Open Legend on a light graph. Verify ten category icons, six line patterns, four evidence states and the explanation of group counts. Check mobile scrolling and Escape restoration. | Passed |

## Phase 5 reproduction record, 2026-12-13

These manual steps use the original and updated archives generated by the fixture function in tests/browser/phase05.py. Results are from automated Chromium interaction and focused fixtures. Desktop and narrow-screen screenshots of the source viewer and a desktop component view were also inspected. No physical phone or live assistive technology session was conducted.

| Feature | Procedure and expected observation | Result |
|---|---|---|
| 035 | Import the Phase 5 fixture. Preview hostile.html as literal characters. In late.ts use Outline to reach finalLabel on line 4101, then go to 2 and press Page Down in the source region to reach 82. | Passed |
| 036 | Select line 2 of Card.tsx, expand Definitions and references, choose Definition value, then Reference get. In Symbols search for notKnown and inspect the unresolved reason. | Passed |
| 037 | In Code try (x+)+ in Regex and observe rejection. Search for ^export, cancel another query, retry it, then find Card.spec in Filenames and open finalLabel in Source text. | Passed |
| 038 | Open Insights, select lib.ts and confirm two direct and two transitive dependents. Expand Card.tsx and follow the use of value. Look for Card.spec.tsx in the candidates. | Passed |
| 039 | Save the original fixture and import the update. In Insights choose Compare. Reject a version 99 JSON, then compare the original saved workspace or exported JSON against Current. Check the possible move from former.md to current.md. | Passed |
| 040 | Open Routes for the Phase 5 fixture. Follow /home to line 5 of main.tsx and press Escape to return to the route. Use the route unit fixture for nested and indirect configurations. | Passed |
| 041 | In Components select main.tsx. Find Card, its explicit title and the unknown spread. Change the focus to Card.tsx to find the reverse consumer. | Passed |
| 042 | Choose Card.tsx in Tests. Inspect the direct import in Card.spec.tsx. Choose the test to confirm the reverse source candidate. | Passed |

## Phase 6 reproduction record, 13 December 2026

Procedures use the generated ZIP fixture in tests/browser/phase06.py. Results refer to automated Chromium interactions, file readers and focused tests. Visual review included desktop and mobile captures and rendered PDF pages. No physical printer, live assistive technology session or second browser engine was used.

| Feature | Procedure and expected observation | Result |
|---|---|---|
| 043 | Open Export, choose a 1024 by 640 canvas, enter a title with angle brackets, then download SVG. Compare the preview and file and inspect the cycle arrows. | Passed |
| 044 | Choose Bottom to top, download the .mmd and open it in a Mermaid consumer. Check arrows for cyclic imports, independent nodes for duplicate display names and the counts in the final comment. | Passed |
| 045 | Download JSON and check that sourceContents is empty, then request a source-bearing snapshot and confirm the next download defaults to analysis only. Read the CSV with a standard parser and check the leading apostrophe on the formula-like path. | Passed |
| 046 | Open the fixture and preview the report. Confirm the graph, review signals, cycle and L2:1 relationship site. Choose Print / Save PDF with A4, 100 percent scale and headers disabled. Inspect page numbers and source exclusion. | Passed |
| 047 | Edit all nine settings and inspect at 200 percent zoom. Compare the preview with the downloaded file. Try a width of 8 and reset. Repeat at 375 pixels in light mode. | Passed |
| 048 | Download Architecture Doc twice. Compare the bytes and inspect the entry and language tables, closed path, real main.ts line 2 evidence and caveats. Confirm the private source comment is absent. | Passed |
| 049 | Download analysis and source bundles separately. Reject a malformed file, compare the analysis copy with the active project, then import both in turn. Source Preview should be disabled for analysis and show the original comment only for the explicit source copy. | Passed |

## Phase 6.1 | PNG

Load the first demo and open Export. Choose Export PNG with the keyboard. Check exact sizes and zoom at each level. Inspect the project, date, graph, legend and analysis summary. Return, change title, notes and theme. Save at 16K, zoom into a card and check the arrows. Cancel another download during rendering. Check a filtered view, transparency, narrow width and Escape focus. The Phase 6.1 production suite covers these interactions. Visual inspection included light and dark samples and native-size label detail. Physical print, assistive hardware and non-Chromium engines were not tested.

## Phase 7 acceptance walkthrough

Use a local production build under a subdirectory, a fresh browser profile and a small test ZIP. The automated Chromium suite exercised these paths. Physical device and assistive technology checks remain separate.

1. With no data, verify the dashboard offers guidance. Import the archive, save it and reload. Compare file type totals, links, last analysis and findings with the graph. Disconnect, then open the saved project.
2. Select a file and change the layout and filter. Save a named view with notes and tags, rename it and inspect the downloaded JSON. Reopen it from the landing page. Confirm that cancelling deletion preserves the entry. With an older record containing missing file IDs, verify a visible warning and a usable graph.
3. Opt into recovery. Change the filter or draft notes, wait for the success message and reload. Recover the draft and check the notes. Discard it with confirmation. Test blocked storage or simulated quota in an isolated test profile. Confirm that failures produce a warning and existing data survives. In Limits and privacy, review estimates and download the source-free analysis before removing an entry.
4. Import a clean project. Use Update ZIP with a changed import, a new target and a deletion. Compare the export with a fresh import of the new ZIP, excluding the project ID, timestamp and timings. Try a broken archive and cancel a large update. The previously displayed graph should survive.
5. On localhost enable offline launch. Inspect the scoped cache for the single index file. In a fresh offline tab open the app and saved project. Test a mismatched digest followed by a valid update in a throwaway deployment. Check that damaged bytes cannot launch offline. Reconnect, repair and clear the cache, then verify the saved project is still present.

## Phase 8 walkthrough on 2026-12-13

I stepped through the production UI using keyboard events in an interactive Playwright session and inspected active controls, focus styles and the reading order in Guidepup virtual screen reader 0.33.0. Headless Chromium 158.0.8127.0 ran at 1400 by 950 and a 390 by 844 mobile viewport. The regression suite independently repeats these interactions and runs axe. This is a virtual-reader and keyboard check. No user study or compliance certification was performed.

| Action | Observed result |
|---|---|
| Tab from landing, Enter on Limits and privacy | Pass. Focus moved to the dialog close button. The virtual reader identified the settings dialog and unchecked Strict Local-Only Mode. |
| Shift+Tab, Tab, Escape | Pass. Focus wrapped through Clear Local Data to Close and returned to the opener. |
| Open the synthetic three-file ZIP, Tab and Enter on Skip to graph controls | Pass. Table View received focus. A transient empty-list control was removed during development. |
| Enter the table, expand the relationships summary, tab to a relationship and activate a file with Space | Pass. The selection state and live region identified src/main.ts, three visible files and one relationship. |
| Read table and tab list | Pass. Virtual output included the caption, File Path header, pressed Inspect src/main.ts, Files as the first of four tabs and the selected tab. |
| From Files use Left, Home, Right, End | Pass. Health, Files, Code and Health received focus and selection in order. Visible focus outlines measured at least two CSS pixels. |
| Tab to the dashboard control, open Ctrl+K, then Escape | Pass. Focus entered command search and returned to the prior control. |
| Enter Source Preview and use Escape | Pass. Reader identified the read-only dialog and Close control. Focus returned to Source Preview. |
| Open the mobile explorer with Enter, Tab, Escape | Pass. Close received focus first, then the selected tab. Closing restored the drawer trigger. |
| Review desktop and mobile diagnostics | Pass. The preview scrolls inside the dialog. Text wraps, confirmation precedes download and the initial button is disabled. |
| Check contrast and reduced motion | Automated pass in sampled light and dark states. Reduced motion suppressed animated graph edges. Dark desktop and mobile diagnostics screenshots were inspected. No exhaustive contrast certification. |
| Native speech, braille, NVDA, JAWS, VoiceOver and TalkBack | NOT RUN. Repeat the dialog, table headings, selected states, status announcements and drawer sequence on target systems. Virtual output cannot validate platform speech or braille. |

The complete Chromium run reported 37 axe scans with empty violation lists. Six were Phase 8 screens. The scripted privacy, scanner and report checks also passed for public cancellation, local imports, excluded text, error categories, preview cancellation and the downloaded file. [Test setup](TEST_STRATEGY.md) covers the optional reader bundle.

## Phase 9 walkthrough

Reviewed captured production layouts at 1400 by 900, 1440 by 940 and 375 by 812. The guide, larger text, narrow workspace, design evidence and profile controls were inspected visually. Keyboard and application results below come from browser interactions and assertions. The wider regression run included the earlier virtual reader. Native screen readers and physical devices were not run.

| Action | Observed result |
|---|---|
| Open the guide, advance, reload, skip, restart, finish and reset | Pass. Progress persisted and reset returned to the first step. At mobile size the GitHub icon had an accessible name and the code sample was keyboard focusable. |
| Use Ctrl+K in GitHub input, then from the palette button. Search /settings and disable the shortcut. | Pass. Typing did not open the palette. The trigger worked while disabled. Reset restored the controls. |
| Change system theme, motion, size, density and layout. Reload. | Pass. The app followed dark and light changes, persisted the selected controls and restored defaults on reset. |
| Open the isolated demo, leave it without saving and import the three-file fixture. | Pass. The initial demo created zero IndexedDB workspace records. The next export contained three real fixture files and no demo identity. |
| Use /search, /export and Extensions. Download the aggregate JSON and highlight files. | Pass. The overlay label appeared on the canvas and in Table View. Clear removed it. |
| Rename a bookmark and press Escape. | Pass after correction. The name input received focus before the submit button disabled. Escape returned focus to Explore. |
| Step to the end and beginning of a long line, then go back to the first source page. | Pass after correction. Focus transferred to the source region at the boundaries. Escape closed the preview. |
| Start a 16K PNG and press Escape while rendering. | Pass after correction. Focus recovered to Back to exports, then Escape returned to Export PNG with no additional download. |
| Save, rename, run, export, delete and import a profile, then submit a malformed version. | Pass. A threshold flag appeared, the exported profile omitted project files, valid drafts survived rejected imports and Clear Local Data removed profile storage. |
| Save a view, attach Markdown, rename the view, reopen the project, search by body, export, change kind, unlink and delete. | Pass. The view link followed the rename. Script text remained inert. No entry body appeared in view or project JSON. |
| Open Design system, filter by alias, inspect props, switch to mobile and open the source line. | Pass. One definition had three sites in two files. The unresolved site stayed separate. Only static names appeared, with a warning for spread syntax. |

Across ten browser suites, all 45 sampled axe violation lists were empty, eight from Phase 9. The checks do not certify accessibility compliance.

## Phase 10 on 14 December 2026

Reviewed rendered Chromium screenshots at 1400 by 900, 375 by 812 and 1440 by 940 with reduced motion. Repeated the width checks after responsive reflow. The keyboard, virtual reader, conflict and network results below use scripted interactions on the production build. No physical device, native screen reader or independent human session was used.

| Repeatable review step | Observation |
|---|---|
| Load a new profile at desktop width, then switch to a phone viewport. | The local ZIP area, guide and demo remain distinct. On mobile the controls wrap and the page scrolls vertically. No body width overflow. |
| Open Limits and privacy, change interface size to Larger, close with Escape. | The close action stays visible. The guide buttons wrap onto two lines. Focus returns to the settings control. |
| Open the isolated demo, then Insights and Design system. Return to desktop width and select Profiles. | The graph fits at overview scale on mobile. Use zoom or Table View for detail. Numbered candidate totals and consumer rows remain readable. Desktop shows selected evidence and labeled profile fields. |
| Use Tab, Enter, Space and Escape to enable strict mode, then Ctrl+K to import the legacy graph, select a file, view source, save and export offline. | The public field disables. JSON and portable downloads agree. Reimport disables preview for absent source. Declining replacement retains the original source. Only the initial page GET was observed. |
| Open the table and drawer at tablet width, inspect a source-free name and close with Escape. | Source commands stay unavailable and focus returns to the drawer trigger. |
| Review virtual reader output for settings, table, tabs and source. Check reduced motion, contrast and focus in the earlier journeys as well. | Required reader assertions passed. All 48 axe scans across eleven suites reported no violations. Manual checks on real screen readers are still useful before accessibility claims. |
| Save from a second tab, try the older copy, then repeat after another tab deletes the project. | A readable conflict alert appears. Export stays enabled. The older tab cannot recreate the deleted record on that stale save. |
