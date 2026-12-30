import { testRelationships } from "../testing/relationships";
import type { ProjectGraph, RelationshipEdge, SymbolReference } from "../contracts/types";
import { definitionCatalog } from "../symbols/catalog";
export function changeImpact(graph: ProjectGraph, root: string) {
  const files = new Map(graph.nodes.map((n) => [n.id, n]));
  if (!files.has(root)) throw new Error("Choose an existing project file.");
  const incoming = new Map<string, RelationshipEdge[]>();
  for (const e of graph.edges) {
    const list = incoming.get(e.target) ?? [];
    list.push(e);
    incoming.set(e.target, list);
  }
  const { distance, queue, path } = reversePaths(incoming, root);
  const symbols = definitionCatalog(graph.nodes).byId;
  const uses = new Map<string, SymbolReference[]>();
  for (const ref of graph.references ?? []) {
    if (!ref.targetId || !distance.has(ref.fileId) || ref.fileId === root) continue;
    const target = symbols.get(ref.targetId);
    if (!target || target.file.id === ref.fileId || !distance.has(target.file.id)) continue;
    if ((distance.get(target.file.id) ?? 0) >= (distance.get(ref.fileId) ?? 0)) continue;
    const list = uses.get(ref.fileId) ?? [];
    list.push(ref);
    uses.set(ref.fileId, list);
  }
  const relationships = testRelationships(graph.nodes, graph.edges);
  const tests = new Set<string>();
  for (const id of queue) {
    if (relationships.tests.has(id) && id !== root) tests.add(id);
    for (const { test } of relationships.bySource.get(id) ?? []) if (test !== root) tests.add(test);
  }
  return {
    direct: queue.slice(1).filter((id) => distance.get(id) === 1),
    transitive: queue.slice(1).filter((id) => distance.get(id)! > 1),
    distance,
    uses,
    symbols,
    path,
    tests: [...tests].sort(),
    unresolved: graph.unresolvedImports.filter(
      (u) => distance.has(u.sourceFileId) && u.reason !== "external-package",
    ),
  };
}

export function reversePaths(incoming: Map<string, RelationshipEdge[]>, root: string) {
  const distance = new Map([[root, 0]]),
    toward = new Map<string, RelationshipEdge>(),
    queue = [root];
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i];
    for (const edge of incoming.get(id) ?? []) {
      if (distance.has(edge.source)) continue;
      distance.set(edge.source, (distance.get(id) ?? 0) + 1);
      toward.set(edge.source, edge);
      queue.push(edge.source);
    }
  }
  function path(id: string) {
    const edges: RelationshipEdge[] = [];
    let link = toward.get(id);
    while (link) {
      edges.push(link);
      link = toward.get(link.target);
    }
    return edges;
  }
  return { distance, queue, path };
}
