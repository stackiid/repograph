import { pipeRoute, type Pipe } from "@/core/graph/routing/pipelines";
import type { RelationshipEdge, FileNode } from "@/core/contracts/types";
import type { Appearance } from "../../settings/appearance";
import type { Card } from "@/core/graph/routing/corridors";
import { RELATIONSHIP_VISUAL_META } from "@/shared/ui/IconMeta";

export function createScene(
  cards: Card[],
  files: FileNode[],
  routes: Pipe[],
  edges: RelationshipEdge[],
  appearance: Appearance,
) {
  const byId = new Map(edges.map((e) => [e.id, e]));
  const named = new Map(files.map((n) => [n.id, n]));
  const placed = cards.map((c) => ({ ...c, file: named.get(c.id)! })).filter((c) => c.file);
  const grid = new Map<string, typeof placed>();
  for (const c of placed) {
    const key = Math.floor(c.x / 512) + ":" + Math.floor(c.y / 512);
    let row = grid.get(key);
    if (!row) {
      row = [];
      grid.set(key, row);
    }
    row.push(c);
  }
  function nearby(x: number, y: number, r: number) {
    if (r > 1024) return placed;
    const match: typeof placed = [];
    for (let i = Math.floor((x - r - 512) / 512); i <= Math.floor((x + r) / 512); i++)
      for (let j = Math.floor((y - r - 512) / 512); j <= Math.floor((y + r) / 512); j++)
        for (const c of grid.get(i + ":" + j) ?? []) match.push(c);
    return match;
  }
  return {
    cards: placed,
    nearby,
    traces: routes.map((pipe) => {
      const e = byId.get(pipe.id)!;
      let left = Infinity,
        top = Infinity,
        right = -Infinity,
        bottom = -Infinity;
      for (const p of pipe.points) {
        left = Math.min(left, p.x);
        right = Math.max(right, p.x);
        top = Math.min(top, p.y);
        bottom = Math.max(bottom, p.y);
      }
      const m = RELATIONSHIP_VISUAL_META[e.primaryKind];
      const title = m.shortCode + " · " + e.evidence[0]?.line;
      let detail: ReturnType<typeof pipeRoute> | undefined;
      if (pipe.stem && pipe.owner) {
        top = Math.min(top, pipe.stem[0]);
        bottom = Math.max(bottom, pipe.stem[1]);
      }
      let cached: Path2D | undefined, selected: Path2D | undefined;
      function geometry() {
        return (detail ??= pipeRoute(pipe, appearance.edge, title));
      }
      function shape(active: boolean) {
        if (!cached) {
          const { d, stem } = geometry();
          cached = new Path2D(d);
          if (stem) cached.addPath(new Path2D(stem));
        }
        if (!active || !pipe.fork || pipe.owner) return cached;
        if (!selected) {
          selected = new Path2D(cached);
          const [a, b] = pipe.points;
          selected.moveTo(a.x, a.y);
          selected.lineTo(b.x, b.y);
          selected.lineTo(b.x, geometry().junction!.y);
        }
        return selected;
      }
      return {
        pipe,
        e,
        left,
        top,
        right,
        bottom,
        title,
        shape,
        dashed: e.confidence === "inferred" || !!m.strokeDasharray,
        geometry,
      };
    }),
  };
}
export type Scene = ReturnType<typeof createScene>;
export type Trace = Scene["traces"][number];
export type Focus = {
  node: string | null;
  edge: string | null;
  path: Set<string>;
  neighbors: Set<string>;
  relevant: Set<string>;
};
export const isActive = (t: Trace, f: Focus) =>
  t.e.id === f.edge || f.path.has(t.e.id) || f.neighbors.has(t.e.id);
export function pick(scene: Scene, x: number, y: number, z: number, overview: boolean) {
  if (overview) {
    let best = Math.max(2, 5 / z),
      id = "";
    for (const c of scene.nearby(x, y, best)) {
      const dist = Math.hypot(
        Math.max(0, c.x - x, x - c.x - c.width),
        Math.max(0, c.y - y, y - c.y - c.height),
      );
      if (dist < best) {
        id = c.id;
        best = dist;
      }
    }
    if (id) return { file: id };
  }
  if (z < 0.14) return;
  let edge = "",
    best = 6 / z;
  for (const t of scene.traces) {
    if (t.left > x + best || t.right < x - best || t.top > y + best || t.bottom < y - best)
      continue;
    const ps = t.pipe.points;
    for (let i = t.pipe.fork ? (ps[1].x === ps[2].x ? 3 : 2) : 1; i < ps.length; i++) {
      const a = ps[i - 1],
        b = ps[i];
      const dist = Math.hypot(
        Math.max(0, Math.min(a.x, b.x) - x, x - Math.max(a.x, b.x)),
        Math.max(0, Math.min(a.y, b.y) - y, y - Math.max(a.y, b.y)),
      );
      if (dist < best) {
        best = dist;
        edge = t.e.id;
      }
    }
  }
  return edge ? { edge } : undefined;
}
