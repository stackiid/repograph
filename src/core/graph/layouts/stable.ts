import type { ComputedLayout, NodePosition } from "./geometry";

// Keep occupied lanes fixed. Allocate new modules on a separate shelf so
// they cannot displace an existing file or collide with a manual drag.
export function carryLayout(
  previous: ComputedLayout,
  next: ComputedLayout,
  offsets: Record<string, NodePosition>,
  spacing: number,
) {
  const ids = Object.keys(next.positions);
  if (!ids.some((id) => previous.positions[id])) return next;
  const positions: Record<string, NodePosition> = Object.create(null);
  const additions: string[] = [];
  let edge = 0,
    top = Infinity;
  for (const id of ids) {
    const p = previous.positions[id];
    if (!p) {
      additions.push(id);
      continue;
    }
    positions[id] = p;
    edge = Math.max(edge, p.x, offsets[id]?.x ?? p.x);
    top = Math.min(top, p.y);
  }
  const width = Math.ceil(Math.sqrt(additions.length));
  additions.forEach(
    (id, i) =>
      (positions[id] = {
        x: edge + (1 + (i % width)) * 486 * spacing,
        y: top + Math.floor(i / width) * 228 * spacing,
      }),
  );
  // Preserve boxes only while their original membership still holds.
  const same = !additions.length && ids.length === Object.keys(previous.positions).length;
  return { positions, clusters: same ? previous.clusters : [], keepCamera: true };
}
