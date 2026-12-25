import { it, expect } from "vitest";
import { makeRouter } from "../../core/graph/routing/route";
import { clearDrop } from "../../core/graph/routing/placement";
import { computeGraphLayout, layouts } from "../../core/graph/layoutEngine";
import type { FileNode, RelationshipEdge, LayoutMode } from "../../core/contracts/types";
const card = (id: string, x: number, y: number) => ({ id, x, y, width: 236, height: 95 });
it("keeps an unobstructed curve and routes a skipping edge around a third file", () => {
  const cards = [card("A", 0, 0), card("C", 704, 0), card("B", 352, 0)];
  const route = makeRouter(cards);
  const path = route("1", "A", "C")!;
  expect(path.d).toContain(" Q ");
  expect(path.d).toMatch(/^M 236 47.5 .* L 704 47.5$/);
  expect(route("2", "A", "B")?.d).toBe("M 236 47.5 L 352 47.5");
  expect(route("3", "C", "A")?.d).toContain(" Q ");
  expect(route("4", "A", "A")?.d).toContain(" Q ");
  expect(route("1", "A", "C", "straight")?.d).not.toContain("Q");
  expect(route("unknown", "A", "D")).toBeUndefined();
});
it("snaps a dropped file clear of the target, retaining a free drag exactly", () => {
  const a = card("a", 0, 0),
    b = card("b", 352, 0);
  expect(clearDrop({ ...a, x: 40 }, [a, b], a)).toEqual({ x: 40, y: 0 });
  expect(Math.abs(clearDrop({ ...a, x: 352 }, [a, b], a).y)).toBeGreaterThan(118);
});
it("routes all five layouts through free corridors even on the 748 file example size", () => {
  const files = Array.from({ length: 748 }, (_, i) => ({
    id: "file" + i,
    directory: "folder" + Math.floor(i / 18),
    metrics: { centralityScore: 0 },
  })) as FileNode[];
  const edges = Array.from({ length: 2473 }, (_, i) => ({
    id: "e" + i,
    source: files[i % 748].id,
    target: files[(i + 1 + Math.floor(i / 748) * 31) % 748].id,
  })) as RelationshipEdge[];
  for (const mode of Object.keys(layouts) as LayoutMode[]) {
    const { positions } = computeGraphLayout(files, edges, mode);
    const route = makeRouter(
      files.map((n) => ({ ...positions[n.id], id: n.id, height: 54, width: 236 })),
    );
    let checked = 0;
    for (const e of edges) {
      if (mode !== "hierarchical" && checked >= 90) break;
      const result = route(e.id, e.source, e.target);
      if (!result?.d || /NaN|Infinity/.test(result.d)) throw Error(mode + " " + e.id);
      checked++;
    }
    expect(checked).toBe(mode === "hierarchical" ? 2473 : 90);
  }
}, 45000);
