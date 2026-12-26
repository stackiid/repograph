import type { NodePosition } from "../layouts/geometry";
import type { Card } from "./corridors";
// Preserve a corridor on drop. Stay at the exact pointer position when free.
// For crowded targets, search the sides of the nearest obstructing cards.
export function clearDrop(card: Card, others: Card[], original: NodePosition) {
  const first = { x: card.x, y: card.y };
  const pending = [first];
  const visited = new Set<string>();
  const distance = (p: NodePosition) => Math.hypot(p.x - card.x, p.y - card.y);
  for (let i = 0; pending.length && i < 96; i++) {
    pending.sort((a, b) => distance(b) - distance(a));
    const p = pending.pop()!;
    const hit = others.find(
      (o) =>
        o.id !== card.id &&
        p.x < o.x + o.width + 52 &&
        o.x < p.x + card.width + 52 &&
        p.y < o.y + o.height + 52 &&
        o.y < p.y + card.height + 52,
    );
    if (!hit) return p;
    const key = p.x + ":" + p.y;
    if (visited.has(key)) continue;
    visited.add(key);
    pending.push(
      { x: p.x, y: hit.y - card.height - 54 },
      { x: p.x, y: hit.y + hit.height + 54 },
      { x: hit.x - card.width - 54, y: p.y },
      { x: hit.x + hit.width + 54, y: p.y },
    );
  }
  return original;
}

// A large map has dedicated wiring channels. Snap released cards to the
// nearest empty cell, retaining the user's free movement during the drag.
export function snapToLane(
  id: string,
  p: NodePosition,
  base: Record<string, NodePosition>,
  offsets: Record<string, NodePosition>,
  scale: number,
  mode: string,
) {
  const big = Object.keys(base).length >= 200;
  const dx = (big ? 486 : 392) * scale,
    dy = mode === "radial" || mode === "circular" ? dx : (big ? 228 : 180) * scale;
  const col = Math.round(p.x / dx),
    row = Math.round(p.y / dy);
  const used = new Set<string>();
  for (const k of Object.keys(base)) {
    if (k === id) continue;
    const q = offsets[k] ?? base[k];
    used.add(Math.round(q.x / dx) + ":" + Math.round(q.y / dy));
  }
  let best: NodePosition | undefined,
    cost = Infinity;
  for (let r = 0; r < 64; r++) {
    for (let i = -r; i <= r; i++)
      for (let j = -r; j <= r; j++) {
        if (Math.max(Math.abs(i), Math.abs(j)) !== r || used.has(col + i + ":" + (row + j)))
          continue;
        const x = (col + i) * dx,
          y = (row + j) * dy,
          d = Math.hypot(x - p.x, y - p.y);
        if (d < cost) {
          cost = d;
          best = { x, y };
        }
      }
    if (best && cost < Math.min(dx, dy) * (r + 0.5)) return best;
  }
  return best ?? offsets[id] ?? base[id];
}
