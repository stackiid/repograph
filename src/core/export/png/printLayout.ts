import type { FileNode, RelationshipEdge } from "../../contracts/types";
import type { ComputedLayout } from "../../graph/layoutEngine";
import { w, h } from "../vector/geometry";

// Pack the printed sheet independently of the pan/zoom canvas. Keep each
// rank in order and fold long ranks into adjacent columns. No node is sampled.
export function printLayout(
  layout: ComputedLayout,
  files: FileNode[],
  edges: RelationshipEdge[],
  spacing: number,
) {
  const linked = new Set(edges.flatMap((e) => [e.source, e.target]));
  const at = layout.positions;
  const active = files
    .filter((n) => linked.has(n.id))
    .sort((a, b) => at[a.id].x - at[b.id].x || at[a.id].y - at[b.id].y);
  const rest = files
    .filter((n) => !linked.has(n.id))
    .sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  const dx = w + Math.round(72 * spacing),
    dy = h + Math.round(36 * spacing);
  const gap = rest.length && active.length ? 68 : 0;
  // Minimize the final long edge, including the report header & footer.
  let best = Infinity,
    columns = 1;
  for (let i = 1; i <= files.length; i++) {
    const width = (i - 1) * dx + w + 184;
    const height =
      (Math.ceil(active.length / i) + Math.ceil(rest.length / i) - 1) * dy + h + gap + 164;
    const cost = Math.max(width * 1.1, height + width * 0.35);
    if (cost < best) {
      columns = i;
      best = cost;
    }
    if (width > best) break;
  }
  const rows = Math.ceil(active.length / columns);
  active.forEach((file, index) => {
    const col = Math.floor(index / rows);
    at[file.id] = { x: col * dx, y: (col % 2 ? rows - 1 - (index % rows) : index % rows) * dy };
  });
  const base = rows * dy + gap;
  rest.forEach((file, index) => {
    at[file.id] = { x: (index % columns) * dx, y: base + Math.floor(index / columns) * dy };
  });
  if (gap)
    layout.clusters.push({
      directory: "No visible links · " + rest.length,
      x: -20,
      y: base - 52,
      width: (Math.min(columns, rest.length) - 1) * dx + w + 40,
      height: Math.floor((rest.length - 1) / columns) * dy + h + 72,
      nodeCount: rest.length,
    });
}
