import type { NodePosition as Point } from "../layouts/geometry";
import { corridors, type Card } from "./corridors";
import { search } from "./search";
export type Shape = "default" | "straight" | "smoothstep";
export interface Route {
  d: string;
  label?: Point;
}
const round = (x: number) => Math.round(x * 100) / 100;
const xy = (p: Point) => round(p.x) + " " + round(p.y);
const midpoint = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
function compact(points: Point[]) {
  const result: Point[] = [];
  for (const c of points) {
    const b = result[result.length - 1],
      a = result[result.length - 2];
    if (b && b.x === c.x && b.y === c.y) continue;
    if (a && ((a.x === b.x && b.x === c.x) || (a.y === b.y && b.y === c.y))) result.pop();
    result.push(c);
  }
  return result;
}
function rounded(points: Point[], radius: number) {
  let d = "M " + xy(points[0]);
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i];
    function trim(q: Point) {
      const dx = q.x - p.x,
        dy = q.y - p.y;
      const fraction = Math.min(0.5, radius / (Math.abs(dx) + Math.abs(dy)));
      return xy({ x: p.x + dx * fraction, y: p.y + dy * fraction });
    }
    d += radius
      ? " L " + trim(points[i - 1]) + " Q " + xy(p) + " " + trim(points[i + 1])
      : " L " + xy(p);
  }
  return d + " L " + xy(points[points.length - 1]);
}
// Both the canvas and report scene call this router. The report uses its own
// dimensions. Movement, compact cards and manual positions use canvas bounds.
export function makeRouter(cards: Card[]) {
  const pad = 11;
  const grid = corridors(cards, pad);
  const cache = new Map<string, Point[]>();
  return function route(
    id: string,
    source: string,
    target: string,
    shape: Shape = "default",
    text = "",
  ): Route | undefined {
    const a = grid.boxes.get(source),
      b = grid.boxes.get(target);
    if (!a || !b) return;
    const start = { x: a.right - pad, y: a.exit.y },
      end = { x: b.left + pad, y: b.entry.y };
    const gap = end.x - start.x;
    const labelFits = (p: Point) => {
      const w = 6 + text.length * 4;
      return grid.clear(p.x - w, p.y - 11, p.x + w, p.y + 11);
    };
    if (gap > pad * 2 && grid.clear(start.x, start.y, end.x, end.y, source, target)) {
      const mid = midpoint(start, end);
      const d =
        shape === "straight" || start.y === end.y
          ? "M " + xy(start) + " L " + xy(end)
          : shape === "smoothstep"
            ? rounded([start, { x: mid.x, y: start.y }, { x: mid.x, y: end.y }, end], 7)
            : "M " +
              xy(start) +
              " C " +
              round(mid.x) +
              " " +
              round(start.y) +
              " " +
              round(mid.x) +
              " " +
              round(end.y) +
              " " +
              xy(end);
      return { d, label: text && labelFits(mid) ? mid : undefined };
    }
    let points = cache.get(id);
    if (!points) {
      const x = a.right,
        u = b.left;
      // Clear corridors cover most layered skips, returns and self-loops.
      const laneKey = Array.from(id).reduce((key, c) => (key * 31 + c.charCodeAt(0)) >>> 0, 0);
      const offset = 2 + (laneKey % 7);
      const outside = [a.top - offset, a.bottom + offset, b.top - offset, b.bottom + offset];
      if (laneKey % 2) outside.reverse();
      const lanes = [(start.y + end.y) / 2, ...outside];
      const lane = lanes.find(
        (y) => grid.clear(x, start.y, x, y) && grid.clear(x, y, u, y) && grid.clear(u, y, u, end.y),
      );
      if (lane !== undefined)
        points = compact([start, a.exit, { x, y: lane }, { x: u, y: lane }, b.entry, end]);
      else {
        grid.build();
        const detour = search(a.exit, b.entry);
        if (!detour.length) return;
        points = compact([start, ...detour, end]);
      }
      cache.set(id, points);
    }
    let label: Point | undefined,
      longest = 0;
    if (text)
      for (let i = 1; i < points.length; i++) {
        const s = points[i - 1],
          e = points[i],
          mid = midpoint(s, e);
        const length = Math.abs(e.x - s.x) + Math.abs(e.y - s.y);
        if (length > longest && labelFits(mid)) {
          label = mid;
          longest = length;
        }
      }
    return {
      d: rounded(points, shape === "straight" ? 0 : shape === "smoothstep" ? 6 : 16),
      label,
    };
  };
}
