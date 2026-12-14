import type { ProjectGraph } from "@/core/contracts/types";
export function searchSource(graph: ProjectGraph, sourceQuery: string, caseSensitive: boolean) {
  const q = sourceQuery.trim();
  if (q.length < 2) return [];
  const needle = caseSensitive ? q : q.toLowerCase();
  const hits: Array<{ fileId: string; line: number; preview: string }> = [];

  for (const n of graph.nodes) {
    const raw = graph.sourceContents[n.id];
    if (!raw) continue;
    const lines = raw.split(/\r\n|[\n\r\u2028\u2029]/);
    for (let i = 0; i < lines.length; i++) {
      const hay = caseSensitive ? lines[i] : lines[i].toLowerCase();
      if (hay.includes(needle)) {
        hits.push({
          fileId: n.id,
          line: i + 1,
          preview: lines[i].trim().slice(0, 120),
        });
        if (hits.length >= 120) return hits;
      }
    }
  }
  return hits;
}
