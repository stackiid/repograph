import { countSourceLines, sourceLines } from "./lines";
import { isBinaryExtension } from "../archive/pathUtils";
import type { FileNode, ProjectGraph } from "../contracts/types";
export const MAX_SOURCE_UNITS = 4 * 1024 * 1024;
export const PAGE_LINES = 3000;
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
export { sourceLines } from "./lines";
// Only retain page offsets. Prefer blank lines or closed blocks near the limit,
// but never add a page just to get a nicer break.
export function indexDocument(source: string) {
  const count = countSourceLines(source);
  const pages = [{ first: 1, start: 0 }];
  if (count > PAGE_LINES) {
    const separator = /\r\n|[\n\r\u2028\u2029]/g;
    let start = 0,
      line = 0,
      next = pages[0];
    let preferred: typeof next | undefined;
    while (count - next.first + 1 > PAGE_LINES) {
      const end = separator.exec(source);
      if (!end) break;
      line++;
      const size = line - next.first + 1;
      if (
        size >= PAGE_LINES - 80 &&
        Math.ceil((count - line) / PAGE_LINES) < Math.ceil((count - next.first + 1) / PAGE_LINES) &&
        /^(?:\s*|[}\])][;,]?\s*)$/.test(source.slice(start, end.index))
      ) {
        preferred = { first: line + 1, start: separator.lastIndex };
      }
      start = separator.lastIndex;
      if (size === PAGE_LINES) {
        next = preferred ?? { first: line + 1, start };
        pages.push(next);
        preferred = undefined;
      }
    }
  }
  const pageIndex = (line: number) => {
    let lo = 0,
      hi = pages.length;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >>> 1;
      if (pages[mid].first <= line) lo = mid;
      else hi = mid;
    }
    return lo;
  };
  return {
    count,
    pages,
    pageIndex,
    page(line: number) {
      if (!Number.isInteger(line) || line < 1 || line > count) return [];
      const index = pageIndex(line);
      const { first, start } = pages[index],
        end = pages[index + 1];
      return Array.from(sourceLines(source.slice(start, end?.start)))
        .slice(0, (end?.first ?? count + 1) - first)
        .map((text, i) => ({ number: first + i, text }));
    },
  };
}
