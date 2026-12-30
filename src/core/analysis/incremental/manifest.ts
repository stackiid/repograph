import type { ProjectGraph } from "../../contracts/types";
type Bodies = Record<string, string | null>;
export function revisionManifest(previous: Bodies, next: Bodies) {
  const removed = Object.keys(previous).filter(
      (k) => !Object.prototype.hasOwnProperty.call(next, k),
    ),
    added = Object.keys(next).filter((k) => !Object.prototype.hasOwnProperty.call(previous, k));
  const changed = Object.keys(next).filter(
    (k) => Object.prototype.hasOwnProperty.call(previous, k) && previous[k] !== next[k],
  );
  const moves: [string, string][] = [],
    ambiguous: string[] = [];
  function group(keys: string[], data: Bodies) {
    const index = new Map<string, string[]>();
    for (const key of keys) {
      const t = data[key];
      if (!t) continue;
      const ids = index.get(t) ?? [];
      ids.push(key);
      index.set(t, ids);
    }
    return index;
  }
  const gone = group(removed, previous),
    fresh = group(added, next);
  for (const [text, from] of gone) {
    const to = fresh.get(text);
    if (!to) continue;
    if (from.length === 1 && to.length === 1) moves.push([from[0], to[0]]);
    else ambiguous.push(...from);
  }
  return { removed, added, changed, moves, ambiguous };
}
export function bodies(g: ProjectGraph): Bodies {
  return Object.fromEntries(g.nodes.map((n) => [n.id, g.sourceContents[n.id] ?? null]));
}
