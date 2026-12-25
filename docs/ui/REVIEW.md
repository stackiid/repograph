# Reviewing a project

UI 7 adds the [opening sequence, pan controls and routed connectors](../release/UI_07_REPORT.md). The five seconds follow successful analysis. Network loading still has no artificial minimum.

## From Home to the graph

Home and public pages send the local theme, a small graph indicator and loading text ahead of embedded fonts and content. The static content remains available without JavaScript. Ordinary internal links immediately display a departure screen. Modified clicks, downloads, external tabs and same-page fragments retain native behavior. On a stalled navigation use Escape to uncover the current page. A new tab cannot display application UI before its first response bytes.

Import uses the same graphic in the development server and the packaged document. Its startup screen remains until React mounts. Connection failures show retry and return options. Progress uses the actual import stages. For very quick requests the indicator can be brief. No speed test, external asset request or minimum splash duration is required. Search, comparison, saved projects, storage, offline setup, ZIP refresh, preview preparation, report downloads and the local contact simulation show feedback where work is pending.

## On the canvas

The fixed arrow and traveling dot run from the file using a dependency to its target. The reverse direction on a cycle has its own path. An inferred link keeps its visual pattern. Focus or hover to limit motion to related edges. The renderer budgets up to 48 moving links on ordinary maps and 16 above 160 links. Other paths keep their lines and arrowheads. Selecting an edge gives it priority. On dense projects, use folders, filters or a file focus before replaying.

The wand next to Fit replays the current map. It starts with the selection, an entry candidate or the first visible file. It visits neighbors before disconnected groups. The timing adapts to the size of the map and dense maps use lighter fades. Playback fits the map when necessary and restores the camera. Only mounted graph elements animate. No data is added or removed. Escape, the stop button and interacting with the map end playback.

Unlock positions to drag. Immediate neighbors yield a little and settle back on smaller maps. Reset positions clears manual movement. Keyboard actions remain available for selecting, fitting and centering files. The **Reduce motion** switch starts off. Follow system honors a device request for reduced motion. Standard motion is a manual override. Reduced motion suppresses pulses and replay, keeps direct positioning and preserves all static evidence.

## Inspect and investigate

Choose **Insights** to begin at Overview. The focus file controls the change-impact count. Review signals, cycles and architecture metrics describe the whole project. Use Trace impact to open evidence paths. File buttons return to the graph. Source buttons require retained file text. The risk map ranks review signals. A cycle shows a closed dependency path. Neither demonstrates runtime behavior.

The review rail also opens comparison, symbol references, calls and flow, routes, components, design tokens, test candidates, profiles, decisions and extensions. The existing architecture dashboard handles metrics, cycles, risk, findings and rule editing. Narrow displays use a horizontally scrollable review rail.

## Manage local work

**Save** in the toolbar stores a project locally, including retained text. **Save view** records filters, layout, selection and optional notes on a saved project. Recovery is optional. Back up decisions and views separately from a graph snapshot. Deletion removes associated browser records. It leaves original archives and downloaded copies intact.

The save transaction still compares the expected saved timestamp under the same IndexedDB write lock. A stale or deleted project offers an export of the open graph and a confirmed reload. A rejected view or decision write offers a separate draft JSON file for manual recovery. It can contain paths and private notes. Check the downloaded file before refreshing. Review the latest saved copy before attempting another write.

## Export safely

- **Entire** starts at 8K and includes the full retained project, even with active filters. **Selected part** begins with the current file plus direct incoming and outgoing connections. With no individual file selected, it starts with the filtered graph. **Use filtered graph** honors both file and link filters. Checking paths manually includes all links with both endpoints checked. Clearing the list disables download until a file is checked.
- PNG has 4K, 8K, 12K and 16K long-edge choices. The preview shows the resulting dimensions. Use SVG for very deep zoom. The technical presentation includes the local logo, UTC creation time for the export session, project and demo identity, scope, file and connection counts, optional notes and legend. The footer and project cycle count cover the full project. Visuals contain no source bodies. Paths, identifiers and typed notes can still be sensitive.
- The SVG preview and saved SVG share bytes. Print uses the filtered diagram plus full-project report pages. Use A4 portrait with background graphics enabled. Mermaid and edge CSV follow filters. Markdown describes the complete project.
- JSON and .repograph always represent the entire graph. The source checkbox applies to one snapshot request, then resets. The snapshot controls do not add source to an image. Diagnostics have a separate review and sharing flow.

For a reproducible exercise, open Pulse Commerce and select src/App.tsx. The full PNG has 19 files and 22 links. The initial selected part has 6 files and 5 links. Uncheck App.tsx to see 5 files and 0 links. Choose File + neighbors to restore the set.
