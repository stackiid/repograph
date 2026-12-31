import { expect, it } from "vitest";
import type { FileNode, RelationshipEdge } from "../../core/contracts/types";
import { indexFolders, folderProjection, folderLayout } from "../../core/graph/folderMap";
import { branchRails } from "../../core/graph/routing/branchRails";
import { mapPipes } from "../../core/graph/routing/mapPipes";
import type { Wire } from "../../core/graph/routing/pipelines";
import { corridors, type Card } from "../../core/graph/routing/corridors";
import { computeGraphLayout, layouts, type NodePosition } from "../../core/graph/layoutEngine";
import { reserveLanes } from "../../core/graph/layouts/wiring";
import type { LayoutMode } from "../../core/contracts/types";

// Test every centerline at SVG output precision. Perpendicular crossings
// are legal. Even a short shared port or a line under an opaque card fails.
function verify(cards: Card[], links: Wire[], tree: NodePosition[][] = []) {
  const routes = mapPipes(cards, links);
  expect(routes.map((r) => r.id)).toEqual(links.map((e) => e.id));
  const space = corridors(cards, 0);
  const lanes = new Map<string, [number, number][]>();
  for (const points of [...tree, ...routes.map((r) => r.points)]) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i],
        h = a.y === b.y;
      if (!h && a.x !== b.x) throw Error("Diagonal route");
      if (!space.clear(a.x, a.y, b.x, b.y)) throw Error("Under card: " + JSON.stringify(points));
      const key = (h ? "y" : "x") + Math.round(100 * (h ? a.y : a.x));
      const u = h ? a.x : a.y,
        v = h ? b.x : b.y;
      if (u === v) continue;
      const set = lanes.get(key) ?? [];
      set.push([Math.round(Math.min(u, v) * 100), Math.round(Math.max(u, v) * 100)]);
      lanes.set(key, set);
    }
  }
  for (const [key, set] of lanes) {
    set.sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < set.length; i++)
      if (set[i][0] < set[i - 1][1])
        throw Error("Overlap: " + key + " " + JSON.stringify(set.slice(i - 1, i + 1)));
  }
  return routes;
}
const wire = (i: number, a: string, b: string) => ({ id: String(i), source: a, target: b });
const file = (path: string) =>
  ({
    id: path,
    path,
    name: path.split("/").at(-1),
    directory: path.split("/")[0],
    metrics: { centralityScore: 2 },
  }) as FileNode;
it.each([54, 95])("keeps folded branches off dependencies and cards at height %i", (height) => {
  for (const count of [2, 8, 18, 21, 200, 1500]) {
    const files = Array.from({ length: count }, (_, i) => file("src/file" + i + ".tsx"));
    files.push(file("main.ts"), file("assets/logo.svg"), file("assets/icons/b.png"));
    const index = indexFolders(files);
    const map = folderProjection(index, new Set(["/src", "/assets", "/assets/icons"]), files, []);
    const { positions } = folderLayout(index, map, 1);
    const cards = Object.entries(positions).map(([id, pos]) => ({
      id,
      ...pos,
      width: 236,
      height,
    }));
    const links = files.flatMap(({ id }, i) =>
      [1, 3, 7].map((k, j) => wire(i * 3 + j, id, files[(i + k) % files.length].id)),
    );
    const tree = branchRails(cards, map.branches);
    expect(tree.length).toBeGreaterThanOrEqual(map.branches.length);
    verify(cards, links, tree);
  }
});
it.each(Object.keys(layouts) as LayoutMode[])(
  "avoids file interiors and shared spans on 5040 live %s links",
  (mode) => {
    const files = Array.from({ length: 1500 }, (_, i) =>
      file("part" + Math.floor(i / 22) + "/" + i),
    );
    const links = files
      .flatMap(({ id }, i) =>
        [1, 8, 23, 91].map((k, j) => wire(i * 4 + j, id, files[(i + k) % files.length].id)),
      )
      .slice(0, 5040);
    const { positions } = reserveLanes(
      computeGraphLayout(files, links as RelationshipEdge[], mode),
      mode,
      1,
    );
    const cards = files.map(({ id }) => ({ id, ...positions[id], width: 236, height: 54 }));
    verify(cards, links);
  },
);
it("separates reverse, same-row, parallel and self connections after a free drag", () => {
  const cards = Array.from({ length: 12 }, (_, i) => ({
    id: String(i),
    width: 236,
    height: 95,
    x: (i % 4) * 392,
    y: Math.floor(i / 4) * 180,
  }));
  const links = cards.flatMap(({ id }, i) =>
    [0, 1, 1, 2, 4, 7, 11].map((k, j) => wire(i * 7 + j, id, cards[(i + k) % cards.length].id)),
  );
  verify(cards, links);
  for (const i of [0, 2, 4, 6, 10]) {
    cards[i].x += 41.25;
    cards[i].y -= 17.5;
    verify(cards, links);
  }
});
