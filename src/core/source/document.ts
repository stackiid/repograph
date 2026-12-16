import { isBinaryExtension } from "../archive/pathUtils";
import type { FileNode, ProjectGraph } from "../contracts/types";
export const MAX_SOURCE_UNITS = 4 * 1024 * 1024;
export const PAGE_LINES = 80;
export function readSource(graph: ProjectGraph, id: string): string | undefined {
  return Object.prototype.hasOwnProperty.call(graph.sourceContents, id)
    ? graph.sourceContents[id]
    : undefined;
}
export function sourceProblem(file: Pick<FileNode, "extension">, source: string | undefined) {
  if (isBinaryExtension(file.extension)) return "Binary file. Text preview is disabled.";
  if (typeof source !== "string")
    return "Source text is not available for this snapshot or skipped file. Reimport the original ZIP to read it.";
  if (source.length > MAX_SOURCE_UNITS)
    return "File exceeds the preview and search limit of 4 Mi characters.";
  if (source.includes("\0")) return "Binary data detected. Text preview is disabled.";
  return "";
}
export function* sourceLines(source: string) {
  const breaks = /\r\n|[\n\r\u2028\u2029]/g;
  let start = 0,
    m: RegExpExecArray | null;
  while ((m = breaks.exec(source)) !== null) {
    yield source.slice(start, m.index);
    start = breaks.lastIndex;
  }
  yield source.slice(start);
}
// Index page boundaries only. The memory cost is independent of individual line lengths.
export function indexDocument(source: string) {
  const starts = [0];
  let count = 1;
  for (let i = 0; i < source.length; i++) {
    const c = source.charCodeAt(i);
    if (c !== 10 && c !== 13 && c !== 8232 && c !== 8233) continue;
    if (c === 13 && source.charCodeAt(i + 1) === 10) i++;
    if (count++ % PAGE_LINES === 0) starts.push(i + 1);
  }
  return {
    count,
    page(line: number) {
      if (!Number.isInteger(line) || line < 1 || line > count) return [];
      const p = Math.floor((line - 1) / PAGE_LINES);
      return Array.from(sourceLines(source.slice(starts[p], starts[p + 1])))
        .slice(0, PAGE_LINES)
        .map((text, i) => ({ number: p * PAGE_LINES + i + 1, text }));
    },
  };
}
