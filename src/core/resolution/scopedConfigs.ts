import { getParentDirectory, normalizeRepoPath } from "../archive/pathUtils";
import type { DiagnosticItem, TsConfigAliases } from "../contracts/types";
import { extractTsConfigAliases } from "./tsconfig";

export function configLookup(contents: Record<string, string>, diagnostics: DiagnosticItem[]) {
  const groups = new Map<string, Record<string, string>>();
  for (const [path, text] of Object.entries(contents)) {
    const name = path.split("/").pop() ?? "";
    if (!["tsconfig.json", "tsconfig.app.json", "jsconfig.json"].includes(name)) continue;
    const dir = getParentDirectory(path);
    const group = groups.get(dir) ?? {};
    group[name] = text;
    groups.set(dir, group);
  }
  const configs = new Map<string, TsConfigAliases>();
  for (const [dir, group] of groups) {
    const localDiagnostics: DiagnosticItem[] = [];
    const config = extractTsConfigAliases(group, localDiagnostics);
    for (const item of localDiagnostics) {
      const path = dir === "." ? item.filePath : `${dir}/${item.filePath}`;
      diagnostics.push({ ...item, id: "config:" + path, filePath: path });
    }
    if (!config) continue;
    const prefix = dir === "." ? "" : dir + "/";
    const base = config.baseUrl === "." ? dir : prefix + config.baseUrl;
    if (base !== "." && !normalizeRepoPath(base).safe) {
      diagnostics.push({
        id: "config-base:" + prefix,
        severity: "warning",
        stage: "resolver",
        filePath: prefix + config.configPath,
        message: "Unsupported baseUrl. Use an in-repository directory.",
      });
      continue;
    }
    configs.set(dir, { ...config, configPath: prefix + config.configPath, baseUrl: base });
  }
  return (file: string) => {
    let dir = getParentDirectory(file);
    while (dir !== "." && !configs.has(dir)) dir = getParentDirectory(dir);
    return configs.get(dir) ?? null;
  };
}
