import type { SavedWorkspaceRecord } from "../contracts/types";

export function projectSummary({ graph }: SavedWorkspaceRecord) {
  const counts = new Map<string, number>();
  for (const node of graph.nodes) counts.set(node.language, (counts.get(node.language) ?? 0) + 1);
  return {
    files: graph.nodes.length,
    links: graph.edges.length,
    analyzed: graph.analyzedAt,
    languages: [...counts].sort(([a, x], [b, y]) => y - x || a.localeCompare(b)),
    cycles: graph.cycles.length,
    unresolved: graph.unresolvedImports.filter((u) => u.reason !== "external-package").length,
    errors: graph.nodes.filter((n) => n.analysisStatus === "parse-error").length,
    candidates: graph.secretFindings.length,
  };
}
