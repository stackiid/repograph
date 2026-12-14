import type { Parser, SyntaxNode } from "@lezer/common";
import type { Observation, ParsedFileResult } from "../adapterContract";
import type { SymbolDefinition, RawImportStatement } from "../../contracts/types";

export function children(node: SyntaxNode | null) {
  const result: SyntaxNode[] = [];
  for (let n = node?.firstChild; n; n = n.nextSibling) if (!/Comment$/.test(n.name)) result.push(n);
  return result;
}
export function treeSource(file: string, source: string, parser: Parser) {
  const tree = parser.parse(source);
  const lines = source.split(/\r\n|[\n\r\u2028\u2029]/);
  const starts = [0];
  for (const m of source.matchAll(/\r\n|[\n\r\u2028\u2029]/g)) starts.push(m.index + m[0].length);
  function position(offset: number) {
    let lo = 0,
      hi = starts.length;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >>> 1;
      if (starts[mid] <= offset) lo = mid;
      else hi = mid;
    }
    return { line: lo + 1, column: offset - starts[lo] + 1 };
  }
  const text = (n: SyntaxNode | null | undefined) => (n ? source.slice(n.from, n.to) : "");
  function span(n: SyntaxNode) {
    const end = position(n.to);
    return { ...position(n.from), endLine: end.line, endColumn: end.column };
  }
  const observations: Observation[] = [];
  const result: ParsedFileResult = {
    imports: [],
    symbols: [],
    usages: [],
    diagnostics: [],
    observations,
    routesDetected: [],
    hadFatalSyntaxError: false,
  };
  const owners = new Map<number, SymbolDefinition>();
  function owner(n: SyntaxNode) {
    for (let p = n.parent; p; p = p.parent) {
      const symbol = owners.get(p.from);
      if (symbol) return symbol;
    }
  }
  function define(
    n: SyntaxNode,
    name: string,
    kind: SymbolDefinition["kind"],
    exported: boolean,
    parameters?: string[],
    scopeName?: string,
  ) {
    const parent = owner(n),
      pos = span(n);
    const scope =
      scopeName ?? (parent ? [parent.scope, parent.name].filter(Boolean).join(".") : "");
    const s: SymbolDefinition = {
      id: file + "#" + name + ":" + pos.line + ":" + pos.column,
      name,
      kind,
      scope,
      ...pos,
      exported,
      parameters,
    };
    result.symbols.push(s);
    if (kind !== "variable") owners.set(n.from, s);
    return s;
  }
  function addImport(
    n: SyntaxNode,
    specifier: string,
    importedSymbols: RawImportStatement["importedSymbols"],
    kind: RawImportStatement["kind"] = "import",
    isDynamicExpression = false,
  ) {
    const loc = position(n.from);
    result.imports.push({
      kind,
      specifier,
      importedSymbols,
      ...loc,
      isDynamicExpression,
      codeSnippet: lines[loc.line - 1].trim().slice(0, 180),
    });
  }
  function observe(
    n: SyntaxNode,
    details: Pick<Observation, "name" | "kind"> & Partial<Observation>,
  ) {
    const loc = span(n);
    observations.push({ ...loc, ownerId: owner(n)?.id, ...details });
    if (
      details.kind === "call" &&
      !details.dynamic &&
      !owner(n)?.parameters?.includes(details.qualifier ?? details.name)
    ) {
      result.usages.push({
        localName: details.qualifier ?? details.name,
        usageKind: "call-reference",
        line: loc.line,
        column: loc.column,
        codeSnippet: lines[loc.line - 1].trim().slice(0, 180),
      });
    }
  }
  function diagnostic(n: SyntaxNode, message: string, fatal = false) {
    if (fatal) result.hadFatalSyntaxError = true;
    if (result.diagnostics.length < 20)
      result.diagnostics.push({
        id: "syntax:" + file + ":" + n.from + ":" + result.diagnostics.length,
        filePath: file,
        line: position(n.from).line,
        stage: "parser",
        severity: fatal ? "error" : "warning",
        message,
        remediation: fatal
          ? "Check the syntax near this location and reimport. This file was excluded from relationship analysis."
          : "Use an explicit import for a traceable target.",
      });
  }
  function walk(visit: (n: SyntaxNode) => void) {
    tree.iterate({
      enter(ref) {
        if (ref.type.isError)
          diagnostic(ref.node, "Syntax error or unsupported syntax in " + file, true);
      },
    });
    if (!result.hadFatalSyntaxError)
      tree.iterate({
        enter(ref) {
          visit(ref.node);
        },
      });
    return result;
  }
  return { file, text, span, owner, define, addImport, observe, diagnostic, walk, result };
}
export type TreeSource = ReturnType<typeof treeSource>;
export function simpleName(value: string) {
  return /^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(value) ? value : "";
}
export function binding(imported: string, local = imported) {
  return { imported, local, isTypeOnly: false };
}
