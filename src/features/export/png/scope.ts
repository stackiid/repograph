import type { ProjectGraph, FileNode, RelationshipEdge } from "@/core/contracts/types";

export type Selection = { ids: Set<string>; filtered: boolean };
export function neighborhood(
  graph: ProjectGraph,
  focus: string | null | undefined,
  filtered: FileNode[],
): Selection {
  if (!focus || !graph.nodes.some((n) => n.id === focus)) return fromFilter(filtered);
  const ids = new Set([focus]);
  for (const edge of graph.edges) {
    if (edge.source === focus) ids.add(edge.target);
    if (edge.target === focus) ids.add(edge.source);
  }
  return { ids, filtered: false };
}
export function fromFilter(files: FileNode[]): Selection {
  return { ids: new Set(files.map((f) => f.id)), filtered: true };
}
export function projectSlice(
  graph: ProjectGraph,
  choice: Selection | null,
  filteredEdges: RelationshipEdge[],
) {
  if (!choice) return { files: graph.nodes, edges: graph.edges };
  const { ids, filtered } = choice;
  return {
    files: graph.nodes.filter((f) => ids.has(f.id)),
    edges: (filtered ? filteredEdges : graph.edges).filter(
      (e) => ids.has(e.source) && ids.has(e.target),
    ),
  };
}
