import type { ProjectGraph } from "../contracts/types";
import type { RuleSet } from "../contracts/rules";
import { validateRules } from "./schema";
import { enrichGraphMetrics } from "../graph/metricsEngine";
import { detectCircularDependencies } from "../graph/cycleDetector";

export function applyRules(graph: ProjectGraph, rules: RuleSet): ProjectGraph {
  validateRules(rules);
  const members = new Set(graph.cycles.flatMap((c) => c.nodeIds));
  const nodes = enrichGraphMetrics(graph.nodes, graph.edges, members, rules.entries);
  const orphanCandidateCount = nodes.filter((n) => n.metrics.isOrphanCandidate).length;
  return {
    ...graph,
    rules: structuredClone(rules),
    nodes,
    summary: { ...graph.summary, orphanCandidateCount },
  };
}
export function rebuildTopology(graph: ProjectGraph) {
  const { cycles, cycleEdgeIds } = detectCircularDependencies(
    graph.nodes.map((n) => n.id),
    graph.edges,
  );
  const edges = graph.edges.map((e) => ({ ...e, inCycle: cycleEdgeIds.has(e.id) }));
  return applyRules(
    { ...graph, edges, cycles, summary: { ...graph.summary, cycleCount: cycles.length } },
    graph.rules,
  );
}
