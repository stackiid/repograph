import { parser } from "@lezer/java";
import type { ParserAdapter } from "./adapterContract";
import { binding, children, simpleName, treeSource } from "./tree/source";

const types = new Map([
  ["ClassDeclaration", "class"],
  ["InterfaceDeclaration", "interface"],
  ["EnumDeclaration", "enum"],
  ["RecordDeclaration", "type"],
] as const);
export const javaAdapter: ParserAdapter = {
  id: "java-lezer",
  displayName: "Java syntax tree",
  supportedLanguages: ["java"],
  limitations:
    "Explicit package and static imports, classes, interfaces, enums and methods. No classpath, overload inference, wildcard expansion or runtime dispatch.",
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
    return ctx.walk((n) => {
      if (n.name === "PackageDeclaration")
        result.packageName = text(
          n.getChild("ScopedIdentifier") ?? n.getChild("Identifier"),
        ).replace(/\s/g, "");
      if (n.name === "ImportDeclaration") {
        const wildcard = !!n.getChild("Asterisk"),
          isStatic = !!n.getChild("static");
        const path = text(n.getChild("ScopedIdentifier") ?? n.getChild("Identifier")).replace(
          /\s/g,
          "",
        );
        const parts = path.split("."),
          name = parts[parts.length - 1];
        if (wildcard)
          ctx.diagnostic(n, "Wildcard imports require a classpath and cannot be expanded.");
        ctx.addImport(
          n,
          path + (wildcard ? ".*" : ""),
          wildcard ? [] : [binding(isStatic ? name : "*", name)],
        );
      }
      for (const [key, kind] of types)
        if (key === n.name)
          ctx.define(
            n,
            text(n.getChild("Definition")),
            kind,
            !!n.getChild("Modifiers")?.getChild("public"),
          );
      if (n.name === "MethodDeclaration" || n.name === "ConstructorDeclaration") {
        const params = children(n.getChild("FormalParameters"))
          .filter((t) => t.name.endsWith("Parameter"))
          .map((t) => text(t.getChild("Definition")));
        ctx.define(
          n,
          text(n.getChild("Definition")),
          "method",
          !!n.getChild("Modifiers")?.getChild("public"),
          params,
        );
      }
      if (n.name === "ScopedTypeName" && n.parent?.name !== "ScopedTypeName") {
        const path = text(n).replace(/\s/g, "");
        if (/^[a-z_]\w*(?:\.[a-z_]\w*)*\.[A-Z]\w*$/.test(path)) ctx.addImport(n, path, []);
      }
      if (n.name === "MethodInvocation") {
        const method = n.getChild("MethodName");
        const receiver = n.firstChild?.name === "MethodName" ? "" : text(n.firstChild);
        if (n.firstChild && /^[a-z_]\w*(?:\.[a-z_]\w*)*\.[A-Z]\w*$/.test(receiver))
          ctx.addImport(n.firstChild, receiver, []);
        const args = children(n.getChild("ArgumentList")).filter(
          (a) => !["(", ",", ")"].includes(a.name),
        );
        ctx.observe(n, {
          kind: "call",
          name: text(method),
          qualifier: simpleName(receiver) || undefined,
          dynamic: !!receiver && !simpleName(receiver),
          arguments: args.map((a) => simpleName(text(a))),
          result:
            n.parent?.name === "VariableDeclarator"
              ? text(n.parent.getChild("Definition"))
              : undefined,
          returns: n.parent?.name === "ReturnStatement",
        });
      }
      if (n.name === "TypeName") ctx.observe(n, { kind: "type", name: text(n) });
    });
  },
};
