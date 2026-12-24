# Phase 6.1 | High-resolution PNG

## UI 6 scope update

Enter PNG preview to choose **Entire** or **Selected part**. The initial export covers all retained nodes and edges at 8K even if the workspace is filtered. Selected part starts from the selected file and its direct neighbors, falling back to the filtered graph when there is no individual selection. **Use filtered graph** applies both file and link filters. Editing the list uses all links with both endpoints checked. The preview and download share the UTC creation time of the export session. See [the current guide](../ui/REVIEW.md). The original implementation notes below describe the earlier release.


COMPLETE | 13 December 2026 | Addendum to [043](feature-043-svg-export.md) and [047](feature-047-presentation-styling.md)

## Make a dependency map

1. Open a project and filter to the files of interest. Choose a graph layout.
2. Open **Export**. Set the title, optional notes, theme, background, file labels, legend and spacing. The default title is the project name. A custom title keeps the project name in the subtitle.
3. Choose **Export PNG**. Review the branded preview. **Fit to graph** adjusts the graph area to the data. For layered flow, long graphs wrap into alternating bands and disconnected files are placed together. **Diagram ratio** preserves the ordinary layout and uses the Width and Height proportion for the graph area. The header and footer add height.
4. Choose a resolution and check the exact dimensions. Use **PNG zoom** to inspect at 25%, 50% or 100% of output dimensions and scroll to the area of interest. Fit returns to the whole page. The preview uses the same vector artwork. Font rasterization and scaling can vary by device.
5. Choose **Download PNG**. The creation timestamp updates to the request time. Progress tracks rendered rows and the final compression step. Cancel stops the job. Back or Escape returns to the export controls and cancels pending work. Check the browser download list for the file.

| Preset | Long edge | Approximate print length at 300 pixels per inch |
|---|---:|---:|
| 4K | 4,096 px | 13.7 in |
| 8K, default | 8,192 px | 27.3 in |
| 12K | 12,288 px | 41.0 in |
| 16K | 16,384 px | 54.6 in |

The shorter edge is rounded to a whole pixel. These presets specify the longer dimension of either landscape or portrait artwork. The 300 ppi density is a print hint. Actual print size depends on the reader's settings. PNG stores a fixed number of pixels. For unlimited scaling use SVG. To enlarge small text within the same PNG size, narrow the selection. The preview warns when the estimated label size falls below 12 output pixels.

## Reading and sharing

- The header includes the RepoGraph mark and name, export date and time in UTC, title, project, source type, layout, optional notes and scope. Demo projects carry a demo label. When filtered, the numerator is shown and the denominator is the full count. Files and links are taken before folding. Project cycle groups always cover the full graph.
- A file card can show the file name, directory, category, entry and cycle indicators, and full graph incoming and outgoing counts. Long names and paths can be shortened. Arrows point to dependencies. Dashed arrows indicate a dynamic import or re-export as the primary kind. The legend defaults to visible and includes a folder key for the directory layout. In dense diagrams, non-cycle links have lighter strokes.
- The footer shows the analysis time in UTC and project-wide counts for analyzed files, metadata-only records, evidence sites, unresolved local imports and the four most frequent language or file types, plus the number of remaining types. Times refer to analysis and image generation. The graph schema does not supply a repository creation time.
- PNG does not include code bodies, relationship snippets, diagnostic text, raw origins, credentials from settings or an embedded copy of the graph. Names, counts, paths and free-form notes can still be private. Inspect the preview before distributing an image. Use Table View or the architecture document for a text alternative.
- Solid backgrounds preserve theme contrast. Choose an appropriate backing when using transparency. The transparent option removes the paper and grid. Graph cards keep their fills so that edges do not obscure their text.

## Scope and limitations

The diagram limits are 1,200 visible files, 3,600 visible links and 6 MiB of vector artwork. The PNG must fit within 64 MiB compressed. High resolution cannot separate every crossing or guarantee legible text in every graph. Use fewer files, a different layout or SVG for dense cases. If a browser cannot decode the artwork, allocate a strip or compress the image, try a smaller selection, lower resolution or a modern browser. There is no automatic reduction in size. Some viewers reject very large images or need substantial memory. The download contains no external font. Installed fonts affect glyph coverage.

## Implementation and verification

See the [design decision](../architecture/ADR/006-1-png.md), [format contract](../contracts/FORMATS.md), [release report](../release/PHASE_06_1_REPORT.md), [performance measurements](../testing/PERFORMANCE_BENCHMARKS.md) and [file inventory](../release/CHANGES_06_1.md). Test entry points are `src/test/export/png.test.ts`, `src/test/export/pngEncoding.test.ts`, `tests/browser/phase061.py`, `tests/browser/png_consumer.py` and `tests/browser/png_benchmark.py`. No storage migration is needed to return to Phase 6.
