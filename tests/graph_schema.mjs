// Generate a portable structural contract from the same interfaces used by the app.
import ts from "typescript";
import { writeFileSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
const file = "src/core/contracts/project.ts";
const program = ts.createProgram([file], {
  strict: true,
  skipLibCheck: true,
  target: ts.ScriptTarget.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  module: ts.ModuleKind.ESNext,
});
const checker = program.getTypeChecker();
const root = program
  .getSourceFile(file)
  .statements.find((n) => ts.isInterfaceDeclaration(n) && n.name.text === "ProjectGraph");
const defs = {};
function schema(type) {
  const f = ts.TypeFlags;
  if (type.flags & f.Boolean) return { type: "boolean" };
  if (type.isUnion()) {
    const types = type.types.filter((t) => !(t.flags & f.Undefined));
    if (types.length === 1) return schema(types[0]);
    if (types.every((t) => t.isStringLiteral()))
      return { type: "string", enum: types.map((t) => t.value).sort() };
    if (types.every((t) => t.flags & f.BooleanLiteral)) return { type: "boolean" };
    return { anyOf: types.map(schema) };
  }
  if (type.flags & f.Null) return { type: "null" };
  if (type.isStringLiteral() || type.isNumberLiteral()) return { const: type.value };
  if (type.flags & f.BooleanLiteral) return { const: checker.typeToString(type) === "true" };
  if (type.flags & f.Number) return { type: "number", minimum: 0 };
  if (type.flags & f.String) return { type: "string" };
  if (checker.isArrayType(type))
    return { type: "array", items: schema(type.getNumberIndexType()), maxItems: 200000 };
  if (type.getStringIndexType())
    return {
      type: "object",
      additionalProperties: schema(type.getStringIndexType()),
      propertyNames: { not: { const: "__proto__" } },
    };
  const name = type.getSymbol()?.name;
  if (!name) throw Error(checker.typeToString(type));
  const inline = name.startsWith("__");
  if (inline) return object(type);
  if (!defs[name]) defs[name] = object(type);
  return { $ref: "#/$defs/" + name };
}
function object(type) {
  const properties = {},
    required = [];
  for (const sym of type.getProperties()) {
    const key = sym.name;
    const rule = schema(checker.getTypeOfSymbolAtLocation(sym, root));
    if (key === "technologies") rule.maxItems = 4096;
    if (key === "nodes") rule.maxItems = 20000;
    if (key === "kinds") rule.maxItems = 6;
    if (key === "ignoredDirectories") rule.maxItems = 512;
    properties[key] = rule;
    if (!(sym.flags & ts.SymbolFlags.Optional)) required.push(key);
  }
  return { type: "object", additionalProperties: false, properties, required };
}
const graph = schema(checker.getTypeAtLocation(root));
const doc = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  title: "RepoGraph project 1.6.0",
  description:
    "Structural contract. Apply the runtime validator for canonical paths, numeric limits, graph identities, source and evidence constraints.",
  ...graph,
  $defs: defs,
};
const bundle = JSON.parse(readFileSync("docs/contracts/bundle-1.schema.json", "utf8"));
assert(
  bundle.properties.schemaVersion.enum.includes(
    doc.$defs.ProjectGraph.properties.schemaVersion.const,
  ),
  "Bundle schema must accept the current graph version",
);
const output = JSON.stringify(doc, null, 2) + "\n";
const path = "docs/contracts/graph-1.6.0.schema.json";
if (process.argv.includes("--write")) writeFileSync(path, output);
else assert.equal(readFileSync(path, "utf8"), output, "Graph schema has drifted");
console.log("PASS", Object.keys(defs).length, "graph definitions");
