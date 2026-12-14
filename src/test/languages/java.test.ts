import { it, expect } from "vitest";
import { project } from "./project";
it("matches declared Java packages, static members and scoped methods", async () => {
  const g = await project({
    "app/Job.java":
      "package app; import tools.Calc; import static tools.Calc.sum; public class Job { public int run(int x){return Calc.sum(x,1);} }",
    "unusual/Calc.java":
      "package tools; public class Calc { public static int sum(int x, int y){return x+y;} } interface Task {} enum State { NEW }",
  });
  expect(g.edges[0]).toMatchObject({ source: "app/Job.java", target: "unusual/Calc.java" });
  expect(g.nodes[1].symbols.map((s) => s.kind)).toEqual(["class", "method", "interface", "enum"]);
  expect(g.nodes[0].symbols[1]).toMatchObject({ scope: "Job", name: "run", parameters: ["x"] });
  expect(g.edges[0].evidence.filter((e) => e.kind === "import")).toHaveLength(2);
});
it("keeps wildcards, repeated declarations, missing classes and broken Java explicit", async () => {
  const g = await project({
    "Job.java":
      'import a.M; import a.Missing; import b.*; import java.io.File; class Job {String s="import a.Fake;";}',
    "one/M.java": "package a; class M {}",
    "two/M.java": "package a; class M {}",
    "Bad.java": "class Bad { void f( {",
  });
  expect(g.summary.parseErrorCount).toBe(1);
  expect(g.unresolvedImports.map((i) => i.reason)).toEqual([
    "ambiguous-target",
    "missing-local-target",
    "unsupported-export",
    "external-package",
  ]);
  expect(g.edges).toHaveLength(0);
});

it("indexes record names and identifies constructors by their enclosing class", async () => {
  const g = await project({
    "Item.java":
      "package api; public record Item(String label) {} class Box { public Box(int size){} }",
  });
  expect(g.summary.parseErrorCount).toBe(0);
  expect(g.nodes[0].symbols).toContainEqual(
    expect.objectContaining({ name: "Item", kind: "type", exported: true }),
  );
  expect(g.nodes[0].symbols).toContainEqual(
    expect.objectContaining({ name: "Box", kind: "method", scope: "Box", parameters: ["size"] }),
  );
});
