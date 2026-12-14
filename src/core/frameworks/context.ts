import type { Node } from "@babel/types";
import type { FrameworkFinding, RawImportStatement } from "../contracts/types";
import { jsSpan, nameOf, shadowKind } from "../parsers/javascript/visit";

export function frameworkContext(imports: RawImportStatement[]) {
  const bindings = new Map<string, { pkg: string; api: string }>();
  const findings: FrameworkFinding[] = [];
  const seen = new Set<string>();
  for (const item of imports)
    if (item.kind === "import")
      for (const s of item.importedSymbols) {
        if (!s.isTypeOnly) bindings.set(s.local, { pkg: item.specifier, api: s.imported });
      }
  function resolve(n: Node, parents: readonly Node[]) {
    const member =
      n.type === "JSXMemberExpression" || (n.type === "MemberExpression" && !n.computed);
    const key = nameOf(member ? n.object : n);
    const entry = bindings.get(key);
    if (!entry || shadowKind(key, parents)) return;
    if (member) {
      if (entry.api !== "*" && entry.api !== "default") return;
      return { pkg: entry.pkg, api: nameOf(n.property) };
    }
    return entry;
  }
  function add(
    node: Node,
    framework: FrameworkFinding["framework"],
    role: FrameworkFinding["role"],
    label: string,
    method: string,
    explanation: string,
    inferred = false,
  ) {
    const { line, column } = jsSpan(node),
      key = [framework, role, label, line, column].join(":");
    if (seen.has(key)) return;
    seen.add(key);
    findings.push({
      line,
      column,
      framework,
      role,
      label,
      method,
      explanation,
      confidence: inferred ? "inferred" : "confirmed",
    });
  }
  return { bindings, findings, resolve, add };
}
export type FrameworkContext = ReturnType<typeof frameworkContext>;
