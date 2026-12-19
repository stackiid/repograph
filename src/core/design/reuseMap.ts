import type { ProjectGraph, SymbolReference, FrameworkFinding } from "../contracts/types";
import { definitionCatalog, type Definition } from "../symbols/catalog";
export interface Usage {
  ref: SymbolReference;
  owner?: string;
  tag: string;
  reason?: string;
}
export interface Group {
  definition: Definition;
  sites: Usage[];
  consumers: Set<string>;
  framework?: FrameworkFinding;
}
const stable = (a: string, b: string) => (a === b ? 0 : a < b ? -1 : 1);
export function reuseMap(graph: ProjectGraph) {
  const groups = new Map<string, Group>(),
    unknown: Usage[] = [],
    adapters: { id: string; item: FrameworkFinding }[] = [];
  const defs = definitionCatalog(graph.nodes).byId;
  const framework = new Map<string, FrameworkFinding>();
  for (const file of graph.nodes)
    for (const item of file.frameworks ?? [])
      if (item.role === "component") {
        adapters.push({ id: file.id, item });
        framework.set(JSON.stringify([file.id, item.label, item.line]), item);
      }
  function group(definition: Definition) {
    const { file, symbol: s } = definition;
    const existing = groups.get(s.id);
    if (existing) return existing;
    const result: Group = {
      definition,
      sites: [],
      consumers: new Set(),
      framework: framework.get(JSON.stringify([file.id, s.name, s.line])),
    };
    groups.set(s.id, result);
    return result;
  }
  for (const d of defs.values()) if (d.symbol.kind === "component") group(d);
  let uses = 0;
  for (const ref of graph.references ?? []) {
    if (ref.kind !== "jsx") continue;
    const d = ref.targetId ? defs.get(ref.targetId) : undefined;
    const site: Usage = {
      ref,
      owner: ref.ownerId ? defs.get(ref.ownerId)?.symbol.name : undefined,
      tag: (ref.qualifier ? ref.qualifier + "." : "") + ref.name,
    };
    if (
      !d ||
      !["function", "class", "component"].includes(d.symbol.kind) ||
      ref.confidence === "unsupported" ||
      ref.confidence === "unresolved"
    ) {
      if (d) site.reason = "A binding is visible, but its rendered component is unknown.";
      unknown.push(site);
      continue;
    }
    const g = group(d);
    g.sites.push(site);
    g.consumers.add(ref.fileId);
    uses++;
  }
  const rows = [...groups.values()].sort(
    (a, b) =>
      b.consumers.size - a.consumers.size ||
      b.sites.length - a.sites.length ||
      stable(a.definition.symbol.id, b.definition.symbol.id),
  );
  return { rows, unknown, adapters, uses };
}
export function matchesComponent(g: Group, term: string) {
  const q = term.trim().toLowerCase();
  const includes = (x?: string) => x?.toLowerCase().includes(q);
  return (
    !q ||
    includes(g.definition.symbol.name) ||
    includes(g.definition.file.path) ||
    g.sites.some((x) => includes(x.owner) || includes(x.tag) || includes(x.ref.fileId))
  );
}
