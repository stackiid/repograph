// Search inside one component. For a required first hop this also proves any chosen internal edge belongs to a cycle.
export function cycleWitness(
  start: string,
  links: readonly { source: string; target: string }[],
  first?: string,
) {
  const adjacency = new Map<string, string[]>();
  for (const { source, target } of links) {
    const row = adjacency.get(source) ?? [];
    row.push(target);
    adjacency.set(source, row);
  }
  const parents = new Map<string, string>(),
    queue = [start];
  for (let i = 0; i < queue.length; i++) {
    const current = queue[i];
    for (const next of adjacency.get(current) ?? []) {
      if (i === 0 && first !== undefined && next !== first) continue;
      if (next === start) {
        const path = [start];
        let id = current;
        while (id !== start) {
          path.push(id);
          id = parents.get(id)!;
        }
        path.push(start);
        return path.reverse();
      }
      if (!parents.has(next)) {
        parents.set(next, current);
        queue.push(next);
      }
    }
  }
  throw new Error("No closed path for this component. Reanalyze the source.");
}
