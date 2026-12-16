import { testRelationships } from "../testing/relationships";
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
  const { bySource } = testRelationships(nodes, edges);
  return nodes.map((node) => {
    const into = incoming.get(node.id)!,
      fanIn = into.size,
      fanOut = outgoing.get(node.id)!.size;
    const related = (bySource.get(node.id) ?? []).map((r) => r.test);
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
