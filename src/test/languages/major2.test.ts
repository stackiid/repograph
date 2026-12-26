import { expect, it } from "vitest";
import { project } from "./project";
import { samples } from "./samples";
import { profiles } from "../../core/languages/catalog";
import { adapterFor } from "../../core/parsers/adapterRegistry";
import { validateGraph } from "../../core/contracts/validateGraph";
import { colorRows } from "../../features/source-viewer/syntax";
import { ParserSession } from "../../core/analysis/incremental/parserSession";
const mixed: Record<string, string> = {};
for (const [id, entry, code, lib, source, symbol, extra] of samples) {
  const files = { [entry]: code, [lib]: source, ...extra };
  for (const [key, value] of Object.entries(files)) mixed[id + "/" + key] = value;
  it("links and highlights a standalone " + id + " project", async () => {
    const graph = await project(files);
    expect(
      graph.nodes.filter((n) => n.analysisStatus === "analyzed" && n.language === id),
    ).toHaveLength(2);
    expect(graph.nodes.find((n) => n.path === lib)?.symbols.map((s) => s.name)).toContain(symbol);
    expect(graph.edges.map((e) => [e.source, e.target])).toEqual([[entry, lib]]);
    expect(graph.edges[0].evidence[0].line).toBeGreaterThan(0);
    expect(graph.edges[0].evidence[0].codeSnippet.length).toBeGreaterThan(0);
    const parts = colorRows(source.split("\n"), id);
    expect(parts.map((row) => row.map((p) => p.text).join("")).join("\n")).toBe(source);
    expect(parts.flat().some((p) => p.kind !== "plain")).toBe(true);
    validateGraph(graph);
  });
}
it("loads every registered analyzer, in order, with a distinct icon", () => {
  expect(profiles.map((p) => p.id)).toEqual(samples.map((s) => s[0]));
  expect(new Set(profiles.map((p) => p.badge)).size).toBe(samples.length);
  for (const p of profiles) expect(adapterFor(p.id)).toBeDefined();
});
it("keeps every language separate in one archive, including cached re-analysis", async () => {
  const session = new ParserSession();
  const graph = await project(mixed, { parserSession: session });
  validateGraph(JSON.parse(JSON.stringify(graph)));
  for (const [id, entry, , lib] of samples) {
    expect(graph.summary.languageBreakdown[id]).toBe(2);
    expect(
      graph.edges.filter((e) => e.source === id + "/" + entry).map((e) => e.target),
      id,
    ).toEqual([id + "/" + lib]);
  }
  expect(graph.edges).toHaveLength(samples.length);
  const second = await project(mixed, { parserSession: session });
  expect(session.stats.reused).toBe(samples.length * 2);
  expect(second.edges).toEqual(graph.edges);
});
it("skips comments and strings, reports broken statements and refuses to guess", async () => {
  const g = await project({
    "foo.sql": "SELECT * FROM orders; -- FROM other\nSELECT 'FROM other';",
    "a.sql": "create table orders (x int);",
    "b.sql": "create table orders (x int);",
    "other.sql": "create table other (x int);",
    "run.sh": "# source file.sh\necho 'source file.sh'\nsource $file\nsource '",
    "file.sh": "echo ok",
  });
  expect(g.edges).toHaveLength(0);
  expect(g.unresolvedImports.map((m) => m.reason)).toContain("ambiguous-target");
  expect(g.unresolvedImports.map((m) => m.reason)).toContain("dynamic-expression");
  expect(g.diagnostics.some((d) => d.stage === "parser")).toBe(true);
});

it("isolates common basenames while allowing shared C headers and project-root GDScript", async () => {
  const graph = await project({
    "src/main.cpp": '#include "shared.h"\n/* #include "missing.h" */',
    "include/shared.h": "int add(int x, int y);",
    "fx/project.godot": "config_version=5",
    "fx/src/main.gd": 'const Job=preload("res://shared.gd")',
    "fx/shared.gd": "class_name Shared",
    "shared.gd": "class_name Wrong",
    "jobs/boot": "#!/usr/bin/env bash\n. ./shared.sh",
    "jobs/shared.sh": "run() { echo ok; }",
    "shared.sh": "run() { echo nope; }",
  });
  expect(graph.edges.map((e) => [e.source, e.target]).sort()).toEqual([
    ["fx/src/main.gd", "fx/shared.gd"],
    ["jobs/boot", "jobs/shared.sh"],
    ["src/main.cpp", "include/shared.h"],
  ]);
  expect(graph.unresolvedImports).toHaveLength(0);
});
it("reports cycles and recovers from malformed files", async () => {
  const graph = await project({
    "a.rb": "require_relative 'b'",
    "b.rb": "require_relative 'a'",
    "oops.php": "<?php /*",
  });
  expect(graph.cycles).toHaveLength(1);
  expect(graph.diagnostics.some((d) => d.filePath === "oops.php" && d.stage === "parser")).toBe(
    true,
  );
});
it("links explicit shell invocations to the correct interpreter without executing files", async () => {
  const g = await project({
    "start.sh":
      "python3 ./jobs/process.py\nnode ./jobs/process.py\n# ruby ./jobs/process.rb\nnode ./index.js",
    "jobs/process.py": "print(42)",
    "jobs/process.rb": "puts 42",
    "index.js": "export const x = 0",
  });
  expect(g.edges.map((e) => e.target).sort()).toEqual(["index.js", "jobs/process.py"]);
  expect(g.edges.every((e) => e.confidence === "inferred")).toBe(true);
  expect(g.unresolvedImports).toHaveLength(1);
});
it("links unique function calls only across resolved imports", async () => {
  const g = await project({
    "entry.dart": "import 'tool.dart';\nvoid main() { compute(); }",
    "tool.dart": "int compute() => 1;",
    "other.dart": "int compute() => 2;",
  });
  expect(g.edges[0].kinds).toContain("call-reference");
  expect(g.references?.find((r) => r.name === "compute")?.targetId).toContain("tool.dart");
  const ambiguous = await project({
    "entry.dart": "import 'tool.dart'; import 'other.dart';\nvoid main() { compute(); }",
    "tool.dart": "int compute() => 1;",
    "other.dart": "int compute() => 2;",
  });
  expect(ambiguous.edges.some((e) => e.kinds.includes("call-reference"))).toBe(false);
});
