import { it, expect } from "vitest";
import { project } from "../languages/project";
import { filterProjectGraphView } from "../../core/graph/filterProjectGraphView";
import { automaticFolders, renderPolicy } from "../../features/graph-explorer/renderPolicy";
import { defaultAppearance as a, readAppearance } from "../../features/settings/appearance";
import { createInitialFilterState } from "../../features/graph-explorer/defaultFilters";
import { buildEdges } from "../../features/graph-explorer/buildEdges";
import { describeNode } from "../../features/graph-explorer/FileGraphNode";
import { computeGraphLayout } from "../../core/graph/layoutEngine";
it("sets measured defaults at both the file and link boundaries", () => {
  expect(renderPolicy(40, 40, a).labels).toBe(true);
  expect(renderPolicy(40, 41, a).labels).toBe(false);
  expect(renderPolicy(99, 159, a).compact).toBe(false);
  expect(renderPolicy(100, 159, a).compact).toBe(true);
  expect(renderPolicy(99, 160, a).cull).toBe(true);
  expect(renderPolicy(399, 759, a).overview).toBe(false);
  expect(renderPolicy(400, 759, a).overview).toBe(true);
  expect(renderPolicy(399, 760, a).overview).toBe(true);
  expect(renderPolicy(800, 900, { ...a, detail: "full", labels: "all" })).toEqual({
    compact: false,
    cull: true,
    labels: true,
    overview: false,
  });
});
it("folds a shared root by branch and preserves every record in all detail modes", async () => {
  const sources = Object.fromEntries(
    Array.from({ length: 400 }, (_, i) => [
      "src/part" + Math.floor(i / 20) + "/f" + i + ".ts",
      i ? "import '../part" + Math.floor((i - 1) / 20) + "/f" + (i - 1) + "'" : "",
    ]),
  );
  const g = await project(sources),
    f = createInitialFilterState(),
    snap = structuredClone(g);
  expect(g.edges.length).toBe(399);
  for (const detail of ["auto", "compact", "full"] as const) {
    const filter = automaticFolders(g, f, { ...a, detail }, false);
    const v = filterProjectGraphView(g, filter);
    expect(v.nodes.length).toBe(detail === "auto" ? 20 : 400);
    expect(v.files).toEqual(snap.nodes);
    expect(v.links).toEqual(snap.edges);
    expect(
      v.edges.length + [...v.groups.values()].reduce((sum, g) => sum + g.internal.length, 0),
    ).toBe(399);
  }
  expect(automaticFolders(g, f, a, true)).toBe(f);
  expect(automaticFolders(g, { ...f, searchQuery: "f1" }, a, false).collapsedDirectories).toEqual(
    [],
  );
  expect(automaticFolders(g, { ...f, autoGroup: false }, a, false).collapsedDirectories).toEqual(
    [],
  );
  expect(g).toEqual(snap);
});
it("rejects unknown preferences while retaining supported values and spacing", async () => {
  expect(readAppearance({ style: "constructor", labels: "all", spacing: 9, detail: null })).toEqual(
    { ...a, labels: "all" },
  );
  const { nodes: n, edges: e } = await project({ "a.ts": "import './b'", "b.ts": "" });
  const x = computeGraphLayout(n, e, "hierarchical").positions;
  const y = computeGraphLayout(n, e, "hierarchical", 1.5).positions;
  expect(y["b.ts"].x).toBe(1.5 * x["b.ts"].x);
});
it("represents visual states as labels with motion disabled and does not alter edges", async () => {
  const g = await project({ "a.ts": "import './b'", "b.ts": "import './a'" });
  const v = filterProjectGraphView(g, createInitialFilterState()),
    edge = v.edges[0],
    path = new Set([edge.id]);
  const edges = buildEdges(v, null, null, path, true, true, false, "straight");
  expect(edges[0].animated).toBe(false);
  expect(edges[0].label).toContain("PATH");
  expect(edges[0].ariaLabel).toContain("CYCLE");
  expect(edges[0].type).toBe("straight");
  expect(edges.map((e) => e.id)).toEqual(g.edges.map((e) => e.id));
  const { tags } = describeNode({
    file: g.nodes[0],
    isSelected: true,
    neighborRole: "both",
    pathStepIndex: 2,
    isDimmed: false,
    compact: true,
    outline: true,
    pinned: true,
  });
  for (const key of ["IN+OUT", "SEL", "PIN", "#2", "CYCLE"]) expect(tags).toContain(key);
});
