import { it, expect } from "vitest";
import { project } from "../languages/project";
import { testConvention } from "../../core/testing/conventions";
import { testRelationships } from "../../core/testing/relationships";
it("maps names across supported languages and preserves evidence for direct imports", async () => {
  const g = await project({
    "math.ts": "export function sum(){}",
    "__tests__/math.ts": "import '../math'",
    "renamed.spec.ts": "import './math'",
    "math.test.ts": "export const testFlag=true",
    "calc.py": "def f():pass",
    "tests/test_calc.py": "pass",
    "lib.go": "package main",
    "lib_test.go": "package main",
    "Main.java": "class Main{}",
    "MainTest.java": "class MainTest{}",
  });
  const m = testRelationships(g.nodes, g.edges);
  expect(m.bySource.get("math.ts")).toHaveLength(3);
  expect(m.byTest.get("renamed.spec.ts")?.[0].line).toBe(1);
  for (const name of ["calc.py", "lib.go", "Main.java"]) {
    expect(m.bySource.get(name)?.[0].confidence).toBe("inferred");
    expect(g.nodes.find((f) => f.id === name)?.metrics.relatedTestIds).toHaveLength(1);
  }
  expect(m.byTest.get("__tests__/math.ts")).toHaveLength(1);
});
it("does not match decoys, unrelated duplicate names, generic stems or similarly named non-tests", async () => {
  for (const p of [
    "Contest.java",
    "WidgetTestData.java",
    "src/test_helper.txt",
    "__tests__/README.md",
    "__tests__/index.d.ts",
    "__tests__/fixtures/a.ts",
    "latest.go",
    "testimonials.py",
    "src/spec.ts",
    "foo.spec.ts.bak",
  ])
    expect(testConvention(p)).toBe("");
  const g = await project({
    "a/user.ts": "",
    "b/user.ts": "",
    "tests/user.spec.ts": "",
    "a/index.ts": "",
    "tests/index.test.ts": "",
    "__tests__/setup.ts": "",
  });
  const m = testRelationships(g.nodes, g.edges);
  expect(m.ambiguous.has("tests/user.spec.ts")).toBe(true);
  expect(m.bySource.size).toBe(0);
});
it("prefers explicit imports over conflicting nearby filenames", async () => {
  const g = await project({
    "a/item.ts": "",
    "b/item.ts": "",
    "a/item.spec.ts": "import '../b/item'",
  });
  expect(
    testRelationships(g.nodes, g.edges)
      .byTest.get("a/item.spec.ts")
      ?.map((x) => x.source),
  ).toEqual(["b/item.ts"]);
});
