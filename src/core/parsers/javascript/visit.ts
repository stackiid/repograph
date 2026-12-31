import type { Node } from "@babel/types";

function isNode(input: unknown): input is Node {
  return (
    !!input &&
    typeof input === "object" &&
    "type" in input &&
    typeof input.type === "string"
  );
}
export function visitTree(
  root: Node,
  visit: (node: Node, ancestors: readonly Node[]) => void,
) {
  const parents: Node[] = [];
  function iterate(node: Node) {
    visit(node, parents);
    parents.push(node);
    for (const [key, value] of Object.entries(node)) {
      if (
        key === "loc" ||
        key === "extra" ||
        key.endsWith("Comments") ||
        key === "tokens" ||
        key === "comments"
      )
        continue;
      if (Array.isArray(value)) {
        for (const child of value) if (isNode(child)) iterate(child);
      } else if (isNode(value)) iterate(value);
    }
    parents.pop();
  }
  iterate(root);
}
export function jsSpan(n: Node) {
  if (!n.loc) throw new Error("Missing syntax location");
  return {
    line: n.loc.start.line,
    column: n.loc.start.column + 1,
    endLine: n.loc.end.line,
    endColumn: n.loc.end.column + 1,
  };
}
export function nameOf(n: Node | undefined | null): string {
  if (n?.type === "Identifier" || n?.type === "JSXIdentifier") return n.name;
  if (n?.type === "AssignmentPattern") return nameOf(n.left);
  if (n?.type === "RestElement") return nameOf(n.argument);
  if (n?.type === "TSParameterProperty") return nameOf(n.parameter);
  return "";
}
export function isFunctionNode(node: Node) {
  return (
    node.type === "FunctionDeclaration" ||
    node.type === "FunctionExpression" ||
    node.type === "ArrowFunctionExpression" ||
    node.type === "ClassMethod" ||
    node.type === "ObjectMethod" ||
    node.type === "ClassPrivateMethod"
  );
}
export function enclosingFunction(parents: readonly Node[]) {
  for (let i = parents.length - 1; i >= 0; i--) {
    const node = parents[i];
    if (isFunctionNode(node))
      return {
        node,
        holder:
          parents[i - 1]?.type === "VariableDeclarator" ? parents[i - 1] : node,
      };
  }
}
export function bindings(pattern: Node): string[] {
  if (pattern.type === "RestElement") return bindings(pattern.argument);
  if (pattern.type === "AssignmentPattern") return bindings(pattern.left);
  if (pattern.type === "TSParameterProperty")
    return bindings(pattern.parameter);
  if (
    pattern.type === "TSAsExpression" ||
    pattern.type === "TSNonNullExpression" ||
    pattern.type === "TSTypeAssertion" ||
    pattern.type === "ParenthesizedExpression"
  )
    return bindings(pattern.expression);
  if (pattern.type === "ObjectPattern")
    return pattern.properties.flatMap((prop) =>
      bindings(prop.type === "RestElement" ? prop.argument : prop.value),
    );
  if (pattern.type === "ArrayPattern")
    return pattern.elements.flatMap((item) => (item ? bindings(item) : []));
  return [nameOf(pattern)];
}
const locals = new WeakMap<Node, Set<string>>();
export function shadowKind(name: string, parents: readonly Node[]) {
  for (let i = parents.length - 1; i >= 0; i--) {
    const frame = parents[i];
    if (
      isFunctionNode(frame) &&
      frame.params.some((p) => bindings(p).includes(name))
    )
      return "parameter";
    if (
      frame.type === "CatchClause" &&
      frame.param &&
      bindings(frame.param).includes(name)
    )
      return "parameter";
    if (frame.type === "BlockStatement") {
      let names = locals.get(frame);
      if (!names) {
        names = new Set<string>();
        for (const decl of frame.body) {
          if (decl.type === "VariableDeclaration")
            for (const d of decl.declarations)
              for (const k of bindings(d.id)) names.add(k);
          if (
            decl.type === "FunctionDeclaration" ||
            decl.type === "ClassDeclaration"
          )
            names.add(nameOf(decl.id));
        }
        locals.set(frame, names);
      }
      if (names.has(name)) return "local";
    }
  }
}
