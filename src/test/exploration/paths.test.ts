import { expect, it } from "vitest";
import { project } from "../languages/project";
import { findShortestDependencyPath as trace } from "../../core/graph/pathFinder";
it("traces allowed links in both directions, terminates on cycles and distinguishes zero hops", async () => {
  const { edges: e } = await project({
    "a.ts": "import './b';import('./c')",
    "b.ts": "import './c'",
    "c.ts": "import './a'",
    "z.ts": "",
  });
  expect(trace("a.ts", "c.ts", e).steps).toHaveLength(1);
  expect(trace("a.ts", "c.ts", e, "directed", ["import"]).nodeIds).toEqual([
    "a.ts",
    "b.ts",
    "c.ts",
  ]);
  expect(trace("c.ts", "a.ts", e, "reverse", ["dynamic-import"]).steps[0].direction).toBe(
    "reverse",
  );
  expect(trace("b.ts", "a.ts", e, "undirected").steps[0].direction).toBe("reverse");
  expect(trace("a.ts", "z.ts", e).found).toBe(false);
  expect(trace("a.ts", "c.ts", e, "directed", []).found).toBe(false);
  expect(trace("a.ts", "a.ts", e).steps).toEqual([]);
});
