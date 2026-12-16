import type { FileNode, SymbolDefinition } from "../contracts/types";
import { sourceLines, sourceProblem } from "../source/document";

// Count unequal segments at declaration boundaries. Overlapping method/class
// spans share the same scan and never require copying nested source strings.
export function spanChanges(file: FileNode, before?: string, after?: string) {
  const changed = new Set<SymbolDefinition>();
  if (
    !file.symbols.length ||
    before === after ||
    before === undefined ||
    after === undefined ||
    sourceProblem(file, before) ||
    sourceProblem(file, after)
  )
    return changed;
  const endpoints = new Map<number, Map<number, number>>();
  function mark(line: number, col: number) {
    const cols = endpoints.get(line) ?? new Map<number, number>();
    cols.set(col, -1);
    endpoints.set(line, cols);
  }
  for (const s of file.symbols) {
    if (!s.column || !s.endLine || !s.endColumn) continue;
    mark(s.line, s.column);
    mark(s.endLine, s.endColumn);
  }
  const right = sourceLines(after);
  let line = 0,
    changes = 0;
  for (const a of sourceLines(before)) {
    const next = right.next();
    if (next.done) break;
    const b = next.value;
    const cols = endpoints.get(++line);
    if (!cols) {
      if (a !== b) changes++;
      continue;
    }
    let from = 0;
    for (const column of [...cols.keys()].sort((x, y) => x - y)) {
      const to = column - 1;
      if (to > a.length || to > b.length) break;
      if (a.slice(from, to) !== b.slice(from, to)) changes++;
      cols.set(column, changes);
      from = to;
    }
    if (a.slice(from) !== b.slice(from)) changes++;
  }
  for (const s of file.symbols) {
    if (!s.column || !s.endLine || !s.endColumn) continue;
    const start = endpoints.get(s.line)?.get(s.column) ?? -1;
    const end = endpoints.get(s.endLine)?.get(s.endColumn) ?? -1;
    if (start >= 0 && end > start) changed.add(s);
  }
  return changed;
}
