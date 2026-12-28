import type { Node, Program } from "@babel/types";
import { isFunctionNode, jsSpan, nameOf } from "../../parsers/javascript/visit";

export type JsSignal = {
  module: string;
  line: number;
  column: number;
  rule:
    | "import"
    | "alias"
    | "type"
    | "reexport"
    | "require"
    | "dynamic"
    | "call"
    | "component"
    | "decorator"
    | "construct"
    | "member"
    | "base";
  api?: string;
  instance?: string;
  alias?: string;
};
type Origin = { module: string; api: string; instance?: string };
const prop = (n: Node) => (n.type === "StringLiteral" ? n.value : nameOf(n));
const expr = (n: Node) =>
  n.type === "MemberExpression" ||
  n.type === "OptionalMemberExpression" ||
  n.type === "JSXMemberExpression";
function literal(n: Node) {
  if (n.type !== "CallExpression") return;
  if (n.callee.type !== "Import" && nameOf(n.callee) !== "require") return;
  const a = n.arguments[0];
  return a?.type === "StringLiteral"
    ? a.value
    : a?.type === "TemplateLiteral" && !a.expressions.length
      ? a.quasis[0].value.cooked
      : undefined;
}
function names(n: Node): string[] {
  if (n.type === "ObjectPattern")
    return n.properties.flatMap((k) => names(k.type === "RestElement" ? k.argument : k.value));
  if (n.type === "ArrayPattern") return n.elements.flatMap((k) => (k ? names(k) : []));
  return [nameOf(n)];
}
// Emit uncategorized references in the existing import traversal. Re-resolve
// them against the current workspace even when the syntax came from cache.
export function javascriptVisitor(program: Program, signals: JsSignal[]) {
  const frames = new WeakMap<Node, Map<string, Origin | null>>();
  const programBindings = new Map<string, Origin | null>();
  frames.set(program, programBindings);
  function emit(n: Node, module: string, rule: JsSignal["rule"], meta: Partial<JsSignal> = {}) {
    if (!module || module.length > 1024 || signals.length >= 4097) return;
    const { line, column } = jsSpan(n);
    signals.push({ line, column, module, rule, ...meta });
  }
  function declare(node: Node, out: Map<string, Origin | null>) {
    if (node.type === "VariableDeclaration")
      for (const d of node.declarations) for (const key of names(d.id)) out.set(key, null);
    if (node.type === "ClassDeclaration" || node.type === "FunctionDeclaration")
      out.set(nameOf(node.id), null);
  }
  for (const n of program.body) {
    declare(n, programBindings);
    if (n.type === "ImportDeclaration") {
      const module = n.source.value;
      if (!n.specifiers.length) emit(n, module, "import");
      for (const s of n.specifiers) {
        const key = s.local.name;
        const type =
          n.importKind === "type" || (s.type === "ImportSpecifier" && s.importKind === "type");
        const api =
          s.type === "ImportSpecifier"
            ? prop(s.imported)
            : s.type === "ImportNamespaceSpecifier"
              ? "*"
              : "default";
        programBindings.set(key, type ? null : { module, api });
        const alias = api !== "default" && key !== api ? key : undefined;
        emit(s, module, type ? "type" : alias ? "alias" : "import", { alias });
      }
    } else if (
      n.type === "ExportAllDeclaration" ||
      (n.type === "ExportNamedDeclaration" && n.source)
    ) {
      const module = n.source?.value;
      if (module) {
        if (n.type === "ExportNamedDeclaration" && n.specifiers.length) {
          for (const spec of n.specifiers)
            emit(
              spec,
              module,
              n.exportKind === "type" ||
                (spec.type === "ExportSpecifier" && spec.exportKind === "type")
                ? "type"
                : "reexport",
            );
        } else emit(n, module, n.exportKind === "type" ? "type" : "reexport");
      }
    }
  }
  return (n: Node, parents: readonly Node[]) => {
    if (signals.length > 4096) return;
    if (n.type === "BlockStatement" || isFunctionNode(n) || n.type === "CatchClause") {
      const f = new Map<string, Origin | null>();
      if (n.type === "BlockStatement") for (const item of n.body) declare(item, f);
      else if (n.type === "CatchClause") {
        if (n.param) for (const k of names(n.param)) f.set(k, null);
      } else if ("params" in n) for (const p of n.params) for (const k of names(p)) f.set(k, null);
      frames.set(n, f);
    }
    const frame = (name?: string) => {
      for (let i = parents.length - 1; i >= 0; i--) {
        const f = frames.get(parents[i]);
        if (f && (!name || f.has(name))) return f;
      }
      return programBindings;
    };
    const parent = parents.at(-1);
    const resolve = (node: Node | null | undefined, depth = 0): Origin | undefined => {
      if (!node || depth > 10) return;
      const key = nameOf(node);
      if (key) return frame(key).get(key) ?? undefined;
      if (expr(node)) {
        const origin = resolve(node.object, depth + 1);
        if (
          !origin ||
          ("computed" in node && node.computed && node.property.type !== "StringLiteral")
        )
          return;
        const field = prop(node.property);
        if (!field) return;
        return {
          ...origin,
          api: field,
          instance:
            origin.instance ??
            (origin.api === "*" || origin.api === "default" ? undefined : origin.api),
        };
      }
      if (node.type === "AwaitExpression") return resolve(node.argument, depth + 1);
      if (
        node.type === "TSAsExpression" ||
        node.type === "TSNonNullExpression" ||
        node.type === "TSSatisfiesExpression"
      )
        return resolve(node.expression, depth + 1);
      if (node.type === "CallExpression" || node.type === "NewExpression") {
        const module = literal(node);
        if (module) {
          if (node.callee.type !== "Import" && frame("require").has("require")) return;
          return { module, api: "default" };
        }
        const factory = resolve(node.callee, depth + 1);
        if (factory) return { ...factory, instance: factory.api };
      }
    };
    if (n.type === "VariableDeclarator") {
      const origin = resolve(n.init);
      if (!origin) return;
      const out = frame();
      if (n.id.type === "Identifier") out.set(n.id.name, origin);
      else if (n.id.type === "ObjectPattern")
        for (const p of n.id.properties) {
          if (p.type !== "ObjectProperty") continue;
          const key = nameOf(p.value),
            api = prop(p.key);
          if (key && api) out.set(key, { ...origin, api });
          if (key && api && key !== api) emit(p, origin.module, "alias", { alias: key });
        }
      return;
    }
    if (n.type === "AssignmentExpression" || n.type === "UpdateExpression") {
      for (const key of names(n.type === "AssignmentExpression" ? n.left : n.argument))
        if (key) frame(key).set(key, null);
      return;
    }
    if (
      n.type === "CallExpression" ||
      n.type === "OptionalCallExpression" ||
      n.type === "NewExpression"
    ) {
      const module = literal(n);
      if (module) {
        if (n.callee.type === "Import") emit(n, module, "dynamic");
        else if (!frame("require").has("require")) emit(n, module, "require");
        return;
      }
      const o = resolve(n.callee);
      if (o)
        emit(
          n.callee,
          o.module,
          n.type === "NewExpression"
            ? "construct"
            : parent?.type === "Decorator"
              ? "decorator"
              : "call",
          o,
        );
    } else if (n.type === "JSXOpeningElement") {
      if (n.name.type === "JSXIdentifier" && /^[a-z]/.test(n.name.name)) return;
      const o = resolve(n.name);
      if (o) emit(n.name, o.module, "component", o);
    } else if (n.type === "ClassDeclaration" && n.superClass) {
      const o = resolve(n.superClass);
      if (o) emit(n.superClass, o.module, "base", o);
    } else if (
      expr(n) &&
      parent &&
      !expr(parent) &&
      !("callee" in parent && parent.callee === n) &&
      parent.type !== "JSXClosingElement" &&
      parent.type !== "JSXOpeningElement"
    ) {
      const o = resolve(n);
      if (o) emit(n, o.module, "member", o);
    }
  };
}
