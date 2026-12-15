export function dependencyDepth(roots: Set<string>, outgoing: Map<string, Set<string>>) {
  const queue = [...roots].sort(),
    distance = new Map(queue.map((id) => [id, 0])),
    parent = new Map<string, string>();
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i];
    for (const to of [...(outgoing.get(id) ?? [])].sort()) {
      if (distance.has(to)) continue;
      distance.set(to, distance.get(id)! + 1);
      parent.set(to, id);
      queue.push(to);
    }
  }
  return {
    distance,
    path: (id: string) => {
      if (!distance.has(id)) return [];
      const path = [id];
      while (parent.has(id)) {
        id = parent.get(id)!;
        path.push(id);
      }
      return path.reverse();
    },
  };
}
