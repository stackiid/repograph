import type { SymbolReference } from "../contracts/types";
export function callPath(
  calls: readonly SymbolReference[],
  start: string,
  end: string,
  includeInferred: boolean,
): SymbolReference[] | null {
  const outgoing = new Map<string, SymbolReference[]>();
  for (const call of calls) {
    if (
      call.kind !== "call" ||
      !call.ownerId ||
      !call.targetId ||
      !(call.confidence === "confirmed" || (includeInferred && call.confidence === "inferred"))
    )
      continue;
    const edges = outgoing.get(call.ownerId) ?? [];
    edges.push(call);
    outgoing.set(call.ownerId, edges);
  }
  const queue = [start],
    visited = new Set(queue);
  const previous = new Map<string, SymbolReference>();
  for (let i = 0; i < queue.length; i++)
    for (const next of outgoing.get(queue[i]) ?? []) {
      const target = next.targetId;
      if (!target) continue;
      if (target === end) {
        const path = [next];
        let id = queue[i];
        while (id !== start) {
          const parent = previous.get(id);
          if (!parent?.ownerId) return null;
          path.push(parent);
          id = parent.ownerId;
        }
        return path.reverse();
      }
      if (!visited.has(target)) {
        visited.add(target);
        queue.push(target);
        previous.set(target, next);
      }
    }
  return null;
}
