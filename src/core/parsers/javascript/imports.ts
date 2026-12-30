import type { Node, Program } from "@babel/types";
import type { RawImportStatement } from "../../contracts/types";
import { javascriptVisitor, type JsSignal } from "../../technologies/javascript/syntax";
import { jsSpan, visitTree } from "./visit";

export function jsImports(program: Program, lines: string[], signals: JsSignal[] = []) {
  const imports: RawImportStatement[] = [];
  function add(
    node: Node,
    kind: RawImportStatement["kind"],
    specifier: string,
    importedSymbols: RawImportStatement["importedSymbols"],
    isDynamicExpression = false,
  ) {
    const { line, column, endLine, endColumn } = jsSpan(node);
    imports.push({
      kind,
      specifier,
      syntax: node.type === "CallExpression" && kind === "import" ? "require" : "import",
      endLine,
      endColumn,
      line,
      column,
      codeSnippet: (lines[line - 1] ?? "").trim().slice(0, 180),
      importedSymbols,
      isDynamicExpression,
    });
  }
  for (const stmt of program.body) {
    if (stmt.type === "ImportDeclaration") {
      const importedSymbols = stmt.specifiers.map((s) => ({
        local: s.local.name,
        imported:
          s.type === "ImportDefaultSpecifier"
            ? "default"
            : s.type === "ImportNamespaceSpecifier"
              ? "*"
              : s.imported.type === "Identifier"
                ? s.imported.name
                : s.imported.value,
        isTypeOnly:
          stmt.importKind === "type" || (s.type === "ImportSpecifier" && s.importKind === "type"),
      }));
      add(stmt, "import", stmt.source.value, importedSymbols);
    } else if (stmt.type === "ExportNamedDeclaration" && stmt.source) {
      const importedSymbols = stmt.specifiers.map((s) => ({
        local: s.exported.type === "Identifier" ? s.exported.name : s.exported.value,
        imported:
          s.type === "ExportSpecifier"
            ? s.local.name
            : s.type === "ExportDefaultSpecifier"
              ? "default"
              : "*",
        isTypeOnly:
          stmt.exportKind === "type" || (s.type === "ExportSpecifier" && s.exportKind === "type"),
      }));
      add(stmt, "re-export", stmt.source.value, importedSymbols);
    } else if (stmt.type === "ExportAllDeclaration")
      add(stmt, "re-export", stmt.source.value, [
        { local: "*", imported: "*", isTypeOnly: stmt.exportKind === "type" },
      ]);
  }
  const collect = javascriptVisitor(program, signals);
  visitTree(program, (node, parents) => {
    collect(node, parents);
    if (node.type !== "CallExpression") return;
    const dynamic = node.callee.type === "Import";
    if (!dynamic && !(node.callee.type === "Identifier" && node.callee.name === "require")) return;
    const first = node.arguments[0],
      parent = parents[parents.length - 1];
    const path =
      first?.type === "StringLiteral"
        ? first.value
        : first?.type === "TemplateLiteral" && !first.expressions.length
          ? first.quasis[0].value.cooked
          : null;
    const names: RawImportStatement["importedSymbols"] = [];
    if (!dynamic && parent?.type === "VariableDeclarator") {
      if (parent.id.type === "Identifier")
        names.push({ local: parent.id.name, imported: "*", isTypeOnly: false });
      if (parent.id.type === "ObjectPattern")
        for (const p of parent.id.properties)
          if (
            p.type === "ObjectProperty" &&
            p.key.type === "Identifier" &&
            p.value.type === "Identifier"
          )
            names.push({ local: p.value.name, imported: p.key.name, isTypeOnly: false });
    }
    add(
      parent?.type === "ExpressionStatement" && dynamic ? parent : node,
      dynamic ? "dynamic-import" : "import",
      path ?? (dynamic ? "<dynamic import>" : "<dynamic require>"),
      names,
      !path,
    );
  });
  return imports;
}
