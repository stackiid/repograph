import type { FileNode, RelationshipEdge } from "../contracts/types";

const indexes = new WeakMap<FileNode[], { node: FileNode; text: string }[]>();
export function indexedFiles(nodes: FileNode[], query: string, limit = 25) {
  if (!query) return nodes.slice(0, limit);
  let rows = indexes.get(nodes);
  if (!rows) {
    rows = nodes.map((node) => ({
      node,
      text: [node.path, ...node.symbols.map((s) => s.name)].join("\n").toLowerCase(),
    }));
    indexes.set(nodes, rows);
  }
  const results: FileNode[] = [];
  for (const row of rows) {
    if (row.text.includes(query)) results.push(row.node);
    if (results.length >= limit) break;
  }
  return results;
}
type Arcs = Map<string, { next: string; edgeId: string; direction: "forward" | "reverse" }[]>;
const paths = new WeakMap<RelationshipEdge[], Map<string, Arcs>>();
export function adjacency(
  edges: RelationshipEdge[],
  direction: "directed" | "reverse" | "undirected",
) {
  let byDirection = paths.get(edges);
  if (!byDirection) {
    byDirection = new Map();
    paths.set(edges, byDirection);
  }
  const existing = byDirection.get(direction);
  if (existing) return existing;
  const arcs: Arcs = new Map();
  const add = (id: string, next: string, edgeId: string, direction: "forward" | "reverse") => {
    let row = arcs.get(id);
    if (!row) {
      row = [];
      arcs.set(id, row);
    }
    row.push({ next, edgeId, direction });
  };
  for (const e of edges) {
    if (direction !== "reverse") add(e.source, e.target, e.id, "forward");
    if (direction !== "directed") add(e.target, e.source, e.id, "reverse");
  }
  byDirection.set(direction, arcs);
  return arcs;
}
