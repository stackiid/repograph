import type { Card } from "./corridors";
import type { NodePosition as Point } from "../layouts/geometry";

// The aligned folder layout owns disjoint rows for each subtree. Reserve
// the first 20 px beside the card and a port above the file approaches.
// Each rail is emitted once, even when thousands of children connect to it.
export const railInset = 20;
export const branchPort = 10;
export type Branch = { parent: string; child: string };
export function branchRails(cards: Card[], branches: readonly Branch[]) {
  const boxes = new Map(cards.map((c) => [c.id, c]));
  const groups = new Map<string, Card[]>();
  for (const { parent, child } of branches) {
    const box = boxes.get(child);
    if (!box) continue;
    const group = groups.get(parent) ?? [];
    group.push(box);
    groups.set(parent, group);
  }
  const lines: Point[][] = [];
  function line(x: number, y: number, u: number, v: number) {
    if (x !== u || y !== v)
      lines.push([
        { x, y },
        { x: u, y: v },
      ]);
  }
  for (const [id, children] of groups) {
    const parent = boxes.get(id);
    if (!parent) continue;
    const columns = new Map<number, number[]>();
    let first = Infinity,
      last = -Infinity,
      top = Infinity;
    for (const c of children) {
      const x = c.x - railInset,
        y = c.y + branchPort;
      first = Math.min(first, x);
      last = Math.max(last, x);
      top = Math.min(top, c.y - 16);
      const ends = columns.get(x) ?? [];
      ends.push(y);
      columns.set(x, ends);
      line(x, y, c.x, y);
    }
    const y = parent.y + branchPort;
    line(parent.x + parent.width, y, first, y);
    line(first, top, last, top);
    for (const [x, ends] of columns) {
      if (x === first) ends.push(y);
      if (first !== last) ends.push(top);
      line(x, Math.min(...ends), x, Math.max(...ends));
    }
  }
  return lines;
}
