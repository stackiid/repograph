import { expect, it } from "vitest";
import { project } from "../languages/project";
import { displaySaved, authorizedSource, forgetOriginals } from "../../core/security/sessionSource";
import { coverageTotals, redactedReport } from "../../core/export/redacted";
import { readSnapshot, serializeProjectSnapshot } from "../../core/export/snapshot";

it("D1-01 keeps previews masked even when reporting is off, including multiple line endings", async () => {
  const marker = "NEVER_IN_A_REVIEW_346";
  const source = [
    "s = '''-----BEGIN " + "PRIVATE KEY-----",
    marker,
    "-----END " + "PRIVATE KEY-----'''",
    "from . import other",
  ].join("\r\n");
  for (const options of [{ scanSecretPatterns: false }, { scanExclusions: ["pkg/"] }]) {
    const g = await project({ "pkg/imports.py": source, "pkg/other.py": "a = 1" }, { options });
    const display = displaySaved(g);
    expect(g.secretFindings).toEqual([]);
    expect(g.edges[0].evidence[0].line).toBe(4);
    expect(JSON.stringify(display)).not.toContain(marker);
    expect((await authorizedSource(display)).sourceContents["pkg/imports.py"]).toEqual(source);
    forgetOriginals();
    expect(JSON.stringify(await authorizedSource(display))).not.toContain(marker);
  }
});

it("D1-03 retains real statement spans, one file pair and mixed roles, and migrates missing fields as unknown", async () => {
  const files = {
    "a.ts": 'import type { A } from "./b";\nimport "./b";\nimport("./b");',
    "b.ts": "export type A=string",
  };
  const graph = await project(files);
  expect(graph.edges).toHaveLength(1);
  expect(graph.edges[0].evidence.map((v) => v.role)).toEqual(["type", "value", "lazy"]);
  const raw = JSON.parse(serializeProjectSnapshot(graph, true));
  raw.edges[0].evidence[0].endColumn = 500;
  expect(() => readSnapshot(JSON.stringify(raw))).toThrow();
  raw.schemaVersion = "1.5.0";
  expect(() => readSnapshot(JSON.stringify(raw))).toThrow();
  for (const v of raw.edges[0].evidence) {
    delete v.endLine;
    delete v.endColumn;
    delete v.role;
  }
  const migrated = readSnapshot(JSON.stringify(raw)).graph;
  expect(coverageTotals(migrated)).toMatchObject({ unknown: 3, type: 0, value: 0, lazy: 0 });
  expect(readSnapshot(serializeProjectSnapshot(migrated, true)).graph).toEqual(migrated);
});

it("D1-03 tracks components and same-stem alternatives only with a matching rule", async () => {
  const graph = await project({
    "tsconfig.json": '{"compilerOptions":{"moduleResolution":"bundler"}}',
    "display.ts": "export {}",
    "display.css": "",
    "samples.ts": "export {}",
    "samples.json": "[]",
    "pages/example.ts": "export {}",
    "pages/example.mjs": "export {}",
    "X.vue": '<script lang="ts">\r\nimport "./display";\r\n</script>',
    "Y.svelte": '<script>\nimport "./samples";\n</script>',
    "ui/Z.astro": '---\nimport "../pages/example";\n---\n<div/>',
  });
  expect(graph.edges.map((e) => e.target).sort()).toEqual([
    "display.ts",
    "pages/example.ts",
    "samples.ts",
  ]);
  for (const e of graph.edges)
    expect(e.evidence[0]).toMatchObject({ line: 2, column: 1, endLine: 2 });
});

it("D1-03 respects exports, module boundaries, Go aliases, and duplicate package roots", async () => {
  const graph = await project({
    "p/package.json": '{"name":"pkg","exports":{"./x":{"import":"./x.ts","require":"./x.cjs"}}}',
    "p/x.ts": "export {}",
    "p/x.cjs": "",
    "p/secret.js": "",
    "demo.ts": 'import "pkg/x";require("pkg/x");import "pkg/secret";',
    "a/src/eco/__init__.py": "from .impl import hi",
    "a/src/eco/impl.py": "hi = 1",
    "b/src/eco/__init__.py": "",
    "client.py": "import eco",
    "app/go.mod": "module example.test/m",
    "app/main.go": 'package main\nimport dep "example.test/m/lib"\nfunc main(){dep.Run()}',
    "app/lib/go.mod": "module example.test/new",
    "app/lib/helper.go": "package lib\nfunc Run(){}",
    "classroom/Student.java": "package classroom; public class Student {}",
    "peer/A.java": "package peer; class A { classroom.Student s; }",
  });
  expect(graph.edges.map((e) => e.target).sort()).toEqual([
    "a/src/eco/impl.py",
    "classroom/Student.java",
    "p/x.cjs",
    "p/x.ts",
  ]);
  expect(graph.unresolvedImports.map((v) => v.reason).sort()).toEqual([
    "ambiguous-target",
    "missing-local-target",
    "unsupported-export",
  ]);
});

it("D1-05 produces a totals-only allowlist and per-report aliases with no imported strings", async () => {
  const graph = await project({
    "private-spot.ts": 'import "./private-db";',
    "private-db.ts": "export {}",
  });
  const totals = JSON.parse(redactedReport(graph));
  expect(Object.keys(totals)).toEqual(["version", "totals"]);
  expect(Object.values(totals.totals).every(Number.isInteger)).toBe(true);
  expect(redactedReport(graph, true)).not.toMatch(/private|Static fixture|\.ts/);
  expect(JSON.parse(redactedReport(graph, true)).routes[0].sort()).toEqual(["F1", "F2"]);
});
