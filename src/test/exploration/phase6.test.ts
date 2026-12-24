import { expect, it } from "vitest";
import { project } from "../languages/project";
import { revealDelay, revealOrder } from "../../features/graph-explorer/motion/revealOrder";
import { springStep } from "../../features/graph-explorer/motion/useSoftDrag";
import { neighborhood, fromFilter, projectSlice } from "../../features/export/png/scope";
import { buildEdges } from "../../features/graph-explorer/buildEdges";
import { filterProjectGraphView } from "../../core/graph/filterProjectGraphView";
import { createInitialFilterState } from "../../features/graph-explorer/defaultFilters";
const fixture = () =>
  project({
    "main.ts": "import './store'",
    "store.ts": "import './cart'",
    "cart.ts": "import './store'",
    "other.md": "notes",
  });
it("reveals focus and connected files first, visits cycles once and includes isolated files", () => {
  const ranks = revealOrder(
    ["outside", "a", "b", "c"],
    [
      { source: "a", target: "b" },
      { source: "b", target: "a" },
      { source: "a", target: "c" },
    ],
    "b",
  );
  expect([...ranks.keys()]).toEqual(["b", "a", "c", "outside"]);
  expect(revealDelay(5, 6)).toBe(1825);
  expect(revealDelay(799, 800)).toBeCloseTo(5500);
});
it("settles equally across different refresh rates and never overshoots", () => {
  const half = springStep(0, 100, 16);
  expect(springStep(half, 100, 16)).toBeCloseTo(springStep(0, 100, 32));
  expect(springStep(100, 0, 160)).toBeGreaterThanOrEqual(0);
});
it("animates directed links including cycles while reduced motion retains arrowheads", async () => {
  const graph = await fixture();
  const v = filterProjectGraphView(graph, createInitialFilterState());
  const render = (reduce: boolean) =>
    buildEdges(v, null, null, new Set(), false, reduce, true, "default");
  expect(render(false).filter((e) => e.data?.cycle)).toHaveLength(2);
  expect(render(false).map((e) => [e.source, e.target])).toEqual(
    graph.edges.map((e) => [e.source, e.target]),
  );
  expect(render(true).every((e) => !e.data && e.markerEnd)).toBe(true);
});
it("uses the whole graph independently of filters and includes both directions of direct neighbors", async () => {
  const graph = await fixture();
  const filter = graph.nodes.slice(0, 1);
  expect(projectSlice(graph, null, []).files).toEqual(graph.nodes);
  const choice = neighborhood(graph, "store.ts", filter);
  expect(choice.ids).toEqual(new Set(["main.ts", "store.ts", "cart.ts"]));
  expect(projectSlice(graph, choice, []).edges).toHaveLength(3);
  choice.ids.delete("store.ts");
  expect(projectSlice(graph, choice, []).edges).toHaveLength(0);
  expect(graph.edges).toHaveLength(3);
});
it("respects link filters and falls back to visible files when the selected row is a group", async () => {
  const graph = await fixture();
  const choice = neighborhood(graph, "folder", graph.nodes);
  expect(choice).toEqual(fromFilter(graph.nodes));
  expect(projectSlice(graph, choice, graph.edges.slice(0, 1)).edges).toHaveLength(1);
});
