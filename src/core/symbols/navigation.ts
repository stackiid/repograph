import { definitionCatalog } from "./catalog";
import type { ProjectGraph, SymbolReference } from "../contracts/types";
export function navigationIndex(graph: ProjectGraph) {
  const definitions = definitionCatalog(graph.nodes).byId;
  const incoming = new Map<string, SymbolReference[]>(),
    lines = new Map<string, SymbolReference[]>(),
    unlinked: SymbolReference[] = [];
  function add(map: Map<string, SymbolReference[]>, key: string, r: SymbolReference) {
    const list = map.get(key) ?? [];
    list.push(r);
    map.set(key, list);
  }
  for (const ref of graph.references ?? []) {
    add(lines, ref.fileId + "\0" + ref.line, ref);
    if (ref.targetId && definitions.has(ref.targetId)) add(incoming, ref.targetId, ref);
    else unlinked.push(ref);
  }
  return {
    definitions,
    incoming,
    unlinked,
    at(fileId: string, line: number) {
      return lines.get(fileId + "\0" + line) ?? [];
    },
    definition(ref: SymbolReference) {
      return ref.targetId ? definitions.get(ref.targetId) : undefined;
    },
  };
}
