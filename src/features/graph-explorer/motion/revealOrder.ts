type Link = { source: string; target: string };
// Stable breadth-first traversal. Start at a selected file or entry and
// visit disconnected components in the original layout order.
export function revealOrder(ids: string[], edges: Link[], root?: string | null) {
  const next = new Map(ids.map((id) => [id, [] as string[]]));
  for (const { source, target } of edges) {
    if (!next.has(source) || !next.has(target)) continue;
    next.get(source)!.push(target);
    next.get(target)!.push(source);
  }
  const rank = new Map<string, number>();
  for (const seed of root ? [root, ...ids] : ids) {
    if (rank.has(seed) || !next.has(seed)) continue;
    const queue = [seed];
    rank.set(seed, rank.size);
    for (let i = 0; i < queue.length; i++) {
      for (const id of next.get(queue[i])!)
        if (!rank.has(id)) {
          queue.push(id);
          rank.set(id, rank.size);
        }
    }
  }
  return rank;
}
export function revealDelay(index: number, count: number) {
  return index * Math.min(365, 5500 / Math.max(1, count - 1));
}
