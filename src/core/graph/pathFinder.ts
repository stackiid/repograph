import { adjacency } from "./indexedFiles";
import type { RelationshipEdge, RelationshipKind } from "../contracts/types";

export type PathDirectionMode = "directed" | "reverse" | "undirected";

export interface PathStep {
  from: string;
  to: string;
  edgeId: string;
  direction: "forward" | "reverse";
}

export interface ShortestPathResult {
  found: boolean;
  nodeIds: string[];
  edgeIds: string[];
  steps: PathStep[];
}

export function findShortestDependencyPath(
  startId: string,
  endId: string,
  edges: RelationshipEdge[],
  mode: PathDirectionMode = "directed",
  kinds?: readonly RelationshipKind[],
): ShortestPathResult {
  if (!startId || !endId) {
    return { found: false, nodeIds: [], edgeIds: [], steps: [] };
  }
  if (startId === endId) {
    return { found: true, nodeIds: [startId], edgeIds: [], steps: [] };
  }

  const adj = adjacency(
    kinds ? edges.filter((e) => e.kinds.some((k) => kinds.includes(k))) : edges,
    mode,
  );
  const visited = new Set<string>([startId]);
  const prev = new Map<
    string,
    { prevNode: string; edgeId: string; direction: "forward" | "reverse" }
  >();
  const queue: string[] = [startId];

  for (let i = 0; i < queue.length; i++) {
    const curr = queue[i];
    for (const item of adj.get(curr) ?? []) {
      if (visited.has(item.next)) continue;
      visited.add(item.next);
      prev.set(item.next, {
        prevNode: curr,
        edgeId: item.edgeId,
        direction: item.direction,
      });

      if (item.next === endId) {
        const nodeIds: string[] = [endId];
        const edgeIds: string[] = [];
        const steps: PathStep[] = [];
        let cursor = endId;

        while (cursor !== startId) {
          const info = prev.get(cursor)!;
          nodeIds.push(info.prevNode);
          edgeIds.push(info.edgeId);
          steps.push({
            from: info.prevNode,
            to: cursor,
            edgeId: info.edgeId,
            direction: info.direction,
          });
          cursor = info.prevNode;
        }

        nodeIds.reverse();
        edgeIds.reverse();
        steps.reverse();
        return { found: true, nodeIds, edgeIds, steps };
      }

      queue.push(item.next);
    }
  }

  return { found: false, nodeIds: [], edgeIds: [], steps: [] };
}

/**
 * Returns nodes and edges within `maxDepth` hops of `centerNodeId`.
 * `direction = "incoming"` computes reverse transitive dependents (change blast radius).
 */
export function computeNeighborhood(
  centerNodeId: string,
  edges: RelationshipEdge[],
  maxDepth: number,
  direction: "both" | "outgoing" | "incoming" = "both",
): { nodeIds: Set<string>; edgeIds: Set<string>; depthByNode: Map<string, number> } {
  const depthByNode = new Map<string, number>([[centerNodeId, 0]]);
  const adj = adjacency(
    edges,
    direction === "incoming" ? "reverse" : direction === "outgoing" ? "directed" : "undirected",
  );
  const queue = [centerNodeId];
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i],
      depth = depthByNode.get(id)!;
    if (depth >= maxDepth) continue;
    for (const { next } of adj.get(id) ?? []) {
      if (depthByNode.has(next)) continue;
      depthByNode.set(next, depth + 1);
      queue.push(next);
    }
  }
  const nodeIds = new Set(depthByNode.keys());
  const edgeIds = new Set<string>();
  for (const edge of edges) {
    if (nodeIds.has(edge.source) && nodeIds.has(edge.target)) {
      edgeIds.add(edge.id);
    }
  }

  return { nodeIds, edgeIds, depthByNode };
}
