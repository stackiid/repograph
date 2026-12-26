import type { ParsedFileResult } from "../parsers/adapterContract";
import type { ModuleBindings } from "../symbols/bindings";

// Intersect calls with declarations in linked files. Never bind a name merely
// because it occurs somewhere in the repository. Ambiguity stays unresolved.
export function callBinder(parsed: Map<string, ParsedFileResult>, bindings: ModuleBindings) {
  const index = new Map<string, Map<string, string[]>>();
  let ready = false;
  return (
    file: string,
    source: ParsedFileResult,
    targets: Map<string, string>,
    links: Map<string, { targetId: string; specifier: string }>,
  ) => {
    if (!targets.size || !source.usages.length) return;
    const own = new Set(source.symbols.map((s) => s.name));
    for (const name of new Set(source.usages.map((u) => u.localName))) {
      if (own.has(name)) continue;
      let candidates = index.get(name);
      if (!candidates) {
        if (!ready) {
          ready = true;
          for (const [path, unit] of parsed)
            for (const def of unit.symbols) {
              if (!def.exported || def.kind !== "function") continue;
              const names = index.get(def.name) ?? new Map<string, string[]>();
              const namesAtPath = names.get(path) ?? [];
              namesAtPath.push(def.id);
              names.set(path, namesAtPath);
              index.set(def.name, names);
            }
        }
        candidates = index.get(name);
      }
      if (!candidates) continue;
      let target: string | undefined;
      const pool = candidates.size < targets.size ? candidates.keys() : targets.keys();
      for (const path of pool) {
        if (!targets.has(path) || !candidates.has(path)) continue;
        if (target || candidates.get(path)!.length !== 1) {
          target = undefined;
          break;
        }
        target = path;
      }
      if (!target) continue;
      const specifier = targets.get(target)!;
      links.set(name, { targetId: target, specifier });
      const local = bindings.get(file) ?? new Map();
      local.set(name, [
        { targetFile: target, imported: name, typeOnly: false, reexport: false, specifier },
      ]);
      bindings.set(file, local);
    }
  };
}
