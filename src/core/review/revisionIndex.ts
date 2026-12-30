import type {
  ProjectGraph,
  RelationshipEdge,
  SymbolReference,
  SymbolDefinition,
} from "../contracts/types";
import { definitionCatalog } from "../symbols/catalog";
import { testRelationships } from "../testing/relationships";
import { evaluateRules } from "../rules/evaluate";
import { detectCircularDependencies } from "../graph/cycleDetector";
import { order, type Hop } from "./model";
export const keyOf = (s: SymbolDefinition) => [s.scope || "", s.name].join("\0");
export const pairKey = (edge: RelationshipEdge) => edge.source + "\0" + edge.target;
export function hop(edge: RelationshipEdge): Hop {
  const e = edge.evidence.find((v) => v.role === "value") ?? edge.evidence[0];
  return {
    file: edge.source,
    to: edge.target,
    line: e?.line ?? 1,
    column: e?.column,
    kind: (e?.kind ?? edge.primaryKind) + " / " + (e?.role ?? "unknown"),
    confidence: e?.confidence ?? edge.confidence,
  };
}
export function indexRevision(g: ProjectGraph, types: boolean, inferred: boolean) {
  const nodes = new Map(g.nodes.map((n) => [n.id, n]));
  const catalog = definitionCatalog(g.nodes);
  const edges = new Map(g.edges.map((e) => [pairKey(e), e]));
  const calls: SymbolReference[] = [];
  const refs = new Map<string, SymbolReference[]>(),
    incoming = new Map<string, RelationshipEdge[]>(),
    outgoing = new Map<string, RelationshipEdge[]>();
  function add<T>(map: Map<string, T[]>, id: string, value: T) {
    const list = map.get(id) ?? [];
    list.push(value);
    map.set(id, list);
  }
  for (const ref of g.references ?? []) {
    if (
      !ref.targetId ||
      (!types && ref.kind === "type") ||
      !(ref.confidence === "confirmed" || (inferred && ref.confidence === "inferred"))
    )
      continue;
    add(refs, ref.targetId, ref);
    if (ref.kind === "call") calls.push(ref);
  }
  const links: RelationshipEdge[] = [];
  for (const edge of [...g.edges].sort((a, b) => order(pairKey(a), pairKey(b)))) {
    const evidence = edge.evidence.filter(
      (e) => (types || e.role !== "type") && (inferred || e.confidence === "confirmed"),
    );
    if (!evidence.length) continue;
    const usable = { ...edge, evidence };
    add(incoming, edge.target, usable);
    add(outgoing, edge.source, usable);
    links.push(usable);
  }
  const rules = evaluateRules(g, g.rules);
  const route = new Map<string, RelationshipEdge | null>();
  const queue = [...rules.entries];
  for (const f of queue) route.set(f, null);
  // Reachability is architectural and independent from impact display filters.
  const full = new Map<string, RelationshipEdge[]>();
  for (const edge of edges.values()) add(full, edge.source, edge);
  for (let i = 0; i < queue.length; i++)
    for (const edge of full.get(queue[i]) ?? [])
      if (!route.has(edge.target)) {
        route.set(edge.target, edge);
        queue.push(edge.target);
      }
  const cycles = detectCircularDependencies([...nodes.keys()], g.edges).cycles;
  return {
    g,
    nodes,
    edges,
    refs,
    calls,
    incoming,
    outgoing,
    catalog,
    links,
    rules,
    route,
    cycles,
    tests: testRelationships(g.nodes, g.edges),
  };
}
export type Index = ReturnType<typeof indexRevision>;
