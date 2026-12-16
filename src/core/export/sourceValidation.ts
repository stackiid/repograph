import type { ProjectGraph } from "../contracts/types";
import { isBinaryExtension } from "../archive/pathUtils";
import { MiB } from "./limits";
export function validateRetainedSource(graph: ProjectGraph) {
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
    while (breaks.exec(content)) lines++;
    if (lines !== n.lineCount) throw new Error("Invalid snapshot source line count.");
  }
}
