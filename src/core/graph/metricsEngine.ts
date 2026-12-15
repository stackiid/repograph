import type { FileNode, RelationshipEdge } from "../contracts/types";
import { entryPoints } from "../architecture/entries";
import { eligible } from "../architecture/candidates";
import { connections, instability } from "../architecture/coupling";
import { dependencyDepth } from "../architecture/depth";
import { degreeCentrality } from "../architecture/centrality";

export function enrichGraphMetrics(
  nodes: FileNode[],
  edges: RelationshipEdge[],
  cycleNodeIds: Set<string>,
  override: string[] | null = null,
): FileNode[] {
  const { incoming, outgoing } = connections(nodes, edges);
  const entries = entryPoints(nodes, override);
  const { distance } = dependencyDepth(entries, outgoing);
  const tests = new Set<string>(),
    byStem = new Map<string, string[]>();
  for (const n of nodes)
    if (n.category === "test") {
      tests.add(n.id);
      const stem = n.name
        .toLowerCase()
        .replace(/\.(test|spec)\.[^.]+$/, "")
        .replace(/^test_/, "")
        .replace(/_test\.py$/, "");
      const list = byStem.get(stem) ?? [];
      list.push(n.id);
      byStem.set(stem, list);
    }
  return nodes.map((node) => {
    const into = incoming.get(node.id)!,
      fanIn = into.size,
      fanOut = outgoing.get(node.id)!.size;
    const stem = node.name.replace(/\.[^.]+$/, "").toLowerCase();
    const related = new Set([...into].filter((id) => tests.has(id)));
    if (stem.length > 2)
      for (const id of byStem.get(stem) ?? []) if (id !== node.id) related.add(id);
    return {
      ...node,
      metrics: {
        fanIn,
        fanOut,
        instability: instability(fanIn, fanOut),
        depthFromEntry: distance.get(node.id) ?? null,
        centralityScore: degreeCentrality(fanIn, fanOut, nodes.length),
        isEntryCandidate: entries.has(node.id),
        isOrphanCandidate: eligible(node) && !distance.has(node.id) && fanIn === 0,
        inCycle: cycleNodeIds.has(node.id),
        relatedTestIds: [...related].sort(),
      },
    };
  });
}
