import type { CycleGroup, RelationshipEdge } from "../contracts/types";

/**
 * Deterministic Tarjan's Strongly Connected Components (SCC) algorithm (O(V + E))
 * plus representative cycle path reconstruction and participating edge lookup.
 */
export function detectCircularDependencies(
  nodeIds: string[],
  edges: RelationshipEdge[]
): {
  cycles: CycleGroup[];
  cycleNodeIds: Set<string>;
  cycleEdgeIds: Set<string>;
} {
  const adjacency = new Map<string, Array<{ target: string; edgeId: string }>>();
  for (const id of nodeIds) {
    adjacency.set(id, []);
  }
  for (const edge of edges) {
    if (!adjacency.has(edge.source) || !adjacency.has(edge.target)) continue;
    adjacency.get(edge.source)?.push({ target: edge.target, edgeId: edge.id });
  }

  let index = 0;
  const indices = new Map<string, number>();
  const lowlink = new Map<string, number>();
  const onStack = new Set<string>();
  const stack: string[] = [];
  const rawSccs: string[][] = [];

  function strongConnect(v: string): void {
    indices.set(v, index);
    lowlink.set(v, index);
    index += 1;
    stack.push(v);
    onStack.add(v);

    const neighbors = adjacency.get(v) ?? [];
    for (const { target: w } of neighbors) {
      if (!indices.has(w)) {
        strongConnect(w);
        lowlink.set(v, Math.min(lowlink.get(v) ?? 0, lowlink.get(w) ?? 0));
      } else if (onStack.has(w)) {
        lowlink.set(v, Math.min(lowlink.get(v) ?? 0, indices.get(w) ?? 0));
      }
    }

    if (lowlink.get(v) === indices.get(v)) {
      const scc: string[] = [];
      let w: string | undefined;
      do {
        w = stack.pop();
        if (w !== undefined) {
          onStack.delete(w);
          scc.push(w);
        }
      } while (w !== undefined && w !== v);
      rawSccs.push(scc);
    }
  }

  for (const id of [...nodeIds].sort()) {
    if (!indices.has(id)) {
      strongConnect(id);
    }
  }

  const cycles: CycleGroup[] = [];
  const cycleNodeIds = new Set<string>();
  const cycleEdgeIds = new Set<string>();

  for (const scc of rawSccs) {
    if (scc.length > 1) {
      const memberSet = new Set(scc);
      const sortedMembers = [...scc].sort();
      const sccEdges: string[] = [];

      for (const u of sortedMembers) {
        for (const { target, edgeId } of adjacency.get(u) ?? []) {
          if (memberSet.has(target)) {
            sccEdges.push(edgeId);
            cycleEdgeIds.add(edgeId);
          }
        }
        cycleNodeIds.add(u);
      }

      const representativePath = traceCycleWithinScc(sortedMembers[0], memberSet, adjacency);
      cycles.push({
        id: `cycle-${cycles.length + 1}`,
        nodeIds: sortedMembers,
        cyclePath: representativePath,
        edgeIds: sccEdges,
      });
    } else if (scc.length === 1) {
      const single = scc[0];
      const selfEdges = (adjacency.get(single) ?? []).filter((e) => e.target === single);
      if (selfEdges.length > 0) {
        cycleNodeIds.add(single);
        for (const se of selfEdges) {
          cycleEdgeIds.add(se.edgeId);
        }
        cycles.push({
          id: `cycle-${cycles.length + 1}`,
          nodeIds: [single],
          cyclePath: [single, single],
          edgeIds: selfEdges.map((e) => e.edgeId),
        });
      }
    }
  }

  return { cycles, cycleNodeIds, cycleEdgeIds };
}

function traceCycleWithinScc(
  startNode: string,
  memberSet: Set<string>,
  adjacency: Map<string, Array<{ target: string; edgeId: string }>>
): string[] {
  // BFS from each neighbor of startNode back to startNode within the SCC to find shortest closed loop
  const parent = new Map<string, string>();
  const queue: string[] = [];

  for (const { target } of adjacency.get(startNode) ?? []) {
    if (!memberSet.has(target)) continue;
    if (target === startNode) return [startNode, startNode];
    parent.set(target, startNode);
    queue.push(target);
  }

  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const { target } of adjacency.get(curr) ?? []) {
      if (!memberSet.has(target)) continue;
      if (target === startNode) {
        const path = [startNode];
        let cursor: string | undefined = curr;
        const rev: string[] = [];
        while (cursor && cursor !== startNode) {
          rev.push(cursor);
          cursor = parent.get(cursor);
        }
        rev.reverse();
        return [...path, ...rev, startNode];
      }
      if (!parent.has(target)) {
        parent.set(target, curr);
        queue.push(target);
      }
    }
  }

  return [...Array.from(memberSet), startNode];
}
