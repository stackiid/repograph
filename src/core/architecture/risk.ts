import type { Dashboard } from "./dashboard";
import { ordered } from "../graph/cycleDetector";
export const signals = ["Cycle", "Unresolved", "Hub", "Complexity", "Rule"] as const;
type Signal = (typeof signals)[number];
export function riskMap(data: Dashboard) {
  const degree = (id: string) =>
    (data.links.incoming.get(id)?.size ?? 0) + (data.links.outgoing.get(id)?.size ?? 0);
  const threshold = Math.max(
    3,
    Math.ceil(0.75 * Math.max(0, ...data.ranked.map((n) => degree(n.id)))),
  );
  const unresolved = new Map<string, number>(),
    violations = new Map<string, number>();
  for (const u of data.local)
    unresolved.set(u.sourceFileId, 1 + (unresolved.get(u.sourceFileId) ?? 0));
  for (const { edge } of data.policy.violations)
    violations.set(edge.source, 1 + (violations.get(edge.source) ?? 0));
  const rows = data.ranked.map((node) => {
    const reasons = new Map<Signal, string>(),
      id = node.id,
      n = degree(id);
    if (node.metrics.inCycle)
      reasons.set("Cycle", "Belongs to a closed group of resolved dependencies.");
    if (unresolved.has(id))
      reasons.set(
        "Unresolved",
        unresolved.get(id) === 1
          ? "One non-package import has no local target."
          : unresolved.get(id) + " non-package import statements lack a local target.",
      );
    if (n >= threshold)
      reasons.set(
        "Hub",
        "Directed degree " + n + " meets the project threshold of " + threshold + ".",
      );
    const b = node.branches;
    if (b && (b.decisions >= 10 || b.nesting >= 4))
      reasons.set(
        "Complexity",
        b.decisions +
          " decisions and nesting depth " +
          b.nesting +
          ". Review starts at 10 decisions or 4 levels.",
      );
    if (violations.has(id))
      reasons.set(
        "Rule",
        violations.get(id) === 1
          ? "One outgoing dependency violates a rule."
          : violations.get(id) + " rule findings on outgoing dependencies.",
      );
    return { node, reasons };
  });
  rows.sort((a, b) => b.reasons.size - a.reasons.size || ordered(a.node.id, b.node.id));
  return { threshold, rows };
}
