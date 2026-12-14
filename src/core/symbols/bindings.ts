import type { RawImportStatement } from "../contracts/types";
export interface Binding {
  targetFile: string;
  imported: string;
  typeOnly: boolean;
  reexport: boolean;
  specifier: string;
}
export type ModuleBindings = Map<string, Map<string, Binding[]>>;
export function rememberBindings(
  modules: ModuleBindings,
  source: string,
  targetFile: string,
  stmt: RawImportStatement,
  python: boolean,
) {
  const bindings = modules.get(source) ?? new Map<string, Binding[]>();
  for (const s of stmt.importedSymbols) {
    if (!s.local || (s.local === "_" && !python)) continue;
    const list = bindings.get(s.local) ?? [];
    list.push({
      targetFile,
      imported: s.imported,
      typeOnly: s.isTypeOnly,
      reexport: stmt.kind === "re-export" && !python,
      specifier: stmt.specifier,
    });
    bindings.set(s.local, list);
  }
  modules.set(source, bindings);
}
