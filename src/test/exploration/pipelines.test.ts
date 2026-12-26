import { expect, it } from "vitest";
import { computeGraphLayout, layouts, type NodePosition } from "../../core/graph/layoutEngine";
import { reserveLanes } from "../../core/graph/layouts/wiring";
import { pipes, pipeRoute, type Wire, type Pipe } from "../../core/graph/routing/pipelines";
import { snapToLane } from "../../core/graph/routing/placement";
import type { FileNode, LayoutMode, RelationshipEdge } from "../../core/contracts/types";
import { extent, fitBounds } from "../../features/graph-explorer/scale/camera";

// Convert the painted stem and each branch into independent axis intervals.
// Compare at SVG output precision so a sub-pixel rounding collision fails too.
function overlaps(routes: Pipe[]) {
  const groups = new Map<string, [number, number][]>();
  function record(a: NodePosition, b: NodePosition) {
    const across = a.y === b.y;
    if (!across && a.x !== b.x) throw Error("Diagonal segment");
    const pos = across ? "y" : "x",
      span = across ? "x" : "y";
    const key = pos + Math.round(a[pos] * 100);
    const spans = groups.get(key) ?? [];
    if (a[span] !== b[span]) spans.push([Math.min(a[span], b[span]), Math.max(a[span], b[span])]);
    groups.set(key, spans);
  }
  for (const r of routes) {
    const [a, b, c] = r.points;
    if (r.stem && r.owner) {
      record(a, b);
      record({ x: b.x, y: r.stem[0] }, { x: b.x, y: r.stem[1] });
    }
    for (let i = r.fork ? (b.x === c.x ? 3 : 2) : 1; i < r.points.length; i++)
      record(r.points[i - 1], r.points[i]);
  }
  let n = 0;
  for (const spans of groups.values()) {
    spans.sort(([a], [b]) => a - b);
    for (let i = 1; i < spans.length; i++) if (spans[i][0] < spans[i - 1][1] - 0.001) n++;
  }
  return n;
}
function topology(count: number) {
  const files = Array.from(
    { length: count },
    (_, i) =>
      ({
        id: String(i),
        directory: "part" + Math.floor(i / 22),
        metrics: { centralityScore: i % 7 },
      }) as FileNode,
  );
  const links: Wire[] = [];
  for (let i = 0; i < count; i++)
    for (const j of [1, 8, 23, 91]) {
      if (links.length >= Math.round(count * 3.36)) break;
      links.push({ id: String(links.length), source: String(i), target: String((i + j) % count) });
    }
  return { files, links };
}
it.each(Object.keys(layouts) as LayoutMode[])(
  "%s separates 5040 directed paths on 1500 files",
  (mode) => {
    const { files, links } = topology(1500);
    const layout = reserveLanes(
      computeGraphLayout(files, links as RelationshipEdge[], mode),
      mode,
      1,
    );
    const cards = files.map(({ id }) => ({ id, ...layout.positions[id], width: 236, height: 54 }));
    const routes = pipes(cards, links);
    expect(routes).toHaveLength(5040);
    expect(new Set(routes.map((r) => r.id)).size).toBe(5040);
    expect(new Set(cards.map((c) => c.x + ":" + c.y)).size).toBe(cards.length);
    expect(overlaps(routes)).toBe(0);
    const bounds = extent(layout, {});
    const { x, y, zoom } = fitBounds(bounds, 940, 620);
    expect(x + zoom * bounds.left).toBeGreaterThan(0);
    expect(y + zoom * bounds.top).toBeGreaterThan(0);
    expect(x + zoom * (bounds.left + bounds.width)).toBeLessThan(940);
    expect(y + zoom * (bounds.top + bounds.height)).toBeLessThan(620);
  },
);
it("uses one outgoing stem, distinct destinations, clear bends and visible junctions", () => {
  const { files, links } = topology(180);
  links.push({ id: "loop", source: "0", target: "0" });
  const cards = files.map(({ id }, i) => ({
    id,
    x: (i % 15) * 392,
    y: Math.floor(i / 15) * 180,
    width: 236,
    height: 95,
  }));
  const routes = pipes(cards, links);
  const bundle = routes.filter((p) => p.points[0].x === 236 && p.points[0].y === 47.5);
  expect(bundle).toHaveLength(5);
  expect(bundle.filter((p) => pipeRoute(p).stem)).toHaveLength(1);
  expect(new Set(bundle.map((p) => pipeRoute(p).junction?.y)).size).toBe(5);
  expect(overlaps(routes)).toBe(0);
  let min = Infinity;
  for (const route of routes) {
    const a = route.points;
    for (let i = 1; i < a.length; i++) {
      const { x, y } = a[i],
        b = a[i - 1];
      for (const c of cards) {
        if (i === 1 && c.x + 236 === b.x && c.y + 47.5 === b.y) continue;
        if (i === a.length - 1 && c.x === x && y > c.y && y < c.y + 95) continue;
        min = Math.min(
          min,
          Math.max(
            0,
            Math.min(x, b.x) - c.x - 236,
            c.x - Math.max(x, b.x),
            Math.min(y, b.y) - c.y - 95,
            c.y - Math.max(y, b.y),
          ),
        );
      }
    }
  }
  expect(min).toBeGreaterThanOrEqual(30.99);
});
it("uses a vacant lane when a large card is dropped on another file", () => {
  const base = {
    ...Object.fromEntries(Array.from({ length: 200 }, (_, i) => [i, { x: i * 486, y: 456 }])),
    first: { x: 0, y: 0 },
    other: { x: 486, y: 0 },
  };
  const pos = snapToLane("first", base.other, base, {}, 1, "hierarchical");
  expect(pos).not.toEqual(base.other);
  expect(pos.x % 486).toBe(0);
  expect(Math.abs(pos.y % 228)).toBe(0);
});
it("can display a compact trace marker on a short branch", () => {
  const cards = [
    { id: "a", x: 0, y: 0, width: 236, height: 95 },
    { id: "b", x: 392, y: 0, width: 236, height: 95 },
    { id: "c", x: 392, y: 180, width: 236, height: 95 },
  ];
  const routes = pipes(cards, [
    { id: "first", source: "a", target: "b" },
    { id: "second", source: "a", target: "c" },
  ]);
  for (const route of routes) {
    expect(pipeRoute(route, "default", "PATH IMP :1 CYCLE").label).toBeUndefined();
    expect(pipeRoute(route, "default", "PATH").label).toBeDefined();
  }
});
