import { record } from "../contracts/guards";
import type { DiagnosticItem, TsConfigAliases } from "../contracts/types";
/**
 * Strips single-line and multi-line comments outside double-quoted JSON strings,
 * plus trailing commas before `}` or `]`, enabling safe parsing of real-world tsconfig.json files.
 */
export function parseJsoncSafe(raw: string): Record<string, unknown> | null {
  try {
    let out = "";
    let inString = false;
    let escaped = false;
    let i = 0;

    while (i < raw.length) {
      const ch = raw[i];
      const next = raw[i + 1];

      if (inString) {
        out += ch;
        if (escaped) {
          escaped = false;
        } else if (ch === "\\") {
          escaped = true;
        } else if (ch === '"') {
          inString = false;
        }
        i += 1;
        continue;
      }

      if (ch === '"') {
        inString = true;
        out += ch;
        i += 1;
        continue;
      }

      if (ch === "/" && next === "/") {
        while (i < raw.length && raw[i] !== "\n") {
          i += 1;
        }
        continue;
      }

      if (ch === "/" && next === "*") {
        i += 2;
        while (i < raw.length && !(raw[i] === "*" && raw[i + 1] === "/")) {
          if (raw[i] === "\n") out += "\n";
          i += 1;
        }
        if (i >= raw.length) return null;
        i += 2;
        out += " ";
        continue;
      }

      if (ch === "}" || ch === "]") {
        let last = out.length - 1;
        while (last >= 0 && /\s/.test(out[last])) last--;
        if (out[last] === ",") out = out.slice(0, last);
      }
      out += ch;
      i += 1;
    }

    const parsed: unknown = JSON.parse(out);
    return record(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function extractTsConfigAliases(
  sourceContents: Record<string, string>,
  diagnostics?: DiagnosticItem[],
): TsConfigAliases | null {
  const candidates = ["jsconfig.json", "tsconfig.json", "tsconfig.app.json"];
  const mergedPaths: Record<string, string[]> = Object.create(null);
  let foundConfigPath: string | null = null;
  let baseUrl = ".";

  for (const cfgPath of candidates) {
    const content = sourceContents[cfgPath];
    if (!content) continue;
    const json = parseJsoncSafe(content);
    if (!json) {
      diagnostics?.push({
        id: "config:" + cfgPath,
        stage: "resolver",
        severity: "warning",
        filePath: cfgPath,
        message: "Invalid JSON configuration. Its aliases were skipped.",
        remediation: "Correct the file and reimport.",
      });
      continue;
    }
    const compilerOptions = json.compilerOptions;
    if (!record(compilerOptions)) continue;

    foundConfigPath = cfgPath;
    if (typeof compilerOptions.baseUrl === "string") {
      baseUrl = compilerOptions.baseUrl;
    }
    const rawPaths = compilerOptions.paths;
    if (record(rawPaths)) {
      for (const [pattern, targets] of Object.entries(rawPaths)) {
        if (pattern !== "__proto__" && Array.isArray(targets)) {
          mergedPaths[pattern] = targets.filter((t): t is string => typeof t === "string");
        }
      }
    }
  }

  if (!foundConfigPath && Object.keys(mergedPaths).length === 0) {
    return null;
  }

  return {
    configPath: foundConfigPath ?? "tsconfig.json",
    baseUrl,
    paths: mergedPaths,
  };
}
