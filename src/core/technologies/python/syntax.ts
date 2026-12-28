import type { SyntaxNode } from "@lezer/common";
import type { TechnologyCandidate as Candidate } from "../../contracts/technologies";
import type { TreeSource } from "../../parsers/tree/source";
import { children } from "../../parsers/tree/source";
import { byModule } from "../registry";
import { constructors, names, instanceAPIs } from "./apis";

interface Binding {
  id: string;
  module: string;
  symbol: string;
  instance?: boolean;
}
type Bindings = Map<string, Binding | null>;
const ident = /^[\p{L}_][\p{L}\p{N}_]*(?:\.[\p{L}_][\p{L}\p{N}_]*)*$/u;

// Runs inside the existing Lezer traversal. Keep only compact, unscoped facts
// in the parser cache. Local module resolution runs again on every import.
export function technologyVisitor(ctx: TreeSource) {
  const frames: { until: number; names: Bindings }[] = [{ until: Infinity, names: new Map() }];
  const facts: Candidate[] = [];
  const pending: { at: number; assign: () => void }[] = [];
  ctx.result.technologyCandidates = facts;
  let imports = 0;
  const emit = (b: Binding, n: SyntaxNode, rule: Candidate["rule"]) => {
    if (facts.length >= 4096) {
      if (
        facts.length === 4096 &&
        !ctx.result.diagnostics.some((d) => d.message.startsWith("Technology limit"))
      )
        ctx.diagnostic(n, "Technology limit reached. Additional matches omitted.");
      return;
    }
    const { line, column } = ctx.span(n);
    facts.push({ id: b.id, module: b.module, rule, line, column });
  };
  function resolve(path: string) {
    if (path.length > 1024 || !ident.test(path)) return;
    const [root, ...parts] = path.split(".");
    for (let i = frames.length - 1; i >= 0; i--) {
      if (!frames[i].names.has(root)) continue;
      const b = frames[i].names.get(root);
      if (!b) return;
      const symbol = parts.length ? parts[parts.length - 1] : b.symbol;
      if (!(b.instance ? instanceAPIs : names).get(b.id)?.has(symbol)) return;
      return { ...b, symbol };
    }
  }
  return (n: SyntaxNode) => {
    while (pending.length && pending[0].at <= n.from) pending.shift()?.assign();
    while (frames.length > 1 && n.from >= frames[frames.length - 1].until) frames.pop();
    const locals = frames[frames.length - 1].names;
    const text = ctx.text;
    if (n.name === "ImportStatement") {
      while (imports < ctx.result.imports.length) {
        const stmt = ctx.result.imports[imports++];
        if (stmt.kind === "dynamic-import") continue;
        const module = stmt.specifier.split(".")[0];
        const profile = byModule.get(module);
        const origin = { id: profile?.id ?? "", module, symbol: "" };
        if (profile) emit(origin, n, "import");
        for (const symbol of stmt.importedSymbols)
          if (symbol.local !== "*") {
            locals.set(
              symbol.local,
              profile
                ? { ...origin, symbol: symbol.imported === "*" ? "" : symbol.imported }
                : null,
            );
          }
      }
    } else if (
      n.name === "Body" &&
      n.parent &&
      ["FunctionDefinition", "ClassDefinition"].includes(n.parent.name)
    ) {
      const def = n.parent;
      locals.set(text(def.getChild("VariableName")), null);
      const params: Bindings = new Map();
      const list = children(def.getChild("ParamList"));
      for (const [i, part] of list.entries())
        if (part.name === "VariableName" && ["(", ",", "*", "**"].includes(list[i - 1]?.name))
          params.set(text(part), null);
      frames.push({ until: n.to, names: params });
    } else if (n.name === "AssignStatement" && n.firstChild?.name === "VariableName") {
      const name = text(n.firstChild);
      const value = n.lastChild;
      const binding =
        value?.name === "CallExpression" ? resolve(text(value.firstChild)) : undefined;
      const instance =
        binding && constructors.get(binding.id)?.has(binding.symbol)
          ? { ...binding, instance: true }
          : null;
      pending.push({ at: n.to, assign: () => locals.set(name, instance) });
    } else if (n.name === "CallExpression" && n.firstChild) {
      const result = resolve(text(n.firstChild));
      if (result) emit(result, n.firstChild, "call");
    } else if (n.name === "Decorator") {
      const parts = children(n).filter((t) => t.name === "VariableName");
      const result = resolve(parts.map(text).join("."));
      if (result) emit(result, n, "decorator");
    } else if (n.name === "ClassDefinition") {
      for (const base of children(n.getChild("ArgList"))) {
        const result = resolve(text(base));
        if (result) emit(result, base, "base");
      }
    } else if (
      n.name === "MemberExpression" &&
      n.parent?.name !== "MemberExpression" &&
      n.parent?.name !== "CallExpression" &&
      n.parent?.name !== "ArgList"
    ) {
      const result = resolve(text(n));
      if (result) emit(result, n, "member");
    }
  };
}
