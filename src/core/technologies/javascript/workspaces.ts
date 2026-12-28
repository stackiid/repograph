import type { DiagnosticItem, UnresolvedImportRecord } from "../../contracts/types";
import { getParentDirectory } from "../../archive/pathUtils";
import { npmEntries, jsMetadata, type PackageEntry } from "./manifests";
import { packageRoot } from "./identity";

const folder = (p: string) => p.slice(0, Math.max(0, p.lastIndexOf("/")));
export function javascriptIndex(
  text: Record<string, string>,
  imports: readonly UnresolvedImportRecord[],
  local: ReadonlySet<string>,
  diagnostics: DiagnosticItem[],
) {
  const scopes = new Map<string, Map<string, PackageEntry>>();
  const evidence = new Map<string, PackageEntry[]>();
  const external = new Map<string, Set<string>>();
  for (const imp of imports) {
    if (imp.reason !== "external-package") continue;
    const group = external.get(imp.sourceFileId) ?? new Set();
    group.add(imp.specifier);
    external.set(imp.sourceFileId, group);
  }
  for (const [path, source] of Object.entries(text)) {
    const name = path.slice(path.lastIndexOf("/") + 1);
    if (!jsMetadata.test(name)) continue;
    const bindings = new Map<string, PackageEntry>();
    if (name === "package.json") scopes.set(folder(path), bindings);
    try {
      const rows = npmEntries(name, source);
      for (const r of rows) if (r.rule !== "locked") bindings.set(r.key, r);
      evidence.set(
        path,
        rows.filter((r) => !r.local && !local.has(r.name)),
      );
    } catch {
      diagnostics.push({
        stage: "parser",
        severity: "warning",
        id: "npm:" + path,
        filePath: path,
        message: "Dependency metadata is invalid. Check the JSON syntax.",
      });
    }
  }
  function scopeFor(path: string) {
    let dir = getParentDirectory(path);
    while (dir !== ".") {
      if (scopes.has(dir)) return dir;
      dir = getParentDirectory(dir);
    }
    return "";
  }
  function lookup(scope: string, key: string) {
    for (let dir = scope; ; dir = folder(dir)) {
      const ref = scopes.get(dir)?.get(key);
      if (ref || !dir) return ref;
    }
  }
  function resolve(file: string, spec: string) {
    if (!external.get(file)?.has(spec)) return;
    const key = packageRoot(spec);
    if (!key) return;
    const ref = lookup(scopeFor(file), key);
    if (ref?.local || local.has(ref?.name ?? key)) return;
    return {
      module: (ref?.name ?? key) + spec.slice(key.length),
      alias: ref && ref.name !== key ? key : undefined,
    };
  }
  return { evidence, scopeFor, resolve, lookup };
}
