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
