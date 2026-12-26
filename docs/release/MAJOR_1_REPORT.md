# RepoGraph Major-1

Private review build for 20 December 2026. This update starts from the verified UI Phase 7 source. It keeps the same project format, analysis options, local database, five-second introduction and offline import route. No dependency or license changes. Analytics remain off and Contact is simulated.

## Try a large project

1. Run `npm ci --ignore-scripts --legacy-peer-deps --no-audit`, then `npm run dev` with Node 24. Open Home, choose **Reveal my code map** and select a ZIP. For the separate compiled preview, extract the full folder and open index.html.
2. After analysis and the introduction, a new large project opens fitted. The status bar shows the file and link totals. Click a small file block to zoom in. Use the wheel, pinch, zoom buttons or pan controls. **Fit** restores the overview. Use Files, Jump or Table for precise keyboard navigation.
3. Read outgoing paths from the right side of a file. A dot on the vertical stem marks an outgoing branch. The arrow points at the left edge of the dependency. Lines that cross without a dot are independent. Selecting a file highlights its direct links. Use the inspector for evidence, including when many inputs converge.
4. Open the gear below Health. On a phone, open Files and use the gear beside Health. The full dialog includes network restrictions, excluded folders, archive and file limits, indexing, scanning, motion, theme, interface size, density, default layout and shortcuts. Import limits take effect on the next analysis.
5. For very dense diagrams use the selected part or filter the graph before exporting. SVG and PNG now accept up to 2,500 files and 9,000 links within 6 MiB of vector artwork. The 64 MiB snapshot and PNG download limits remain. A PNG excludes source. A full-project JSON download can preserve the relationships independently of the current view.

## Implementation

- The ZIP reader prefetches at most six eligible small deflate members with a 128 KiB per-member ceiling. It preserves order, checksums, exclusions, cancellation and file limits.
- Layouts reserve routing space. Layered flow wraps extreme aspect ratios into ordered columns for large projects. For 700 or more original files the default automatic folder fold is bypassed. Manual grouping, saved filters and search are available. The earlier automatic folder summary still applies to medium maps where useful.
- A map with at least 200 visible nodes or 500 visible links uses the scalable renderer. An inline worker receives anonymous endpoints and rectangles. Stale work is discarded and worker failure falls back to the same local planner.
- A bounded overview image and camera replace document elements for every edge. The file cards remain interactive through coordinate picking. At 37% zoom the detail view mounts just the visible area and a small margin. It caches paths, skips off-screen segments, and limits animated signals. This reduces rendering work without removing relationships from analysis, navigation or downloads.
- The planner assigns horizontal and vertical tracks across the complete view. Only non-overlapping intervals reuse a lane. The center line stays clear of incoming branches from other rows. SVG and PNG use the same planner with their own card heights. After manual placement, large maps settle on a vacant grid cell. Small maps allow free dragging and use obstacle routing for arbitrary positions.
- Table shows 100 files per page for lists above 500. The inspector and individual relationship controls remain available. The detail view restores the selected file's page on entry.

## Verification and limits

Run `npm run verify` for local checks. The [full browser setup](../testing/FINAL_ACCEPTANCE.md) also runs `tests/browser/phasemajor1.py`. Its synthetic ZIP has 1,500 TypeScript files and 5,040 links. It checks the painted overview, bounded document size, zoom by selection, pan, Fit, pagination, filtering, settings, phone access and accessibility. The routing tests in `src/test/exploration/pipelines.test.ts` exercise all five layouts, including shared stem ownership, distinct branch paths, self-loops and adjacent-row conflicts. Run `npm run benchmark` separately on an idle machine.

The default analysis cap is 2,500 files, adjustable up to 10,000. ZIP byte, entry, expansion and individual file limits still apply. The maximum setting is a safety boundary. Performance varies with file sizes, syntax, dependency density, browser and device. At overview scale some distinct lanes occupy less than one screen pixel. Zoom in for arrows, dots and names. Very dense junctions can still require selection or inspection. Keep the UI Phase 7 source and matching compiled site for rollback. No production launch is authorized.
