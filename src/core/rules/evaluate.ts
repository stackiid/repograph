import type { ProjectGraph, RelationshipEdge } from "../contracts/types";
import type { Layer, Owner, RuleSet } from "../contracts/rules";
import { validateRules } from "./schema";
import { checkLayer } from "./layers";
import { checkBoundary } from "./boundaries";
import { selectorsFor } from "./selectors";
import { entryPoints } from "../architecture/entries";
export interface Violation {
  kind: "Layer" | "Boundary";
  edge: RelationshipEdge;
  reason: string;
}
function lookup<T extends Layer | Owner>(groups: T[]) {
  const map = new Map<string, T>();
  for (const group of groups) for (const path of group.paths) map.set(path, group);
  return (paths: string[]) => {
    for (const path of paths) if (map.has(path)) return map.get(path);
  };
}
export function evaluateRules(graph: Pick<ProjectGraph, "nodes" | "edges">, rules: RuleSet) {
  validateRules(rules);
  const entries = entryPoints(graph.nodes, rules.entries);
  const layer = lookup(rules.layers),
    owner = lookup(rules.owners);
  const paths = new Set(
    [...rules.layers, ...rules.owners]
      .flatMap((g) => g.paths)
      .concat(
        rules.exclude,
        rules.exceptions.flatMap((e) => [e.from, e.to]),
      ),
  );
  const excluded = new Set(rules.exclude);
  const exceptions = new Map<string, bigint>(),
    targets = new Map<string, bigint>();
  rules.exceptions.forEach((e, i) => {
    const bit = 1n << BigInt(i);
    exceptions.set(e.from, (exceptions.get(e.from) ?? 0n) | bit);
    targets.set(e.to, (targets.get(e.to) ?? 0n) | bit);
  });
  const files = new Map(
    graph.nodes.map((n) => {
      const selectors = selectorsFor(n.id);
      for (const path of selectors) paths.delete(path);
      const flags = (map: Map<string, bigint>) =>
        selectors.reduce((result, key) => result | (map.get(key) ?? 0n), 0n);
      return [
        n.id,
        {
          layer: layer(selectors),
          owner: owner(selectors),
          excluded: selectors.some((s) => excluded.has(s)),
          from: flags(exceptions),
          to: flags(targets),
        },
      ] as const;
    }),
  );
  const violations: Violation[] = [];
  let excludedEdges = 0,
    exceptedEdges = 0,
    layerChecks = 0,
    boundaryChecks = 0;
  for (const edge of graph.edges) {
    const a = files.get(edge.source),
      b = files.get(edge.target);
    if (!a || !b || !edge.evidence.length)
      throw new Error("Cannot evaluate an edge without both endpoints and source evidence.");
    if (a.excluded || b.excluded) {
      excludedEdges++;
      continue;
    }
    if (a.from & b.to) {
      exceptedEdges++;
      continue;
    }
    if (a.layer && b.layer) {
      layerChecks++;
      const reason = checkLayer(a.layer, b.layer);
      if (reason) violations.push({ kind: "Layer", edge, reason });
    }
    if (a.owner && b.owner) {
      boundaryChecks++;
      const reason = checkBoundary(a.owner, b.owner);
      if (reason) violations.push({ kind: "Boundary", edge, reason });
    }
  }
  const warnings = [...paths].map((p) => "No file matches " + p);
  if (rules.layers.length && !layerChecks)
    warnings.push("No eligible edges have both layers mapped.");
  if (rules.owners.length && !boundaryChecks)
    warnings.push("No eligible edges have both owners mapped.");
  return {
    violations,
    excludedEdges,
    exceptedEdges,
    layerChecks,
    boundaryChecks,
    warnings,
    entries,
  };
}
