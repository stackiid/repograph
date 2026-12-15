import type { Topology } from "./topology";
import type { NodePosition } from "./geometry";
// A first-discovery forest gives each child one parent for coordinates only.
export function tree({ ids, incoming, outgoing }: Topology) {
  const children = new Map<string, string[]>(),
    depth = new Map<string, number>(),
    roots: string[] = [];
  for (const start of [...ids.filter((id) => !incoming.get(id)!.length), ...ids]) {
    if (depth.has(start)) continue;
    roots.push(start);
    depth.set(start, 0);
    const queue = [start];
    for (let i = 0; i < queue.length; i++) {
      const id = queue[i],
        next: string[] = [];
      for (const to of outgoing.get(id)!)
        if (!depth.has(to)) {
          depth.set(to, depth.get(id)! + 1);
          next.push(to);
          queue.push(to);
        }
      children.set(id, next);
    }
  }
  const positions: Record<string, NodePosition> = Object.create(null);
  let leaf = 0;
  for (const root of roots) {
    const stack = [root];
    while (stack.length) {
      const id = stack[stack.length - 1],
        kids = children.get(id)!;
      if (kids.length && !positions[kids[0]]) {
        for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i]);
        continue;
      }
      stack.pop();
      const x = kids.length
        ? (positions[kids[0]].x + positions[kids[kids.length - 1]].x) / 2
        : leaf++ * 272;
      positions[id] = { x, y: depth.get(id)! * 176 };
    }
    leaf += 0.5;
  }
  return { positions, clusters: [] };
}
