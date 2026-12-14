import type { Node, Program } from "@babel/types";
import type { FrameworkFinding, SymbolDefinition } from "../../contracts/types";
import { jsSpan, nameOf, visitTree, enclosingFunction, isFunctionNode } from "./visit";
export function jsDeclarations(program: Program, file: string, frameworks: FrameworkFinding[]) {
  const symbols: SymbolDefinition[] = [];
  const owners = new WeakMap<Node, SymbolDefinition>();
  const exports = new Map<string, Set<string>>();
  const hooks = new Set(frameworks.filter((f) => f.method === "custom-hook").map((f) => f.label));
  function alias(name: string, exported: string) {
    const names = exports.get(name) ?? new Set();
    names.add(exported);
    exports.set(name, names);
  }
  for (const stmt of program.body) {
    if (stmt.type === "ExportNamedDeclaration" && !stmt.source)
      for (const s of stmt.specifiers)
        if (s.type === "ExportSpecifier")
          alias(
            s.local.name,
            s.exported.type === "Identifier" ? s.exported.name : s.exported.value,
          );
    if (stmt.type === "ExportDefaultDeclaration" && stmt.declaration.type === "Identifier")
      alias(stmt.declaration.name, "default");
  }
  function enclosing(parents: readonly Node[]) {
    for (let i = parents.length - 1; i >= 0; i--) {
      const owner = owners.get(parents[i]);
      if (owner) return owner;
    }
  }
  visitTree(program, (n, parents) => {
    if (n.type === "JSXElement" || n.type === "JSXFragment") {
      const holder = enclosingFunction(parents)?.holder;
      const f = holder ? owners.get(holder) : undefined;
      if (f && f.kind === "function" && /^[A-Z]/.test(f.name)) f.kind = "component";
      return;
    }
    const parent = parents[parents.length - 1];
    const wrapper = n.type === "VariableDeclarator" ? parents[parents.length - 2] : parent;
    const defaultExport = wrapper?.type === "ExportDefaultDeclaration";
    const exported = defaultExport || wrapper?.type === "ExportNamedDeclaration";
    const owner = enclosing(parents);
    const scope = owner ? [owner.scope, owner.name].filter(Boolean).join(".") : "";
    function add(name: string, kind: SymbolDefinition["kind"], fn?: Node | null) {
      if (!name) return;
      const span = jsSpan(n);
      const publicNames = scope ? [] : [...(exports.get(name) ?? [])];
      if (exported && !defaultExport && !publicNames.includes(name)) publicNames.push(name);
      const symbol: SymbolDefinition = {
        id: file + "#" + name + ":" + span.line + ":" + span.column,
        name,
        kind,
        scope,
        ...span,
        exported: exported || !!publicNames.length,
        isDefaultExport: defaultExport || publicNames.includes("default"),
        aliases: publicNames,
      };
      if (fn && isFunctionNode(fn)) {
        symbol.parameters = fn.params.map(nameOf);
        symbol.async = fn.async;
        symbol.decorated = "decorators" in fn && !!fn.decorators?.length;
        if (hooks.has(name) && !scope) symbol.kind = "hook";
      }
      symbols.push(symbol);
      if (kind !== "variable") {
        owners.set(n, symbol);
        if (fn) owners.set(fn, symbol);
      }
    }
    switch (n.type) {
      case "FunctionDeclaration":
        add(nameOf(n.id) || (defaultExport ? "default" : ""), "function", n);
        break;
      case "ArrowFunctionExpression":
      case "FunctionExpression":
        if (defaultExport) add("default", "function", n);
        break;
      case "ClassDeclaration":
        add(nameOf(n.id) || (defaultExport ? "default" : ""), "class");
        break;
      case "ClassMethod":
      case "ObjectMethod":
        if (!n.computed) add(nameOf(n.key), "method", n);
        break;
      case "TSInterfaceDeclaration":
        add(n.id.name, "interface");
        break;
      case "TSTypeAliasDeclaration":
        add(n.id.name, "type");
        break;
      case "TSEnumDeclaration":
        add(n.id.name, "enum");
        break;
      case "VariableDeclarator":
        add(nameOf(n.id), n.init && isFunctionNode(n.init) ? "function" : "variable", n.init);
        break;
    }
  });
  return { symbols, owners };
}
