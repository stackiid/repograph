import type { ProjectGraph } from "../contracts/types";
import { maskText } from "../security/secretScanner";
import { readSource, sourceProblem, sourceLines } from "../source/document";
import { isBinaryExtension } from "../archive/pathUtils";
import { compilePattern } from "./pattern";
export type SearchMode = "source" | "identifier" | "filename" | "regex";
export interface SearchHit {
  fileId: string;
  line?: number;
  preview: string;
}
export interface ScanResult {
  hits: SearchHit[];
  skipped: number;
  longLines: number;
  scanned: number;
  limit: string;
}
export const limits = {
  hits: 200,
  units: 32 * 1024 * 1024,
  line: 16384,
  work: 32 * 1024 * 1024,
  rows: 500000,
};
interface Options {
  mode: SearchMode;
  query: string;
  matchCase: boolean;
  signal?: AbortSignal;
  progress?: (count: number) => void;
}
export async function projectSearch(
  graph: ProjectGraph,
  { mode, query, matchCase, signal, progress }: Options,
) {
  const result: ScanResult = { hits: [], skipped: 0, longLines: 0, scanned: 0, limit: "" };
  if (!query || query.length > 256) throw new Error("Enter 1 to 256 characters.");
  const key = matchCase ? query : query.toLowerCase();
  const matches =
    mode === "regex"
      ? compilePattern(query, matchCase)
      : (text: string) => (matchCase ? text : text.toLowerCase()).includes(key);
  let units = 0,
    rows = 0,
    work = 0,
    since = 0,
    deadline = performance.now() + 8;
  function check() {
    if (signal?.aborted) throw new DOMException("Search cancelled", "AbortError");
  }
  async function pause() {
    progress?.(result.scanned);
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    check();
    since = 0;
    deadline = performance.now() + 8;
  }
  function visit(text: string, fileId: string, line?: number) {
    if (++rows > limits.rows) {
      result.limit = "500,000 records";
      return;
    }
    if (text.length > limits.line) {
      result.longLines++;
      return;
    }
    work += text.length * (mode === "regex" ? query.length : 1);
    if (mode === "regex" && work > limits.work) {
      result.limit = "regular expression work budget";
      return;
    }
    if (matches(text)) {
      let start = 0;
      if (mode !== "regex")
        start = Math.max(0, (matchCase ? text : text.toLowerCase()).indexOf(key) - 40);
      result.hits.push({
        fileId,
        line,
        preview: (start ? "..." : "") + text.slice(start, start + 180).trim(),
      });
      if (result.hits.length >= limits.hits) result.limit = "200 results";
    }
  }
  check();
  const allowed = new Set<string>();
  for (const file of graph.nodes) {
    if (performance.now() >= deadline || since >= 131072) await pause();
    if (isBinaryExtension(file.extension)) {
      result.skipped++;
      continue;
    }
    const source = readSource(graph, file.id);
    if (source !== undefined && sourceProblem(file, source)) {
      result.skipped++;
      continue;
    }
    if (mode === "filename") visit(file.path, file.id);
    else if (mode === "identifier") {
      allowed.add(file.id);
      for (const sym of file.symbols) {
        visit(sym.name, file.id, sym.line);
        if (result.limit) return result;
        if (rows % 256 === 0 && performance.now() >= deadline) await pause();
      }
    } else {
      if (source === undefined) {
        result.skipped++;
        continue;
      }
      if (units + source.length > limits.units) {
        result.limit = "32 Mi characters";
        break;
      }
      units += source.length;
      let line = 0;
      for (const text of sourceLines(maskText(source))) {
        visit(text, file.id, ++line);
        since += text.length + 1;
        if (result.limit) return result;
        if (since >= 131072 || performance.now() >= deadline) await pause();
      }
    }
    if (result.limit) break;
    result.scanned++;
  }
  if (mode === "identifier" && !result.limit) {
    for (const r of graph.references ?? []) {
      if (!allowed.has(r.fileId)) continue;
      visit(r.name, r.fileId, r.line);
      if (result.limit) break;
      if (rows % 256 === 0 && performance.now() >= deadline) await pause();
    }
  }
  check();
  return result;
}
