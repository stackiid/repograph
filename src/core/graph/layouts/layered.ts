import type { Topology } from "./topology";
import type { NodePosition } from "./geometry";
// Resolve a rank when all predecessors have run. Break a blocked cycle at
// the first remaining ID, only for placement. Back edges stay in the graph.
export function layered({ ids, incoming, outgoing }: Topology) {
  const positions: Record<string, NodePosition> = Object.create(null);
  const pending = new Map(ids.map((id) => [id, incoming.get(id)!.length]));
  const queue = ids.filter((id) => !pending.get(id)),
    ranks = new Map<string, number>(),
    layers = new Map<number, string[]>(),
    shelf: string[] = [];
  let start = 0;
  for (let i = 0; i < ids.length; i++) {
    if (i === queue.length) {
      while (!pending.has(ids[start])) start++;
      queue.push(ids[start]);
    }
    const id = queue[i];
    pending.delete(id);
    const prev = incoming.get(id)!,
      next = outgoing.get(id)!;
    if (!prev.length && !next.length && ids.length > 3) {
      shelf.push(id);
      continue;
    }
    const r = prev.reduce((best, p) => Math.max(best, (ranks.get(p) ?? -1) + 1), 0);
    ranks.set(id, r);
    const layer = layers.get(r) ?? [];
    layer.push(id);
    layers.set(r, layer);
    for (const to of next)
      if (pending.has(to)) {
        const count = pending.get(to)! - 1;
        pending.set(to, count);
        if (!count) queue.push(to);
      }
  }
  const order = new Map<string, number>();
  let x = 40,
    bottom = 0;
  for (const [, row] of [...layers].sort(([a], [b]) => a - b)) {
    const weights = new Map(
      row.map((id) => {
        const prev = incoming.get(id)!;
        return [
          id,
          prev.reduce((sum, p) => sum + (order.get(p) ?? 0), 0) / Math.max(1, prev.length),
        ];
      }),
    );
    row.sort((a, b) => weights.get(a)! - weights.get(b)!);
    row.forEach((id, i) => {
      const n = Math.min(14, row.length - Math.floor(i / 14) * 14);
      const y = ((i % 14) - (n - 1) / 2) * 138;
      positions[id] = { x: x + Math.floor(i / 14) * 352, y };
      order.set(id, i);
      bottom = Math.max(bottom, y + 138);
    });
    x += Math.ceil(row.length / 14) * 352;
  }
  const width = Math.max(1, Math.ceil(Math.sqrt(shelf.length / 2)));
  shelf.forEach(
    (id, i) =>
      (positions[id] = { x: 40 + (i % width) * 310, y: bottom + Math.floor(i / width) * 138 }),
  );
  return { positions, clusters: [] };
}
