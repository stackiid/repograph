import type { RawImportStatement, ResolutionOutcome } from "../contracts/types";

const moduleRoots = new WeakMap<Set<string>, string[]>();
function rootsFor(files: Set<string>) {
  const cached = moduleRoots.get(files);
  if (cached) return cached;
  const dirs = new Set(["", "src"]);
  for (const file of files) {
    const root = /^(.*)\/(?:pyproject\.toml|setup\.cfg)$/.exec(file)?.[1];
    if (root) {
      dirs.add(root);
      dirs.add(root + "/src");
    }
    const src = /^(.+\/src)\/.+\.py$/.exec(file)?.[1];
    if (src) dirs.add(src);
    if (dirs.size > 128) break;
  }
  const result = [...dirs];
  moduleRoots.set(files, result);
  return result;
}
export function pythonStatements(stmt: RawImportStatement) {
  return stmt.importedSymbols.length > 1
    ? stmt.importedSymbols.map((item) => ({ ...stmt, importedSymbols: [item] }))
    : [stmt];
}
export function resolvePythonImport(
  source: string,
  dir: string,
  spec: string,
  stmt: RawImportStatement,
  files: Set<string>,
): ResolutionOutcome {
  const relative = /^\.+/.exec(spec)?.[0].length ?? 0;
  const name = spec.slice(relative).split(".").join("/");
  const segments = dir === "." ? [] : dir.split("/");
  const failed = (
    reason: NonNullable<ResolutionOutcome["unresolvedReason"]>,
    explanation: string,
  ): ResolutionOutcome => ({
    resolvedTargetId: null,
    confidence: "unresolved",
    resolutionMethod: "python-package",
    unresolvedReason: reason,
    explanation,
  });
  if (relative > segments.length)
    return failed("missing-local-target", "Relative import leaves its available package.");
  const roots = relative
    ? [segments.slice(0, segments.length - relative + 1).join("/")]
    : rootsFor(files);
  const candidates = new Set<string>();
  const sym = stmt.importedSymbols[0]?.imported;
  for (const root of roots) {
    const path = [root, name].filter(Boolean).join("/");
    const exists = (base: string) =>
      [base + ".py", base + "/__init__.py"].filter((p) => files.has(p));
    const sub = sym && sym !== "*" ? exists(path + "/" + sym) : [];
    const module = exists(path);
    const matches = sub.length ? (files.has(path + ".py") ? [...sub, ...module] : sub) : module;
    for (const target of matches)
      if (name || sub.length || target !== source) candidates.add(target);
  }
  // A script run directly also searches its own directory. Prefer an
  // existing repository module over this inferred entry-point fallback.
  if (!relative && !candidates.size && dir !== ".") {
    const base = dir + "/" + name;
    for (const path of [base + ".py", base + "/__init__.py"])
      if (path !== source && files.has(path)) candidates.add(path);
  }
  if (candidates.size > 1)
    return failed(
      "ambiguous-target",
      "Multiple Python modules or package roots match " +
        spec +
        ". Search order is unknown: " +
        [...candidates].slice(0, 8).join(", "),
    );
  const target = [...candidates][0];
  if (target)
    return {
      resolvedTargetId: target,
      confidence: "inferred",
      resolutionMethod: relative ? "python-relative" : "python-module-path",
      explanation:
        "Matched " +
        spec +
        " against " +
        target +
        ". Runtime search paths and package exports may differ.",
    };
  if (relative) return failed("missing-local-target", "Missing local Python module " + spec + ".");
  return failed(
    "external-package",
    "No local module for " +
      spec +
      ". It may be a standard library, installed package or missing dependency.",
  );
}
