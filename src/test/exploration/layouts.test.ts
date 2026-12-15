import { expect, it } from "vitest";
import { computeGraphLayout, layouts } from "../../core/graph/layoutEngine";
import { project } from "../languages/project";
import type { LayoutMode } from "../../core/contracts/types";
const fixture = () =>
  project({
    "app/main.ts": "import './v';import '../lib/x'",
    "app/v.ts": "import './main';import '../lib/x'",
    "lib/x.ts": "import './x'",
    "loose.ts": "",
    "y.ts": "import './z'",
    "z.ts": "",
  });
it.each(Object.keys(layouts) as LayoutMode[])(
  "%s positions every ID without overlap, preserves all edges and is order independent",
  async (mode) => {
    const g = await fixture();
    const before = JSON.stringify(g),
      a = computeGraphLayout(g.nodes, g.edges, mode),
      b = computeGraphLayout([...g.nodes].reverse(), [...g.edges].reverse(), mode);
    expect(a).toEqual(b);
    expect(Object.keys(a.positions).sort()).toEqual(g.nodes.map((n) => n.id).sort());
    const pts = Object.values(a.positions);
    pts.forEach((p, i) => {
      for (const q of pts.slice(i + 1))
        expect(Math.abs(p.x - q.x) >= 236 || Math.abs(p.y - q.y) >= 110).toBe(true);
    });
    expect(JSON.stringify(g)).toEqual(before);
    expect(computeGraphLayout([], [], mode)).toEqual({ positions: {}, clusters: [] });
  },
);
it("keeps long chains iterative and geometry finite in every layout", async () => {
  const g = await fixture();
  const nodes = Array.from({ length: 5000 }, (_, i) => ({ ...g.nodes[0], id: String(i) }));
  const edges = nodes.slice(1).map((n, i) => ({ ...g.edges[0], source: String(i), target: n.id }));
  for (const mode of Object.keys(layouts) as LayoutMode[]) {
    const layout = computeGraphLayout(nodes, edges, mode, 1.3);
    expect(Object.values(layout.positions).filter((p) => Number.isFinite(p.x + p.y))).toHaveLength(
      5000,
    );
  }
});

it("measures layout-only time on deterministic 800-file fan-out graphs", async () => {
  const g = await fixture();
  const nodes = Array.from({ length: 800 }, (_, i) => ({
    ...g.nodes[0],
    directory: "d" + Math.floor(i / 20),
    id: String(i),
  }));
  const edges = nodes
    .slice(20)
    .flatMap((n, i) =>
      [i, i + 1].map((j) => ({
        ...g.edges[0],
        id: j + "-" + n.id,
        source: n.id,
        target: String(j),
      })),
    );
  for (const mode of Object.keys(layouts) as LayoutMode[]) {
    const samples: number[] = [];
    for (let i = 0; i < 4; i++) {
      const start = performance.now(),
        l = computeGraphLayout(nodes, edges, mode);
      if (i > 0) samples.push(Number((performance.now() - start).toFixed(3)));
      expect(Object.keys(l.positions)).toHaveLength(800);
    }
    if (process.env.REPOGRAPH_BENCHMARK) console.log(mode, samples);
  }
});
