import ts from "typescript";
import fs from "node:fs";
import assert from "node:assert/strict";
const { files, expected } = JSON.parse(
  fs.readFileSync(new URL("./replay.json", import.meta.url)),
);
const options = {
  noLib: true,
  noResolve: true,
  target: ts.ScriptTarget.Latest,
};
const host = ts.createCompilerHost(options);
host.getSourceFile = (file) =>
  Object.hasOwn(files, file)
    ? ts.createSourceFile(file, files[file], options.target, true)
    : undefined;
const p = ts.createProgram(Object.keys(files), options, host),
  checker = p.getTypeChecker();
function origin(n, cursor, depth = 0) {
  if (depth > 8) return false;
  const ns = ts.isPropertyAccessExpression(n) && n.name.text === "net";
  const d = checker.getSymbolAtLocation(ns ? n.expression : n)?.declarations;
  if (!d || d.length !== 1) return false;
  const [v] = d;
  if (ns)
    return (
      ts.isNamespaceImport(v) &&
      v.parent.parent.moduleSpecifier.text === "./pricing"
    );
  if (ts.isImportSpecifier(v))
    return (
      (v.propertyName ?? v.name).text === "net" &&
      v.parent.parent.parent.moduleSpecifier.text === "./pricing"
    );
  return !!(
    ts.isVariableDeclaration(v) &&
    v.initializer &&
    v.end <= cursor &&
    v.parent.flags & ts.NodeFlags.Const &&
    origin(v.initializer, v.pos, depth + 1)
  );
}
console.log(
  ts.version,
  "Trusted literals only. No library or resolution, up to eight preceding const aliases. Diagnostics are recorded, including missing ambient types.",
);
for (const [file, lines] of Object.entries(expected)) {
  const f = p.getSourceFile(file),
    found = [];
  function walk(n) {
    if (ts.isCallExpression(n) && origin(n.expression, n.pos)) {
      const pos = f.getLineAndCharacterOfPosition(n.expression.getStart());
      found.push([pos.line + 1, pos.character + 1]);
    }
    ts.forEachChild(n, walk);
  }
  walk(f);
  console.log(
    JSON.stringify({
      file,
      found,
      diagnostics: [
        ...p.getSyntacticDiagnostics(f),
        ...p.getSemanticDiagnostics(f),
      ].map((d) => [d.code, d.start]),
    }),
  );
  assert.deepEqual(
    found.map((x) => x[0]),
    lines,
  );
}
