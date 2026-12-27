import type { FileNode, RawImportStatement, ResolutionOutcome } from "../contracts/types";
import type { ParsedFileResult } from "../parsers/adapterContract";
import { unitIndex } from "./units";
import { rulesFor, languageProfile } from "./catalog";
// Only a unique owner can resolve. The empty string is never a legal file ID.
// Preserve ambiguity even through later fallback checks without a Set per name.
type Index = Map<string, string>;
function add(index: Index, key: string, path: string) {
  const previous = index.get(key);
  index.set(key, previous === undefined || previous === path ? path : "");
}
function normalize(folder: string, relative: string) {
  const out = folder === "." || !folder ? [] : folder.split("/");
  for (const part of relative.replace(/\\/g, "/").split("/")) {
    if (part === "..") {
      if (!out.length) return null;
      out.pop();
    } else if (part && part !== ".") out.push(part);
  }
  return out.join("/");
}
function key(n: FileNode, name: string) {
  return n.language + "\0" + (rulesFor(n.language)?.insensitive ? name.toLowerCase() : name);
}
function result(
  method: string,
  explanation: string,
  reason: ResolutionOutcome["unresolvedReason"],
): ResolutionOutcome {
  return {
    resolutionMethod: method,
    explanation,
    unresolvedReason: reason,
    resolvedTargetId: null,
    confidence: reason === "dynamic-expression" ? "unsupported" : "unresolved",
  };
}
// All indices are scoped to one analysis. No filesystem lookups or evaluation.
export function createResolver(nodes: FileNode[], parsed: Map<string, ParsedFileResult>) {
  const byPath = new Map(nodes.map((n) => [n.path, n]));
  const units = unitIndex();
  const symbols: Index = new Map(),
    modules: Index = new Map(),
    namespaces: Index = new Map();
  for (const n of nodes) {
    if (!rulesFor(n.language)) continue;
    const ns = parsed.get(n.id)?.packageName;
    units.add(n, ns);
    if (ns) add(namespaces, key(n, ns), n.id);
    const stem = n.name.slice(0, n.name.length - n.extension.length);
    add(modules, key(n, stem), n.id);
    for (const s of n.symbols) {
      add(symbols, key(n, s.name), n.id);
      if (ns) add(symbols, key(n, ns + "." + s.name), n.id);
    }
  }
  return function resolve(n: FileNode, s: RawImportStatement): ResolutionOutcome | null {
    const mode = s.referenceMode!;
    const method = n.language + "-" + mode;
    const spec = s.specifier;
    const miss = (reason: ResolutionOutcome["unresolvedReason"], why: string) =>
      result(method, why, reason);
    const ambiguous = () =>
      miss("ambiguous-target", "Multiple local candidates for " + spec + ". No target was chosen.");
    const external = () =>
      miss("external-package", "Package or system dependency outside this project.");
    if (mode === "external") return external();
    if (mode === "dynamic")
      return miss(
        "dynamic-expression",
        "A computed reference cannot be resolved without executing the program.",
      );
    const found = (path: string, exact = false): ResolutionOutcome | null => {
      if (path === n.id) return null;
      return {
        resolvedTargetId: path,
        confidence: exact ? "confirmed" : "inferred",
        resolutionMethod: method,
        explanation: exact
          ? "Literal relative path to " + path + "."
          : "Unique local candidate for " + spec + ". Runtime and build settings may differ.",
      };
    };
    if (mode === "unit" || mode === "optional-unit") {
      const candidate = units.resolve(n, spec);
      if (candidate === null) return ambiguous();
      if (candidate) return found(candidate);
      return mode === "optional-unit" ? null : external();
    }
    if (["symbol", "namespace", "implicit", "module"].includes(mode)) {
      const namespace = parsed.get(n.id)?.packageName;
      const qualified =
        namespace && mode === "implicit" ? symbols.get(key(n, namespace + "." + spec)) : undefined;
      const hits =
        mode === "namespace"
          ? (namespaces.get(key(n, spec)) ?? symbols.get(key(n, spec)))
          : (qualified ??
            symbols.get(key(n, spec)) ??
            (mode === "module" || n.language === "vba" ? modules.get(key(n, spec)) : undefined));
      if (hits === "") return ambiguous();
      if (hits) return found(hits);
      if (mode === "implicit") return null;
      if (mode !== "symbol") return external();
    } else {
      let project = "";
      if (mode === "root") {
        const dirs = n.directory === "." ? [] : n.directory.split("/");
        while (dirs.length) {
          const markers =
            n.language === "starlark"
              ? ["MODULE.bazel", "WORKSPACE.bazel", "WORKSPACE"]
              : ["project.godot"];
          if (markers.some((name) => byPath.has(dirs.join("/") + "/" + name))) {
            project = dirs.join("/");
            break;
          }
          dirs.pop();
        }
      }
      const roots = mode === "root" ? [project] : [n.directory];
      const cHeader = ["cpp", "c", "objectivec"].includes(n.language);
      if (cHeader || (["ruby", "perl"].includes(n.language) && mode === "library")) {
        const dirs = n.directory === "." ? [] : n.directory.split("/");
        while (true) {
          roots.push([...dirs, cHeader ? "include" : "lib"].join("/"));
          if (!dirs.length) break;
          dirs.pop();
        }
        if (cHeader) roots.push("");
      }
      const value = spec.replace(/\\/g, "/");
      if (value.startsWith("/") || /^[a-z]:\//i.test(value))
        return miss("missing-local-target", "Absolute paths are not mapped to the repository.");
      const variants = [value];
      if (n.language === "coffeescript" && !s.scriptLanguage && !/\.[^./]+$/.test(value))
        variants.push(value + "/index.coffee");
      if (n.language === "nix") variants.push(value + "/default.nix");
      if (n.language === "rust") variants.push(value + "/mod.rs");
      if (n.language === "lua") variants.push(value + "/init.lua");
      if (!s.scriptLanguage && !/\.[^./]+$/.test(value)) {
        for (const ext of languageProfile(n.language)!.extensions) variants.push(value + ext);
      }
      for (const root of roots) {
        const hits = new Set<string>();
        for (const v of variants) {
          const target = normalize(root, v);
          if (!target || !byPath.has(target)) continue;
          const file = byPath.get(target)!;
          if (
            file.language !== (s.scriptLanguage ?? n.language) &&
            !(
              cHeader &&
              ["c", "cpp", "objectivec"].includes(file.language) &&
              /\.h(?:h|pp|xx)?$/i.test(file.name)
            )
          )
            continue;
          if (v === value) return found(target, !s.scriptLanguage && root === n.directory);
          hits.add(target);
        }
        if (hits.size > 1) return ambiguous();
        if (hits.size === 1) return found(hits.values().next().value!);
      }
      if (mode === "library") return external();
    }
    return miss("missing-local-target", "No matching local file or declaration for " + spec + ".");
  };
}
