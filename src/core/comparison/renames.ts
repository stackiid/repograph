import type { ProjectGraph } from "../contracts/types";
import { readSource } from "../source/document";
function contents(g: ProjectGraph) {
  const grouped = new Map<string, string[]>();
  for (const n of g.nodes) {
    const s = readSource(g, n.id);
    if (!s?.trim()) continue;
    const paths = grouped.get(s) ?? [];
    paths.push(n.id);
    grouped.set(s, paths);
  }
  return grouped;
}
export function findMoves(
  a: ProjectGraph,
  b: ProjectGraph,
  removed: Set<string>,
  added: Set<string>,
) {
  const old = contents(a),
    next = contents(b);
  const possible: string[] = [],
    ambiguous: string[] = [];
  for (const [text, origins] of old) {
    const targets = next.get(text);
    if (!targets) continue;
    const from = origins.filter((s) => removed.has(s)),
      to = targets.filter((s) => added.has(s));
    if (!from.length || !to.length) continue;
    if (origins.length === 1 && targets.length === 1) possible.push(from[0] + " to " + to[0]);
    else
      ambiguous.push(
        from.join(", ") +
          " to " +
          to.join(", ") +
          " (content shared by " +
          origins.length +
          " old and " +
          targets.length +
          " new files)",
      );
  }
  return { possible: possible.sort(), ambiguous: ambiguous.sort() };
}
