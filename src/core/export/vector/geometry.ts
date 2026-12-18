import type { ComputedLayout, NodePosition } from "../../graph/layoutEngine";
import type { FileNode } from "../../contracts/types";
export const w = 236,
  h = 78;
export function bounds({ positions, clusters }: ComputedLayout, files: FileNode[]) {
  let left = Infinity,
    top = Infinity,
    right = -Infinity,
    bottom = -Infinity;
  function add({ x, y }: NodePosition, width: number, height: number) {
    if (![x, y, width, height].every(Number.isFinite))
      throw new Error("Unable to place a diagram element.");
    left = Math.min(left, x);
    top = Math.min(top, y);
    right = Math.max(right, x + width);
    bottom = Math.max(bottom, y + height);
  }
  for (const file of files) add(positions[file.id], w, h);
  for (const c of clusters) add(c, c.width, c.height);
  const width = right - left + 96,
    height = bottom - top + 96;
  return { width, height, viewBox: [left - 48, top - 56, width, height].join(" ") };
}
export function curve(a: NodePosition, b: NodePosition) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    x = a.x + w / 2,
    y = a.y + h / 2;
  if (!dx && !dy) return `M ${x + 36} ${a.y} c 40 -62 -112 -62 -72 0`;
  if (Math.abs(dx) / w >= Math.abs(dy) / h) {
    const offset = (Math.sign(dx) * w) / 2;
    return `M ${x + offset} ${y} C ${x + dx / 2} ${y} ${x + dx / 2} ${y + dy} ${x + dx - offset} ${y + dy}`;
  }
  const offset = (Math.sign(dy) * h) / 2;
  return `M ${x} ${y + offset} C ${x} ${y + dy / 2} ${x + dx} ${y + dy / 2} ${x + dx} ${y + dy - offset}`;
}
