import type { ProjectGraph } from "../contracts/types";
import { isBinaryExtension } from "../archive/pathUtils";
import { MiB } from "./limits";
export function validateRetainedSource(graph: ProjectGraph) {
  // Keep only columns the evidence actually references. A file with a million
  // newlines should not need a second million-element index.
  const columns = new Map<string, Map<number, number>>();
  function span(
    id: string,
    v: { line: number; column: number; endLine?: number; endColumn?: number },
  ) {
    if (
      !v.endLine ||
      !v.endColumn ||
      !Object.prototype.hasOwnProperty.call(graph.sourceContents, id)
    )
      return;
    const lines = columns.get(id) ?? new Map<number, number>();
    lines.set(v.line, Math.max(lines.get(v.line) ?? 0, v.column));
    lines.set(v.endLine, Math.max(lines.get(v.endLine) ?? 0, v.endColumn));
    columns.set(id, lines);
  }
  for (const edge of graph.edges) for (const v of edge.evidence) span(edge.source, v);
  for (const v of graph.unresolvedImports) span(v.sourceFileId, v);
  for (const n of graph.nodes) {
    if (!Object.prototype.hasOwnProperty.call(graph.sourceContents, n.id)) continue;
    const content = graph.sourceContents[n.id];
    if (
      content.length > 8 * MiB ||
      isBinaryExtension(n.extension) ||
      content.includes("\0") ||
      n.analysisStatus === "skipped-limit"
    )
      throw new Error("Invalid snapshot source. Expected retained text within the file limit.");
    let lines = 1;
    const breaks = /\r\n|[\n\r\u2028\u2029]/g;
    const required = columns.get(n.id);
    let start = 0;
    for (;;) {
      const m = breaks.exec(content);
      if ((required?.get(lines) ?? 0) > (m?.index ?? content.length) - start + 1)
        throw new Error("Invalid evidence column outside retained source.");
      if (!m) break;
      lines++;
      start = breaks.lastIndex;
    }
    if (lines !== n.lineCount) throw new Error("Invalid snapshot source line count.");
  }
}
