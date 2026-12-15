import type { NodePosition } from "./geometry";
// The minimum chord exceeds a card diagonal at default spacing.
export function ring(ids: string[], radius: number, positions: Record<string, NodePosition>) {
  ids.forEach((id, i) => {
    const angle = (i * 2 * Math.PI) / ids.length - Math.PI / 2;
    positions[id] = {
      x: Math.round(radius * Math.cos(angle)),
      y: Math.round(radius * Math.sin(angle)),
    };
  });
}
export function circular(ids: string[]) {
  const positions: Record<string, NodePosition> = Object.create(null);
  ring(ids, ids.length < 2 ? 0 : 145 / Math.sin(Math.PI / ids.length), positions);
  return { positions, clusters: [] };
}
