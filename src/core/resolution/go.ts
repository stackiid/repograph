import type { ParsedFileResult } from "../parsers/adapterContract";
import type { RawImportStatement, ResolutionOutcome } from "../contracts/types";
import type { ExtractedRawFile } from "../archive/zipReader";
import { getParentDirectory } from "../archive/pathUtils";
export function goResolver(parsed: Map<string, ParsedFileResult>, files: ExtractedRawFile[]) {
  const modules = new Map<string, string[]>();
  const byDir = new Map<string, string[]>();
  const boundaries = new Set(
    files.filter((f) => /(^|\/)go\.mod$/.test(f.path)).map((f) => getParentDirectory(f.path)),
  );
  for (const f of files) {
    if (/(^|\/)go\.mod$/.test(f.path) && f.content) {
      const name = /^\s*module\s+"?([^\s"]+)/m.exec(f.content)?.[1];
      if (name) modules.set(name, [...(modules.get(name) ?? []), f.path.slice(0, -6)]);
    }
    if (f.path.endsWith(".go") && !f.path.endsWith("_test.go") && parsed.get(f.path)?.packageName) {
      const dir = getParentDirectory(f.path),
        items = byDir.get(dir) ?? [];
      items.push(f.path);
      byDir.set(dir, items);
    }
  }
  return (stmt: RawImportStatement): ResolutionOutcome => {
    const path = stmt.specifier;
    const method = "go-module-path";
    const fail = (
      reason: NonNullable<ResolutionOutcome["unresolvedReason"]>,
      explanation: string,
    ): ResolutionOutcome => ({
      confidence: reason === "unsupported-export" ? "unsupported" : "unresolved",
      resolutionMethod: method,
      resolvedTargetId: null,
      unresolvedReason: reason,
      explanation,
    });
    const sym = stmt.importedSymbols[0];
    if (
      sym?.local === "." ||
      path.includes("\\") ||
      path.split("/").some((p) => ["..", ".", ""].includes(p))
    )
      return fail("unsupported-export", "Unsupported Go dot import or package path.");
    let module = path;
    while (module && !modules.has(module)) module = module.substring(0, module.lastIndexOf("/"));
    const roots = modules.get(module);
    if (!roots) return fail("external-package", "Package was not found in a local go.mod module.");
    if (roots.length !== 1)
      return fail("ambiguous-target", "Multiple go.mod files declare this module.");
    const dir = (roots[0] + path.slice(module.length + 1)).replace(/\/$/, "") || ".";
    let owner = dir;
    while (owner !== "." && !boundaries.has(owner)) owner = getParentDirectory(owner);
    if (owner !== (roots[0].slice(0, -1) || "."))
      return fail("missing-local-target", "Nested go.mod defines another package boundary.");
    const candidates = byDir.get(dir);
    if (!candidates?.length)
      return fail("missing-local-target", "No usable Go file in package directory " + dir + ".");
    if (candidates.length !== 1)
      return fail(
        "ambiguous-target",
        "The Go package spans multiple files. Build constraints are unknown: " +
          candidates.slice(0, 8).join(", "),
      );
    const target = candidates[0];
    if (sym && !sym.local) sym.local = parsed.get(target)?.packageName ?? "";
    return {
      resolvedTargetId: target,
      confidence: "inferred",
      resolutionMethod: method,
      explanation:
        "Matched a single local package file under module " +
        module +
        ". Build constraints may change the selection.",
    };
  };
}
