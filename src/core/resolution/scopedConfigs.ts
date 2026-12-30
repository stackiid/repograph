import { getParentDirectory, normalizeRepoPath } from "../archive/pathUtils";
import { record } from "../contracts/guards";
import type { DiagnosticItem, TsConfigAliases } from "../contracts/types";
import { parseJsoncSafe } from "./tsconfig";

function local(dir: string, name: string) {
  if (!name || name.length > 4096 || /[:\\]|^\//.test(name)) return;
  const parts = dir === "." ? [] : dir.split("/");
  for (const segment of name.split("/")) {
    if (segment === "..") {
      if (!parts.length) return;
      parts.pop();
    } else if (segment && segment !== ".") parts.push(segment);
  }
  const target = parts.join("/");
  if (!target) return ".";
  if (normalizeRepoPath(target).safe) return target;
}
export function configLookup(contents: Record<string, string>, diagnostics: DiagnosticItem[]) {
  const configs = new Map<string, TsConfigAliases>();
  const cache = new Map<string, TsConfigAliases>();
  const warned = new Set<string>();
  function warn(path: string, message: string) {
    if (warned.has(path)) return;
    warned.add(path);
    diagnostics.push({
      id: "config:" + path,
      stage: "resolver",
      severity: "warning",
      filePath: path,
      message,
    });
  }
  function read(path: string, chain: string[]): TsConfigAliases | undefined {
    if (chain.includes(path) || chain.length >= 12) {
      warn(
        path,
        "Configuration extends loop or depth limit. Only available local settings were applied.",
      );
      return;
    }
    if (cache.has(path)) return cache.get(path);
    const raw = contents[path];
    const doc = typeof raw === "string" && raw.length <= 524288 ? parseJsoncSafe(raw) : null;
    if (!doc) {
      warn(path, "Invalid JSON configuration or size limit. Its aliases were skipped.");
      return;
    }
    const dir = getParentDirectory(path);
    let inherited: TsConfigAliases | undefined;
    if (doc.extends !== undefined) {
      const name =
        typeof doc.extends === "string" && doc.extends.startsWith(".")
          ? local(dir, doc.extends)
          : undefined;
      const base =
        name &&
        [name, name + ".json", name + "/tsconfig.json"].find((p) =>
          Object.prototype.hasOwnProperty.call(contents, p),
        );
      if (base) inherited = read(base, [...chain, path]);
      else
        warn(
          path,
          "Missing or unsupported extends target. Only literal local configurations are read.",
        );
    }
    const opts = record(doc.compilerOptions) ? doc.compilerOptions : {};
    const explicit = typeof opts.baseUrl === "string" ? local(dir, opts.baseUrl) : undefined;
    if (opts.baseUrl !== undefined && !explicit)
      warn(path, "Unsupported baseUrl. Use an in-repository directory.");
    const baseUrl = explicit ?? inherited?.baseUrl ?? dir;
    const declaredBase = !!explicit || !!inherited?.declaredBase;
    const paths: Record<string, string[]> = Object.create(null);
    if (record(opts.paths)) {
      const entries = Object.entries(opts.paths);
      if (entries.length > 512) warn(path, "Only the first 512 alias rules are available.");
      for (const [pattern, targets] of entries.slice(0, 512)) {
        if (
          !pattern ||
          pattern === "__proto__" ||
          pattern.length > 512 ||
          pattern.split("*").length > 2 ||
          !Array.isArray(targets)
        )
          continue;
        paths[pattern] = targets
          .filter(
            (v): v is string => typeof v === "string" && v.length <= 1024 && !/[:\\]|^\//.test(v),
          )
          .slice(0, 24);
      }
    }
    const settings: TsConfigAliases = {
      configPath: path,
      baseUrl,
      declaredBase,
      paths: opts.paths === undefined && inherited ? inherited.paths : paths,
      pathBase:
        opts.paths === undefined && inherited && !explicit
          ? inherited.pathBase
          : declaredBase
            ? baseUrl
            : dir,
      moduleResolution:
        typeof opts.moduleResolution === "string"
          ? opts.moduleResolution.toLowerCase()
          : inherited?.moduleResolution,
      module: typeof opts.module === "string" ? opts.module.toLowerCase() : inherited?.module,
    };
    cache.set(path, settings);
    return settings;
  }
  const priority = ["jsconfig.json", "tsconfig.json", "tsconfig.app.json"];
  for (const path of Object.keys(contents).sort()) {
    const rank = priority.indexOf(path.split("/").pop()!);
    if (rank < 0) continue;
    const dir = getParentDirectory(path),
      config = read(path, []);
    if (config && rank >= priority.indexOf(configs.get(dir)?.configPath.split("/").pop() ?? ""))
      configs.set(dir, config);
  }
  return (file: string) => {
    let dir = getParentDirectory(file);
    while (dir !== "." && !configs.has(dir)) dir = getParentDirectory(dir);
    return configs.get(dir) ?? null;
  };
}
