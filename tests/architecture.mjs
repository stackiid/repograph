// Combine runtime imports with the original TypeScript imports and re-exports.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import assert from "node:assert/strict";

const graph = new Map();
for (const entry of readdirSync("src", { recursive: true })) {
  const file = path.posix.join("src", entry.replaceAll("\\", "/"));
  if (!/\.tsx?$/.test(file) || file.startsWith("src/test/")) continue;
  const source = readFileSync(file, "utf8");
  const code = ts.transpileModule(source, {
    fileName: file,
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  const deps = new Set();
  const imports = new Set(
    ts.preProcessFile(code, true, true).importedFiles.map((item) => item.fileName),
  );
  const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest);
  for (const item of parsed.statements) {
    if (
      (ts.isImportDeclaration(item) || ts.isExportDeclaration(item)) &&
      item.moduleSpecifier &&
      ts.isStringLiteral(item.moduleSpecifier)
    ) {
      imports.add(item.moduleSpecifier.text);
    }
  }
  for (const fileName of imports) {
    const spec = fileName.split("?")[0];
    if (file.startsWith("src/core/")) assert(!/^(react|react-dom|@xyflow)(\/|$)/.test(spec), file);
    if (!/^(@\/|\.)/.test(spec) || spec.endsWith(".css")) continue;
    const stem = spec.startsWith("@/")
      ? "src/" + spec.slice(2)
      : path.posix.join(path.posix.dirname(file), spec);
    const dep = (stem.endsWith(".json") ? [""] : [".ts", ".tsx", "/index.ts", "/index.tsx"])
      .map((s) => stem + s)
      .find((f) => existsSync(f));
    assert(dep, file + " could not resolve " + spec);
    if (file.startsWith("src/core/")) assert(dep.startsWith("src/core/"), file + " -> " + dep);
    if (file.startsWith("src/workers/"))
      assert(/^src\/(core|workers)\//.test(dep), file + " -> " + dep);
    if (file.startsWith("src/features/")) assert(!dep.startsWith("src/app/"), file + " -> " + dep);
    if (dep.endsWith(".json")) {
      JSON.parse(readFileSync(dep, "utf8"));
      graph.set(dep, new Set());
    }
    deps.add(dep);
  }
  graph.set(file, deps);
}
const visiting = new Set(),
  done = new Set();
function check(file) {
  if (done.has(file)) return;
  assert(!visiting.has(file), [...visiting, file].join(" -> "));
  visiting.add(file);
  for (const dep of graph.get(file)) check(dep);
  visiting.delete(file);
  done.add(file);
}
for (const file of graph.keys()) check(file);
console.log(
  "PASS",
  done.size,
  "production modules, no static import cycles or boundary violations (including types)",
);
