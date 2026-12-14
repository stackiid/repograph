import { record } from "../contracts/guards";
import type { DiagnosticItem, ResolutionOutcome } from "../contracts/types";

interface LocalPackage {
  manifest: string;
  root: string;
  fields: Record<string, unknown>;
}
export type WorkspacePackages = Map<string, LocalPackage[]>;

export function indexPackages(
  contents: Record<string, string>,
  diagnostics: DiagnosticItem[],
): WorkspacePackages {
  const packages: WorkspacePackages = new Map();
  for (const [path, source] of Object.entries(contents)) {
    if (path.split("/").pop() !== "package.json") continue;
    try {
      const fields: unknown = JSON.parse(source);
      if (!record(fields)) throw new Error();
      if (typeof fields.name !== "string" || !fields.name) continue;
      const item = { manifest: path, root: path.slice(0, -"package.json".length), fields };
      const matches = packages.get(fields.name) ?? [];
      matches.push(item);
      packages.set(fields.name, matches);
    } catch {
      diagnostics.push({
        id: "invalid-manifest:" + path,
        stage: "resolver",
        severity: "warning",
        filePath: path,
        message: "Invalid package manifest. Its name and exports could not be indexed.",
        remediation: "Fix the JSON and reimport.",
      });
    }
  }
  return packages;
}

export function resolveWorkspacePackage(
  specifier: string,
  packages: WorkspacePackages,
  files: Set<string>,
  probe: (candidate: string, files: Set<string>) => string | null,
): ResolutionOutcome | undefined {
  const parts = specifier.split("/");
  const prefix = parts[0].startsWith("@") ? 2 : 1;
  const candidates = packages.get(parts.slice(0, prefix).join("/"));
  if (!candidates) return;
  const unresolved = (
    reason: "ambiguous-target" | "unsupported-export" | "missing-local-target",
    explanation: string,
  ): ResolutionOutcome => ({
    resolvedTargetId: null,
    confidence: reason === "unsupported-export" ? "unsupported" : "unresolved",
    resolutionMethod: "workspace-package",
    unresolvedReason: reason,
    explanation,
  });
  if (candidates.length > 1)
    return unresolved("ambiguous-target", "Multiple local manifests declare this package name.");
  const { root, fields, manifest } = candidates[0];
  const sub = parts.slice(prefix).join("/");
  let target: unknown;
  if (Object.prototype.hasOwnProperty.call(fields, "exports")) {
    const exports = fields.exports;
    const key = sub ? "./" + sub : ".";
    if (record(exports) && Object.keys(exports).some((k) => k.startsWith(".")))
      target = Object.prototype.hasOwnProperty.call(exports, key) ? exports[key] : undefined;
    else if (!sub) target = exports;
    if (record(target)) {
      const alternatives = [...new Set(Object.values(target))];
      if (alternatives.length === 1) target = alternatives[0];
    }
    if (typeof target !== "string" || !target.startsWith("./"))
      return unresolved(
        "unsupported-export",
        `No unique literal export for ${key} in ${manifest}. Conditional and patterned exports may require runtime settings.`,
      );
  } else target = sub || fields.module || fields.main || "index";
  if (typeof target !== "string" || /(^\/|\\|:|\*|(?:^|\/)\.\.(?:\/|$))/.test(target))
    return unresolved("unsupported-export", "Package target is outside supported local paths.");
  const hit = probe(root + target.replace(/^\.\//, ""), files);
  if (!hit)
    return unresolved(
      "missing-local-target",
      `The target declared by ${manifest} is absent from the imported files.`,
    );
  return {
    resolvedTargetId: hit,
    confidence: "inferred",
    resolutionMethod: "local-package-manifest",
    explanation: `${manifest} maps '${specifier}' to '${hit}'. Runtime package selection may differ.`,
  };
}
