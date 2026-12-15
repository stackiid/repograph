import { it, expect } from "vitest";
import { project } from "../languages/project";
import { createInitialFilterState } from "../../features/graph-explorer/defaultFilters";
import { filterProjectGraphView } from "../../core/graph/filterProjectGraphView";
it("intersects directed hop bounds without modifying the input and restores all files", async () => {
  const g = await project({
    "a.ts": "import './b'",
    "b.ts": "import './c'",
    "c.ts": "import './d'",
    "d.ts": "",
    "z.ts": "",
  });
  const snapshot = structuredClone(g);
  const defaults = createInitialFilterState();
  const view = (focusDirection: typeof defaults.focusDirection, focusDepth = 1) =>
    filterProjectGraphView(g, { ...defaults, focusDirection, focusDepth, focusNodeId: "b.ts" })
      .nodes.map((n) => n.id)
      .sort();
  expect(view("incoming")).toEqual(["a.ts", "b.ts"]);
  expect(view("outgoing")).toEqual(["b.ts", "c.ts"]);
  expect(view("both", 2)).toEqual(["a.ts", "b.ts", "c.ts", "d.ts"]);
  expect(filterProjectGraphView(g, defaults).nodes).toEqual(g.nodes);
  expect(g).toEqual(snapshot);
});
