import type { LayoutMode } from "../../contracts/types";
import type { ComputedLayout } from "./geometry";

// Leave room for a source rail, approach lanes and rounded bends. Preserve
// the ordering of ranks and keep sparse chains from forming a single hairline.
export function reserveLanes(layout: ComputedLayout, mode: LayoutMode, spacing: number) {
  const points = Object.values(layout.positions);
  const big = points.length >= 200;
  const dx = (big ? 486 : 392) * spacing,
    dy = (big ? 228 : 180) * spacing;
  if (!points.length) return layout;
  if (mode === "directory") {
    for (const p of points) {
      p.x = Math.round(p.x / (264 * spacing)) * dx;
      p.y = Math.round(p.y / (132 * spacing)) * dy;
    }
    for (const b of layout.clusters) {
      const x = Math.round((b.x + 28 * spacing) / (264 * spacing)) * dx;
      const y = Math.round((b.y + 54 * spacing) / (132 * spacing)) * dy;
      b.x = x - 26;
      b.y = y - 52;
      b.width = 288 + (b.width / spacing > 400 ? dx : 0);
      b.height = 180 + Math.max(0, Math.round((b.height / spacing - 78) / 132) - 1) * dy;
    }
    return layout;
  }
  const hierarchy = mode === "hierarchical";
  // A layered poster may have a dedicated shelf for files without links.
  if (hierarchy)
    for (const b of layout.clusters) {
      b.x = Math.round((b.x + 20) / (352 * spacing)) * dx - 20;
      b.y = Math.round((b.y + 52) / (138 * spacing)) * dy - 52;
      b.width = Math.round((b.width - 276) / (352 * spacing)) * dx + 276;
      b.height = Math.round((b.height - 150) / (138 * spacing)) * dy + 150;
    }
  if (big && hierarchy && !layout.clusters.length) {
    const cols = new Set(points.map((p) => p.x)).size;
    const target = Math.ceil(Math.sqrt(points.length * 1.15));
    if (cols > target * 1.6 || cols < target * 0.5) {
      points.sort((p, q) => p.x - q.x || p.y - q.y);
      const rows = Math.ceil(points.length / target);
      points.forEach((p, i) => {
        const col = Math.floor(i / rows);
        p.x = col * dx;
        p.y = (col % 2 ? rows - 1 - (i % rows) : i % rows) * dy;
      });
      return layout;
    }
  }
  const tree = mode === "tree";
  const ring = !hierarchy && !tree;
  const used = new Set<string>();
  for (const p of points) {
    let col = Math.round(p.x / spacing / (hierarchy ? 352 : tree ? 272 : 194));
    const row = Math.round(p.y / spacing / (hierarchy ? 138 : tree ? 176 : 194));
    while (used.has(col + ":" + row)) col++;
    used.add(col + ":" + row);
    p.x = col * dx;
    p.y = row * (ring ? dx : dy);
  }
  return layout;
}
