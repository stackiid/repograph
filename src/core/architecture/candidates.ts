import type { FileNode, ProjectGraph } from "../contracts/types";
export const eligible = (n: FileNode) =>
  n.analysisStatus === "analyzed" &&
  n.category !== "test" &&
  n.category !== "config" &&
  !n.name.endsWith(".d.ts") &&
  !n.routesDetected.length &&
  !/(?:_test\.go|Test\.java|^test\.py)$/.test(n.name);
export function unusedCandidates(graph: ProjectGraph) {
  const referenced = new Set<string>();
  const available = !!graph.references && graph.optionsUsed.includeSymbolEdges;
  for (const ref of graph.references ?? []) if (ref.targetId) referenced.add(ref.targetId);
  return graph.nodes.flatMap((node) => {
    if (!eligible(node) || node.metrics.isEntryCandidate) return [];
    const candidates: { file: string; line: number; name: string; reason: string }[] = [];
    if (node.metrics.isOrphanCandidate)
      candidates.push({
        file: node.id,
        line: 1,
        name: node.name,
        reason: "Unreachable from the selected entries and no incoming file dependencies.",
      });
    if (available)
      for (const s of node.symbols) {
        if (!s.exported || s.scope || s.kind === "method" || referenced.has(s.id)) continue;
        candidates.push({
          file: node.id,
          line: s.line,
          name: s.name,
          reason: "Top-level export has no matched references in the indexed project.",
        });
      }
    return candidates;
  });
}
