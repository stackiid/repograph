import type { FileNode, RelationshipEdge } from "../contracts/types";
type Link = Pick<RelationshipEdge, "source" | "target" | "id">;
export function connections(nodes: FileNode[], edges: Link[]) {
  const incoming = new Map<string, Set<string>>(),
    outgoing = new Map<string, Set<string>>();
  const paths = new Map<string, string>();
  const folders = new Map<string, { files: string[]; internal: string[]; crossing: string[] }>();
  for (const n of nodes) {
    incoming.set(n.id, new Set());
    outgoing.set(n.id, new Set());
    paths.set(n.id, n.directory);
    if (!folders.has(n.directory))
      folders.set(n.directory, { files: [], internal: [], crossing: [] });
    folders.get(n.directory)?.files.push(n.id);
  }
  for (const e of edges) {
    if (e.source === e.target || outgoing.get(e.source)?.has(e.target)) continue;
    const a = paths.get(e.source),
      b = paths.get(e.target);
    if (a === undefined || b === undefined) continue;
    outgoing.get(e.source)?.add(e.target);
    incoming.get(e.target)?.add(e.source);
    if (a === b) folders.get(a)?.internal.push(e.id);
    else {
      folders.get(a)?.crossing.push(e.id);
      folders.get(b)?.crossing.push(e.id);
    }
  }
  return { incoming, outgoing, folders };
}
export function cohesion(folder: { internal: string[]; crossing: string[] }) {
  const total = folder.internal.length + folder.crossing.length;
  return total ? folder.internal.length / total : null;
}
export function instability(incoming: number, outgoing: number) {
  return incoming + outgoing ? Number((outgoing / (incoming + outgoing)).toFixed(2)) : 0;
}
