// RepoGraph's TypeScript AST lint rules run without executing application files.
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import ts from "typescript";
function lint(name, code) {
  const source = ts.createSourceFile(name, code, ts.ScriptTarget.Latest, true);
  const issues = [];
  function check(node) {
    const report = (rule) =>
      issues.push(
        name +
          ":" +
          (source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1) +
          " " +
          rule,
      );
    if (node.kind === ts.SyntaxKind.DebuggerStatement) report("no-debugger");
    if (node.kind === ts.SyntaxKind.AnyKeyword) report("no-explicit-any");
    if (ts.isCallExpression(node) || ts.isNewExpression(node)) {
      if (ts.isIdentifier(node.expression) && ["eval", "Function"].includes(node.expression.text))
        report("no-dynamic-execution");
      if (
        ts.isPropertyAccessExpression(node.expression) &&
        node.expression.expression.getText(source) === "console" &&
        !name.startsWith("src/test/")
      )
        report("no-console-in-product");
    }
    if (ts.isJsxAttribute(node) && node.name.getText(source) === "dangerouslySetInnerHTML")
      report("no-untrusted-html");
    if (
      ts.isBinaryExpression(node) &&
      [ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken].includes(
        node.operatorToken.kind,
      ) &&
      node.right.kind !== ts.SyntaxKind.NullKeyword &&
      node.left.kind !== ts.SyntaxKind.NullKeyword
    )
      report("strict-equality");
    ts.forEachChild(node, check);
  }
  check(source);
  return issues;
}
assert.equal(
  lint(
    "fixture.tsx",
    'debugger;const a:any=eval("0");console.log(a == 0);const x=<p dangerouslySetInnerHTML={a}/>',
  ).length,
  6,
);
const files = [
  "vite.config.ts",
  ...readdirSync("src", { recursive: true })
    .filter((f) => /\.[jt]sx?$/.test(f))
    .map((f) => "src/" + f.replaceAll("\\", "/")),
];
const errors = files.flatMap((f) => lint(f, readFileSync(f, "utf8")));
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else console.log("PASS six AST lint rules across", files.length, "files");
