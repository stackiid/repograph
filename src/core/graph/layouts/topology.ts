import type { FileNode, RelationshipEdge } from "../../contracts/types";
export function topology(nodes: FileNode[], edges: RelationshipEdge[]) {
  const ids = nodes.map((n) => n.id).sort();
  const outgoing = new Map(ids.map((id) => [id, [] as string[]])),
    incoming = new Map(ids.map((id) => [id, [] as string[]]));
  for (const { source, target } of edges)
    if (source !== target && outgoing.has(source) && incoming.has(target)) {
      outgoing.get(source)!.push(target);
      incoming.get(target)!.push(source);
    }
  for (const list of outgoing.values()) list.sort();
  for (const list of incoming.values()) list.sort();
  return { ids, incoming, outgoing };
}
export type Topology = ReturnType<typeof topology>;
