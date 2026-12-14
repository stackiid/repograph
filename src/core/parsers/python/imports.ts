import type { SyntaxNode } from "@lezer/common";
import { binding, children, type TreeSource } from "../tree/source";
export function pythonImports(n: SyntaxNode, ctx: TreeSource) {
  const tokens = children(n),
    split = tokens.findIndex((t) => t.name === "import");
  const from = split > 0 ? tokens.slice(1, split).map(ctx.text).join("") : "";
  const kind = /(^|\/)__init__\.py$/.test(ctx.file) ? "re-export" : "import";
  const parts = children(n)
    .slice(split + 1)
    .filter((t) => t.name !== "(" && t.name !== ")");
  const imported = [];
  for (let i = 0; i < parts.length; ) {
    const start = i;
    while (i < parts.length && parts[i].name !== "," && parts[i].name !== "as") i++;
    const name = parts.slice(start, i).map(ctx.text).join("");
    let alias = from ? name : name.split(".")[0];
    if (parts[i]?.name === "as") {
      alias = ctx.text(parts[i + 1]);
      i += 2;
    }
    i++;
    if (!name) continue;
    if (name === "*")
      ctx.diagnostic(n, "Wildcard import. Individual bindings cannot be determined.");
    if (from) imported.push(binding(name, alias));
    else ctx.addImport(n, name, [binding("*", alias)], kind);
  }
  if (from) ctx.addImport(n, from, imported, kind);
}
