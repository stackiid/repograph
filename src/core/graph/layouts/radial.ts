import type { FileNode } from "../../contracts/types";
import type { NodePosition } from "./geometry";
import { ring } from "./circular";
export function radial(nodes: FileNode[]) {
  const positions: Record<string, NodePosition> = Object.create(null);
  const sorted = [...nodes].sort(
    (a, b) =>
      b.metrics.centralityScore - a.metrics.centralityScore ||
      (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
  let offset = 0;
  for (let level = 0; offset < sorted.length; level++) {
    const capacity = Math.max(1, 6 * level);
    ring(
      sorted.slice(offset, offset + capacity).map((n) => n.id),
      300 * level,
      positions,
    );
    offset += capacity;
  }
  return { positions, clusters: [] };
}
