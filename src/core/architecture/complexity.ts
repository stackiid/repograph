import type { Program, Node } from "@babel/types";
import type { FileNode, BranchProfile } from "../contracts/files";
import { visitTree, isFunctionNode } from "../parsers/javascript/visit";

const controls = new Set([
  "IfStatement",
  "ConditionalExpression",
  "ForStatement",
  "ForInStatement",
  "ForOfStatement",
  "WhileStatement",
  "DoWhileStatement",
  "CatchClause",
  "SwitchStatement",
]);
// Each function starts a new nesting scope. Decision counts are file-wide.
export function measureBranches(program: Program): BranchProfile {
  const depth = new WeakMap<Node, number>();
  const lines: number[] = [];
  let nesting = 0;
  visitTree(program, (node, parents) => {
    const parent = parents[parents.length - 1];
    const level =
      (isFunctionNode(node) ? 0 : (depth.get(parent) ?? 0)) + Number(controls.has(node.type));
    depth.set(node, level);
    nesting = Math.max(nesting, level);
    if (
      (controls.has(node.type) && node.type !== "SwitchStatement") ||
      (node.type === "SwitchCase" && node.test !== null) ||
      node.type === "LogicalExpression"
    ) {
      if (node.loc) lines.push(node.loc.start.line);
    }
  });
  return { decisions: lines.length, nesting, lines };
}
export function functionSizes(n: FileNode) {
  return n.symbols
    .flatMap((s) =>
      s.endLine !== undefined && ["component", "hook", "function", "method"].includes(s.kind)
        ? [{ name: s.name, line: s.line, length: s.endLine - s.line + 1 }]
        : [],
    )
    .sort((a, b) => b.length - a.length || a.line - b.line);
}
