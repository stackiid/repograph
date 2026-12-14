import type { FileNode, SymbolDefinition } from "../contracts/types";
import type { ModuleBindings } from "./bindings";
export interface Definition {
  file: FileNode;
  symbol: SymbolDefinition;
}
export function definitionCatalog(files: FileNode[]) {
  const byId = new Map<string, Definition>();
  const locals = new Map<string, Definition[]>(),
    exported = new Map<string, Definition[]>();
  function insert(table: Map<string, Definition[]>, name: string, entry: Definition) {
    const key = entry.file.id + "\0" + name;
    const rows = table.get(key) ?? [];
    rows.push(entry);
    table.set(key, rows);
  }
  for (const file of files)
    for (const symbol of file.symbols) {
      const item = { file, symbol };
      byId.set(symbol.id, item);
      insert(locals, symbol.name, item);
      if (symbol.exported) {
        const names = new Set(symbol.aliases ?? [symbol.name]);
        if (symbol.isDefaultExport) names.add("default");
        for (const key of names) insert(exported, key, item);
      }
    }
  return {
    byId,
    local: (path: string, name: string) => locals.get(path + "\0" + name) ?? [],
    publicNames: (path: string, name: string) => exported.get(path + "\0" + name) ?? [],
  };
}
export type Catalog = ReturnType<typeof definitionCatalog>;
export function followExport(
  catalog: Catalog,
  modules: ModuleBindings,
  path: string,
  name: string,
  types = false,
) {
  const found = new Map<string, Definition>();
  const visited = new Set<string>();
  const stack = [{ path, name }];
  while (stack.length && visited.size < 64) {
    const next = stack.pop();
    if (!next) break;
    const key = next.path + "\0" + next.name;
    if (visited.has(key)) continue;
    visited.add(key);
    const matches = catalog.publicNames(next.path, next.name);
    for (const m of matches) found.set(m.symbol.id, m);
    if (matches.length) continue;
    const bindings = modules.get(next.path);
    const links =
      bindings?.get(next.name) ?? (next.name !== "default" ? bindings?.get("*") : undefined);
    if (links)
      for (const b of links)
        if ((b.reexport || next.path.endsWith("__init__.py")) && (types || !b.typeOnly)) {
          stack.push({ path: b.targetFile, name: b.imported === "*" ? next.name : b.imported });
        }
  }
  return stack.length ? [] : [...found.values()];
}
