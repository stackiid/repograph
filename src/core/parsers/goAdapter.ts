import { parser } from "@lezer/go";
import type { ParserAdapter } from "./adapterContract";
import { binding, children, simpleName, treeSource } from "./tree/source";
export const goAdapter: ParserAdapter = {
  id: "go-lezer",
  displayName: "Go syntax tree",
  supportedLanguages: ["go"],
  limitations:
    "Explicit imports in local go.mod modules, types, functions and methods. No build tags, replacements, dynamic dispatch or dot import expansion.",
  capabilities: {
    staticImports: true,
    reExports: false,
    dynamicImports: false,
    symbols: true,
    jsxReferences: false,
    hookUsage: false,
    callReferences: true,
  },
  parseFile(file, source) {
    const ctx = treeSource(file, source, parser),
      { text, result } = ctx;
    const output = ctx.walk((n) => {
      if (n.name === "PackageClause") result.packageName = text(n.getChild("DefName"));
      if (n.name === "ImportSpec") {
        const raw = text(n.getChild("String")),
          spec = raw.slice(1, -1);
        const alias = text(n.getChild("DefName")) || (text(n.firstChild) === "." ? "." : "");
        if (alias === "." || spec.includes("\\"))
          ctx.diagnostic(
            n,
            "Dot imports and escaped package paths cannot supply explicit local names.",
          );
        ctx.addImport(n, spec, [binding("*", alias)]);
      }
      if (n.name === "FunctionDecl" || n.name === "MethodDecl") {
        const name = text(n.getChild("DefName") ?? n.getChild("FieldName"));
        const lists = n.getChildren("Parameters"),
          method = n.name === "MethodDecl";
        const params = children(lists[method ? 1 : 0])
          .filter((t) => t.name === "Parameter")
          .flatMap((t) => t.getChildren("DefName").map(text));
        const receiver = method
          ? text(lists[0]?.getChild("Parameter")?.lastChild).replace(/^\*/, "")
          : undefined;
        ctx.define(n, name, method ? "method" : "function", /^[A-Z]/.test(name), params, receiver);
      }
      if (n.name === "TypeSpec") {
        const name = text(n.getChild("DefName"));
        ctx.define(
          n,
          name,
          n.getChild("InterfaceType") ? "interface" : "type",
          /^[A-Z]/.test(name),
        );
      }
      if (n.name === "CallExpr") {
        const target = n.firstChild,
          selector = target?.name === "SelectorExpr";
        const name = text(selector ? target.getChild("FieldName") : target);
        const receiver = selector ? text(target.firstChild) : "";
        const args = children(n.getChild("Arguments")).filter(
          (t) => !["(", ",", ")"].includes(t.name),
        );
        ctx.observe(n, {
          name: simpleName(name) || "<computed>",
          kind: "call",
          qualifier: simpleName(receiver) || undefined,
          dynamic: !simpleName(name) || (selector && !simpleName(receiver)),
          arguments: args.map((t) => simpleName(text(t))),
          result: n.parent?.name === "VarDecl" ? text(n.parent.getChild("DefName")) : undefined,
          returns: n.parent?.name === "ReturnStatement",
        });
      }
    });
    if (!result.packageName && !result.hadFatalSyntaxError) {
      result.hadFatalSyntaxError = true;
      result.diagnostics.push({
        id: "go-package:" + file,
        filePath: file,
        severity: "error",
        stage: "parser",
        message: "Expected a Go package declaration.",
        remediation: "Supply a complete Go source file.",
      });
      result.imports = [];
      result.symbols = [];
      result.usages = [];
      result.observations = [];
    }
    return output;
  },
};
