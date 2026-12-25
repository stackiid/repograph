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
        p.x < o.x + o.width + 24 &&
        o.x < p.x + card.width + 24 &&
        p.y < o.y + o.height + 24 &&
        o.y < p.y + card.height + 24,
    );
    if (!hit) return p;
    const key = p.x + ":" + p.y;
    if (visited.has(key)) continue;
    visited.add(key);
    pending.push(
      { x: p.x, y: hit.y - card.height - 26 },
      { x: p.x, y: hit.y + hit.height + 26 },
      { x: hit.x - card.width - 26, y: p.y },
      { x: hit.x + hit.width + 26, y: p.y },
    );
  }
  return original;
}
