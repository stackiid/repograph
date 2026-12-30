import type { Node } from "@babel/types";
import { bindings, isFunctionNode, nameOf } from "./visit";
type Origin = { name: string; line: number; end: number; scope: Node[] };
type Result = { via?: string; at?: number[]; blocked?: string };
// Resolve in the definition environment, including forward shadows and parameter boundaries.
export function lexicalAliases(imported: Set<string>, mutated: Set<string>) {
  const scopes = new WeakMap<Node, Map<string, Origin | null>>();
  function put(frame: Node, name: string, value: Origin | null = null) {
    if (!name) return;
    const map = scopes.get(frame) ?? new Map<string, Origin | null>();
    map.set(name, map.has(name) ? null : value);
    scopes.set(frame, map);
  }
  function collect(n: Node, parents: readonly Node[]) {
    if (isFunctionNode(n)) {
      for (const p of n.params) for (const k of bindings(p)) put(n, k);
      if (n.type === "FunctionExpression") put(n, nameOf(n.id));
    }
    if (n.type === "CatchClause" && n.param) for (const k of bindings(n.param)) put(n, k);
    if (n.type === "AssignmentExpression" || n.type === "UpdateExpression")
      for (const k of bindings(n.type === "UpdateExpression" ? n.argument : n.left)) mutated.add(k);
    if (
      n.type !== "VariableDeclarator" &&
      n.type !== "ClassDeclaration" &&
      n.type !== "FunctionDeclaration"
    )
      return;
    if (!n.id) return;
    const decl = parents.at(-1);
    const kind = decl?.type === "VariableDeclaration" ? decl.kind : "";
    for (let i = parents.length - 1; i >= 0; i--) {
      const frame = parents[i];
      if (
        frame.type !== "Program" &&
        !isFunctionNode(frame) &&
        !(
          kind !== "var" &&
          [
            "BlockStatement",
            "StaticBlock",
            "CatchClause",
            "ForStatement",
            "ForInStatement",
            "ForOfStatement",
            "SwitchStatement",
          ].includes(frame.type)
        )
      )
        continue;
      const direct =
        n.type === "VariableDeclarator" &&
        kind === "const" &&
        n.id.type === "Identifier" &&
        n.init?.type === "Identifier"
          ? {
              name: n.init.name,
              line: n.loc?.start.line ?? 0,
              end: n.end ?? Infinity,
              scope: parents.slice(0, i + 1),
            }
          : null;
      for (const key of bindings(n.id)) put(frame, key, direct);
      break;
    }
  }
  function resolve(key: string, scope: readonly Node[], cursor: number): Result {
    const at: number[] = [];
    const seen = new Set<Origin>();
    for (let depth = 0; depth <= 8; depth++) {
      let found: Origin | null | undefined;
      for (let i = scope.length - 1; i >= 0; i--) {
        found = scopes.get(scope[i])?.get(key);
        if (found !== undefined) break;
      }
      if (mutated.has(key)) return { blocked: "Reassigned binding. The runtime target may vary." };
      if (found === undefined && imported.has(key)) return at.length ? { via: key, at } : {};
      if (found === undefined && !at.length) return {};
      if (!found)
        return at.length || imported.has(key)
          ? { blocked: "A local binding or parameter hides the imported declaration." }
          : {};
      if (found.end > cursor || seen.has(found))
        return { blocked: "Forward or circular alias. No unique value before this call." };
      seen.add(found);
      at.push(found.line);
      key = found.name;
      cursor = found.end;
      scope = found.scope;
    }
    return { blocked: "Alias path exceeds eight steps." };
  }
  return { collect, resolve };
}
