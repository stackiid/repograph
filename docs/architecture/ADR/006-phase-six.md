# 006 - Local artifacts and shareable snapshots

Accepted 13 December 2026 for Features 043 through 049.

## Context

The existing exporter already delivered graph JSON, Markdown, CSV, SVG and Mermaid. The product must remain a single static page, keep analyst source local and preserve prior JSON consumers.

## Decision

Generate explicit SVG primitives with a bounded nested view. Share exact SVG text between preview and download. Let the browser paginate prepared report sheets and open the native print dialog. Deliver Mermaid as text. Place graph JSON and a strict manifest in a two-entry .repograph ZIP using the existing JSZip writer and bounded archive reader. Reuse the graph validator and preserve legacy migrations. Reuse browser Blob, Worker, Clipboard and print APIs. Maintain a generated structural JSON Schema alongside runtime checks.

## Consequences

No new production packages, storage fields or network service. Embedding the file worker increases the single-file build. Native PDF appearance depends on fonts, margins and print settings. Visible caps and shortening are preferable to unbounded diagram or print memory. Analysis metadata remains sensitive. A ZIP checksum detects corruption but cannot authenticate authors. Older applications can receive the separate 1.2.0 JSON file.
