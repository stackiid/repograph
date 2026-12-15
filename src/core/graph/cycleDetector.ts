import type { CycleGroup, RelationshipEdge } from "../contracts/types";
import { cycleWitness } from "./cycleWitness";

type Link = Pick<RelationshipEdge, "id" | "target" | "source">;
export const ordered = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

// Iterative Kosaraju keeps the JS call stack independent of graph depth.
export function detectCircularDependencies(nodeIds: string[], edges: Link[]) {
  const ids = [...new Set(nodeIds)].sort();
  const forward = new Map(ids.map((id) => [id, [] as Link[]]));
  const reverse = new Map(ids.map((id) => [id, [] as string[]]));
  for (const e of edges) {
    if (!forward.has(e.source) || !reverse.has(e.target)) continue;
    forward.get(e.source)?.push(e);
    reverse.get(e.target)?.push(e.source);
  }
  for (const row of forward.values())
    row.sort((a, b) => ordered(a.target, b.target) || ordered(a.id, b.id));
  const seen = new Set<string>(),
    finish: string[] = [];
  for (const start of ids) {
    if (seen.has(start)) continue;
    const stack = [{ id: start, next: 0 }];
    seen.add(start);
    while (stack.length) {
      const frame = stack[stack.length - 1],
        e = forward.get(frame.id)?.[frame.next++];
      if (!e) {
        finish.push(frame.id);
        stack.pop();
        continue;
      }
      if (!seen.has(e.target)) {
        seen.add(e.target);
        stack.push({ id: e.target, next: 0 });
      }
    }
  }
  seen.clear();
  const cycles: CycleGroup[] = [],
    cycleNodeIds = new Set<string>(),
    cycleEdgeIds = new Set<string>();
  for (const start of finish.reverse()) {
    if (seen.has(start)) continue;
    const stack = [start],
      members = new Set<string>();
    seen.add(start);
    while (stack.length) {
      const id = stack.pop()!;
      members.add(id);
      for (const next of reverse.get(id) ?? [])
        if (!seen.has(next)) {
          seen.add(next);
          stack.push(next);
        }
    }
    if (members.size === 1 && !forward.get(start)?.some((e) => e.target === start)) continue;
    const nodeIds = [...members].sort(),
      links: Link[] = [];
    for (const id of nodeIds) {
      cycleNodeIds.add(id);
      for (const e of forward.get(id) ?? [])
        if (members.has(e.target)) {
          links.push(e);
          cycleEdgeIds.add(e.id);
        }
    }
    cycles.push({
      id: "",
      nodeIds,
      edgeIds: links.map((e) => e.id),
      cyclePath: cycleWitness(nodeIds[0], links),
    });
  }
  cycles
    .sort((a, b) => ordered(a.nodeIds[0], b.nodeIds[0]))
    .forEach((c, i) => (c.id = "cycle-" + (i + 1)));
  return { cycles, cycleNodeIds, cycleEdgeIds };
}
