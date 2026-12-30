import type { ParsedFileResult } from "../parsers/adapterContract";
import type { RawImportStatement, ResolutionOutcome } from "../contracts/types";
export function javaResolver(parsed: Map<string, ParsedFileResult>) {
  const classes = new Map<string, Set<string>>();
  const packages = new Set<string>();
  for (const [path, file] of parsed) {
    if (!/\.java$/i.test(path)) continue;
    if (file.packageName) packages.add(file.packageName);
    for (const s of file.symbols)
      if (!s.scope && ["class", "interface", "enum", "type"].includes(s.kind)) {
        const key = [file.packageName, s.name].filter(Boolean).join(".");
        const targets = classes.get(key) ?? new Set<string>();
        targets.add(path);
        classes.set(key, targets);
      }
  }
  return (stmt: RawImportStatement): ResolutionOutcome => {
    const method = "java-package-declaration";
    const failed = (
      reason: NonNullable<ResolutionOutcome["unresolvedReason"]>,
      explanation: string,
    ): ResolutionOutcome => ({
      resolvedTargetId: null,
      resolutionMethod: method,
      confidence: reason === "unsupported-export" ? "unsupported" : "unresolved",
      unresolvedReason: reason,
      explanation,
    });
    if (stmt.specifier.endsWith(".*"))
      return failed("unsupported-export", "A wildcard may refer to multiple classes or members.");
    const stripMember = stmt.importedSymbols.length > 0 && stmt.importedSymbols[0].imported !== "*";
    const name = stripMember
      ? stmt.specifier.slice(0, stmt.specifier.lastIndexOf("."))
      : stmt.specifier;
    const matches = classes.get(name);
    if (!matches?.size)
      return failed(
        packages.has(name.slice(0, name.lastIndexOf(".")))
          ? "missing-local-target"
          : "external-package",
        "No declared local Java type matches " + name + ".",
      );
    if (matches.size > 1)
      return failed(
        "ambiguous-target",
        "Multiple files declare " +
          name +
          ". Check classpath order: " +
          [...matches].slice(0, 8).join(", "),
      );
    return {
      resolvedTargetId: [...matches][0],
      confidence: stmt.importedSymbols.length ? "confirmed" : "inferred",
      resolutionMethod: method,
      explanation:
        (stmt.importedSymbols.length
          ? "Explicit import matches the declared Java type "
          : "Qualified name matches a local type. A receiver may be shadowed: ") +
        name +
        ". Member availability depends on the classpath.",
    };
  };
}
