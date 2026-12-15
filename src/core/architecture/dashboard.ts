import type { ProjectGraph } from "../contracts/types";
import { connections } from "./coupling";
import { unusedCandidates } from "./candidates";
import { dependencyDepth } from "./depth";
import { evaluateRules } from "../rules/evaluate";
import { ordered } from "../graph/cycleDetector";
export function dashboard(graph: ProjectGraph) {
  const { nodes, edges } = graph;
  const policy = evaluateRules(graph, graph.rules);
  const links = connections(nodes, edges);
  const depth = dependencyDepth(policy.entries, links.outgoing);
  const languages = new Map<string, number>();
  let measured = 0,
    decisions = 0,
    maxNesting = 0;
  for (const node of nodes) {
    languages.set(node.language, (languages.get(node.language) ?? 0) + 1);
    if (node.branches) {
      measured++;
      decisions += node.branches.decisions;
      maxNesting = Math.max(maxNesting, node.branches.nesting);
    }
  }
  const local = graph.unresolvedImports.filter((u) => u.reason !== "external-package");
  const sorted = nodes
    .slice()
    .sort((a, b) => b.metrics.centralityScore - a.metrics.centralityScore || ordered(a.id, b.id));
  return {
    graph,
    policy,
    links,
    depth,
    languages: [...languages].sort((a, b) => b[1] - a[1] || ordered(a[0], b[0])),
    measured,
    decisions,
    maxNesting,
    local,
    ranked: sorted,
    candidates: unusedCandidates(graph),
    files: new Map(nodes.map((n) => [n.id, n])),
    edges: new Map(edges.map((e) => [e.id, e])),
  };
}
export type Dashboard = ReturnType<typeof dashboard>;
