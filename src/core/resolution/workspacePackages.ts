import { targetFor } from "./conditions";
import { record } from "../contracts/guards";
import type { DiagnosticItem, ResolutionOutcome } from "../contracts/types";

interface LocalPackage {
  manifest: string;
  root: string;
  fields: Record<string, unknown>;
}
export type WorkspacePackages = Map<string, LocalPackage[]>;

const byRoot = new WeakMap<WorkspacePackages, Map<string, LocalPackage>>();
export function boundary(packages: WorkspacePackages | undefined, dir: string) {
  const index = packages && byRoot.get(packages);
  if (!index) return;
  let root = dir === "." ? "" : dir + "/";
  while (root && !index.has(root)) root = root.slice(0, root.lastIndexOf("/", root.length - 2) + 1);
  return index.get(root);
}
export function indexPackages(
  contents: Record<string, string>,
  diagnostics: DiagnosticItem[],
): WorkspacePackages {
  const packages: WorkspacePackages = new Map();
  const roots = new Map<string, LocalPackage>();
  byRoot.set(packages, roots);
  for (const [path, source] of Object.entries(contents)) {
    if (path.split("/").pop() !== "package.json") continue;
    try {
      const fields: unknown = JSON.parse(source);
      if (!record(fields)) throw new Error();

      const item = { manifest: path, root: path.slice(0, -"package.json".length), fields };
      roots.set(item.root, item);
      if (typeof fields.name !== "string" || !fields.name) continue;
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
  active = new Set(["default"]),
  scope?: LocalPackage,
): ResolutionOutcome | undefined {
  const parts = specifier.split("/");
  const prefix = parts[0].startsWith("@") ? 2 : 1;
  const internal = specifier.startsWith("#");
  const name = parts.slice(0, prefix).join("/");
  const candidates = internal
    ? scope
      ? [scope]
      : []
    : scope?.fields.name === name
      ? [scope]
      : packages.get(name);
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
  if (!candidates.length)
    return unresolved(
      "missing-local-target",
      "No package scope declares a local imports map for " + specifier + ".",
    );
  if (candidates.length > 1)
    return unresolved(
      "ambiguous-target",
      "Multiple local manifests declare this package name: " +
        candidates
          .slice(0, 8)
          .map((p) => p.manifest)
          .join(", "),
    );
  const { root, fields, manifest } = candidates[0];
  const sub = parts.slice(prefix).join("/");
  let target: unknown;
  let trace = "entry";
  if (internal || Object.prototype.hasOwnProperty.call(fields, "exports")) {
    const key = internal ? specifier : sub ? "./" + sub : ".";
    const result = targetFor(internal ? fields.imports : fields.exports, key, active, internal);
    if (!result)
      return unresolved(
        "unsupported-export",
        "No unique literal export for " +
          key +
          " in " +
          manifest +
          ". Check package boundaries, active conditions and unsupported plugin rules.",
      );
    target = result.target;
    trace = (internal ? "imports" : "exports") + " / " + result.trace;
  } else target = sub || fields.module || fields.main || "index";
  if (
    typeof target !== "string" ||
    target.includes("node_modules/") ||
    /(^\/|\\|:|\*|(?:^|\/)\.\.(?:\/|$))/.test(target)
  )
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
    explanation: `${manifest} (${trace}) maps '${specifier}' to '${hit}'. Runtime package selection may differ.`,
  };
}
