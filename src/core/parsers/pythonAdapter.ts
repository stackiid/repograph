import { technologyVisitor } from "../technologies/python/syntax";
import { parser } from "@lezer/python";
import type { ParserAdapter } from "./adapterContract";
import { children, simpleName, treeSource } from "./tree/source";
import { pythonImports } from "./python/imports";

export const pythonAdapter: ParserAdapter = {
  id: "python-lezer",
  displayName: "Python syntax tree",
  limitations:
    "Static imports, classes, methods and calls. Package roots are inferred. Dynamic imports, decorators, reflection and namespace packages may require runtime context.",
  supportedLanguages: ["python"],
  capabilities: {
    staticImports: true,
    reExports: true,
    dynamicImports: true,
    symbols: true,
    jsxReferences: false,
    hookUsage: false,
    callReferences: true,
  },
  parseFile(file, source) {
    const ctx = treeSource(file, source, parser),
      { text, owner } = ctx;
    const visitTechnology = technologyVisitor(ctx);
    const result = ctx.walk((n) => {
      if (n.name === "ImportStatement") pythonImports(n, ctx);
      visitTechnology(n);
      if (n.name === "FunctionDefinition" || n.name === "ClassDefinition") {
        const name = text(n.getChild("VariableName"));
        const kind =
          n.name === "ClassDefinition"
            ? "class"
            : owner(n)?.kind === "class"
              ? "method"
              : "function";
        const params = children(n.getChild("ParamList"))
          .filter(
            (t, i, a) =>
              t.name === "VariableName" && ["(", ",", "*", "**"].includes(a[i - 1]?.name),
          )
          .map(text);
        const sym = ctx.define(
          n,
          name,
          kind,
          !owner(n) && !name.startsWith("_"),
          kind === "class" ? undefined : params,
        );
        sym.async = !!n.getChild("async");
        sym.decorated = n.parent?.name === "DecoratedStatement";
      }
      if (n.name === "AssignStatement" && n.firstChild?.name === "VariableName") {
        const name = text(n.firstChild);
        ctx.define(n.firstChild, name, "variable", !owner(n) && !name.startsWith("_"));
      }
      if (n.name === "CallExpression") {
        const callee = n.firstChild;
        const member = callee?.name === "MemberExpression";
        const name = text(member ? callee?.getChild("PropertyName") : callee);
        const bound = member ? text(callee?.firstChild) : "";
        const args = children(n.getChild("ArgList")).filter(
          (a) => !["(", ",", ")"].includes(a.name),
        );
        if (name === "import_module" || name === "__import__") {
          const literal =
            args[0]?.name === "String" ? /^['"]([.\w]+)['"]$/.exec(text(args[0]))?.[1] : undefined;
          ctx.addImport(
            callee?.getChild("PropertyName") ?? n,
            literal ?? "<dynamic expression>",
            [],
            "dynamic-import",
            !literal,
          );
          return;
        }
        const parent = n.parent;
        ctx.observe(n, {
          kind: "call",
          name: simpleName(name) || "<computed>",
          qualifier: simpleName(bound) || undefined,
          dynamic:
            !simpleName(name) ||
            (member && !simpleName(bound)) ||
            ["getattr", "setattr", "eval", "exec"].includes(name),
          arguments: args.some((t) => ["AssignOp", "*", "**"].includes(t.name))
            ? []
            : args.map((t) => (t.name === "VariableName" ? text(t) : "")),
          result:
            parent?.name === "AssignStatement" ? simpleName(text(parent.firstChild)) : undefined,
          returns: parent?.name === "ReturnStatement",
        });
      }
      if (
        n.name === "VariableName" &&
        ["ReturnStatement", "ArgList", "BinaryExpression", "TypeDef"].includes(n.parent?.name ?? "")
      ) {
        ctx.observe(n, { kind: n.parent?.name === "TypeDef" ? "type" : "read", name: text(n) });
      }
    });
    const names = new Set(result.imports.flatMap((i) => i.importedSymbols.map((b) => b.local)));
    result.usages = result.usages.filter((u) => names.has(u.localName));
    return result;
  },
};
