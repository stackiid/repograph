import type { RelationshipEdge } from "../../contracts/types";
import type { ComputedLayout, NodePosition } from "../../graph/layoutEngine";
import { h, w } from "../vector/geometry";

// Reposition only the transient layered poster. Retain each rank's order and
// turn the flow at the end of each band so adjacent ranks remain neighbors.
export function fitLayers(layout: ComputedLayout, edges: RelationshipEdge[], spacing: number) {
  const connected = new Set(edges.flatMap((edge) => [edge.source, edge.target]));
  const isolated: NodePosition[] = [];
  const columns = new Map<number, NodePosition[]>();
  let top = Infinity,
    bottom = -Infinity;
  for (const [id, pos] of Object.entries(layout.positions)) {
    if (!connected.has(id)) {
      isolated.push(pos);
      continue;
    }
    const group = columns.get(pos.x) ?? [];
    group.push(pos);
    columns.set(pos.x, group);
    top = Math.min(top, pos.y);
    bottom = Math.max(bottom, pos.y);
  }
  const dx = 352 * spacing,
    dy = 138 * spacing;
  const band = columns.size ? bottom - top + dy : dy;
  const wrap = columns.size > 7 && columns.size * dx > band * 2.25;
  const across = wrap ? Math.ceil(Math.sqrt((1.25 * columns.size * band) / dx)) : columns.size;
  if (wrap) {
    const groups = [...columns.entries()].sort(([a], [b]) => a - b);
    for (const [i, [, points]] of groups.entries()) {
      const row = Math.floor(i / across);
      const col = row % 2 === 0 ? i % across : across - 1 - (i % across);
      for (const pos of points) {
        pos.x = col * dx;
        pos.y += row * band;
      }
    }
  }
  if (!isolated.length) return;
  const slots = Math.max(across, Math.ceil(Math.sqrt((isolated.length * dy * 1.25) / dx)));
  const base = columns.size
    ? bottom + (Math.ceil(columns.size / across) - 1) * band + dy * 1.45
    : 0;
  const left = wrap ? 0 : 40 * spacing;
  isolated.forEach((pos, i) => {
    pos.x = left + (i % slots) * dx;
    pos.y = base + Math.floor(i / slots) * dy;
  });
  if (columns.size)
    layout.clusters.push({
      directory: "No visible links · " + isolated.length,
      x: left - 20,
      y: base - 52,
      width: (Math.min(slots, isolated.length) - 1) * dx + w + 40,
      height: Math.floor((isolated.length - 1) / slots) * dy + h + 72,
      nodeCount: isolated.length,
    });
}
