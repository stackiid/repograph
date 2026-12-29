import { crateProduct } from "./rust";
import type { FileNode, DiagnosticItem } from "../../contracts/types";
import type { TechnologyFinding } from "../../contracts/technologies";
import { families, forLanguage, type Family } from "./readers";
import { readMetadata, type Declaration, type PackageRoot } from "./declarations";
import type { Signal } from "./source";

function parent(p: string) {
  return p.slice(0, Math.max(0, p.lastIndexOf("/")));
}
export function multiIndex(
  nodes: FileNode[],
  text: Record<string, string>,
  diagnostics: DiagnosticItem[],
) {
  const headers = new Set(nodes.filter((n) => /\.(?:hpp|h|hh)$/i.test(n.name)).map((n) => n.path));
  const scopes = new Map<Family, Map<string, PackageRoot>>();
  const facts = new Map<string, Declaration[]>();
  for (const f of families) scopes.set(f, new Map());
  for (const n of nodes) {
    const family = families.find((f) => f.metadata.test(n.name));
    if (!family) continue;
    const scope = parent(n.path),
      roots = scopes.get(family)!;
    const root: PackageRoot = roots.get(scope) ?? {
      declared: new Set(),
      aliases: new Map(),
      local: new Set(),
    };
    roots.set(scope, root);
    try {
      if (text[n.path]) facts.set(n.path, readMetadata(n.name, text[n.path], family.read, root));
    } catch {
      diagnostics.push({
        id: "package:" + n.path,
        filePath: n.path,
        stage: "parser",
        severity: "warning",
        message: "Could not read dependency metadata. Check the manifest syntax.",
      });
    }
  }
  function attach(n: FileNode, events: Signal[] | undefined, emit: (t: TechnologyFinding) => void) {
    for (const fact of facts.get(n.path) ?? []) emit({ ...fact, scope: parent(n.path) });
    const family = forLanguage.get(n.language);
    if (!family || !events?.length) return;
    const roots = scopes.get(family)!;
    let scope = parent(n.path);
    while (scope && !roots.has(scope)) scope = parent(scope);
    const root = roots.get(scope);
    for (const { requiresDeclaration, dependency, modulePath, api, ...fact } of events) {
      if (requiresDeclaration && !root?.declared.has(fact.id)) continue;
      if (
        modulePath &&
        (n.language === "c" || n.language === "cpp") &&
        (headers.has(modulePath) ||
          headers.has(n.directory + "/" + modulePath) ||
          headers.has((scope ? scope + "/" : "") + "include/" + modulePath))
      )
        continue;
      if (modulePath && root?.local.size) {
        let key = modulePath;
        while (key && !root.local.has(key)) key = parent(key);
        if (key) continue;
      }
      if (dependency) {
        if (root?.local.has(dependency)) continue;
        const name = root?.aliases.get(dependency) ?? dependency;
        fact.id = crateProduct(name, api);
        if (name !== dependency && dependency.length <= 100) fact.alias = dependency;
      }
      if (fact.id) emit({ ...fact, scope });
    }
  }
  return { facts, attach };
}
