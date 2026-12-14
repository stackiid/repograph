import type { ConfidenceLevel, ProjectGraph } from "../contracts/types";
export const evidenceStates: Record<ConfidenceLevel, string> = {
  confirmed: "Static syntax and an explicit local target support this relationship.",
  inferred: "A naming, binding or package convention suggests this relationship.",
  unresolved: "The analyzer found a reference but could not establish a unique local target.",
  unsupported: "This construct requires evaluation or a resolution mode outside the adapter.",
};
export function evidenceSearch(graph: ProjectGraph, query: string): Set<string> | undefined {
  const prefix = "state:";
  if (!query.startsWith(prefix)) return;
  const state = query.slice(prefix.length).trim();
  const matches = new Set<string>();
  for (const edge of graph.edges) {
    if (edge.evidence.some((ev) => ev.confidence === state)) {
      matches.add(edge.source);
      matches.add(edge.target);
    }
  }
  for (const ref of graph.references ?? []) if (ref.confidence === state) matches.add(ref.fileId);
  for (const file of graph.nodes)
    if (file.frameworks?.some((f) => f.confidence === state)) matches.add(file.id);
  for (const item of graph.unresolvedImports)
    if (item.confidence === state) matches.add(item.sourceFileId);
  if (state === "unsupported")
    for (const node of graph.nodes)
      if (node.analysisStatus === "metadata-only") matches.add(node.id);
  return matches;
}
