import type { Site } from "./corridors";
type State = { site: Site; cost: number; priority: number; prev?: State; vertical: boolean };
const distance = (a: Site, b: Site) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
// A small bend cost favors longer uninterrupted runs. Reuse the same
// sparse visibility graph for all links, regardless of focus or zoom.
export function search(from: Site, to: Site) {
  const queue: State[] = [{ site: from, cost: 0, priority: 0, vertical: false }];
  const costs = new Map<Site, number>([[from, 0]]);
  while (queue.length) {
    const cur = queue[0],
      tail = queue.pop()!;
    if (queue.length) {
      let i = 0;
      while (2 * i + 1 < queue.length) {
        let j = 2 * i + 1;
        if (j + 1 < queue.length && queue[j + 1].priority < queue[j].priority) j++;
        if (queue[j].priority >= tail.priority) break;
        queue[i] = queue[j];
        i = j;
      }
      queue[i] = tail;
    }
    if (cur.site === to) {
      const path = [];
      for (let n: State | undefined = cur; n; n = n.prev) path.push(n.site);
      return path.reverse();
    }
    if (cur.cost !== costs.get(cur.site)) continue;
    for (const next of cur.site.next) {
      const delta = distance(cur.site, next);
      const vertical = delta ? next.x === cur.site.x : cur.vertical;
      const cost = cur.cost + delta + (vertical !== cur.vertical ? 24 : 0);
      if (cost >= (costs.get(next) ?? Infinity)) continue;
      costs.set(next, cost);
      const priority = cost + distance(next, to) * 1.15;
      let i = queue.length;
      while (i > 0) {
        const parent = (i - 1) >> 1;
        if (queue[parent].priority <= priority) break;
        queue[i] = queue[parent];
        i = parent;
      }
      queue[i] = { site: next, cost, priority, prev: cur, vertical };
    }
  }
  return [];
}
