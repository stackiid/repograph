import type { Card } from "./corridors";
import { Tracks, coordinate, type Slot } from "./tracks";
import { rounded, type Shape } from "./route";
import type { NodePosition as Point } from "../layoutEngine";

export type Wire = { id: string; source: string; target: string };
export type Pipe = {
  id: string;
  points: Point[];
  fork: boolean;
  stem?: [number, number];
  owner?: boolean;
};
type Port = Card & { row: number; col: number; incoming: Lane[]; outgoing: Lane[] };
type Lane = {
  id: string;
  a: Port;
  b: Port;
  left: number;
  right: number;
  arrival: number;
  branch: number;
  gap?: Slot & { index: number };
  enter?: Slot;
};
type Rail = { start: number; end: number; links: Lane[]; lane?: Slot };
const ranks = (coords: number[]) =>
  new Map([...new Set(coords)].sort((a, b) => a - b).map((x, i) => [x, i]));
function partition(rails: Rail[]) {
  const tracks = new Tracks();
  for (const r of rails.sort((a, b) => a.start - b.start)) {
    r.lane = { tracks, slot: tracks.claim(r.start - 4, r.end + 4) };
  }
}
export function pipes(cards: Card[], links: Wire[]): Pipe[] {
  if (!cards.length || !links.length) return [];
  const x = ranks(cards.map((c) => c.x)),
    y = ranks(cards.map((c) => c.y)),
    rows = [...y.keys()];
  const ports = new Map<string, Port>();
  const gaps = Array.from({ length: rows.length + 1 }, () => new Tracks());
  for (const c of cards)
    ports.set(c.id, { ...c, row: y.get(c.y)!, col: x.get(c.x)!, incoming: [], outgoing: [] });
  const lanes: Lane[] = [];
  for (const e of links) {
    const a = ports.get(e.source),
      b = ports.get(e.target);
    if (!a || !b) continue;
    const link = {
      id: e.id,
      a,
      b,
      left: Math.min(a.col, b.col),
      right: Math.max(a.col, b.col),
      arrival: 0,
      branch: 0,
    };
    lanes.push(link);
    a.outgoing.push(link);
    b.incoming.push(link);
  }
  for (const b of ports.values()) {
    b.incoming.sort((p, q) => p.a.y - q.a.y || p.a.x - q.a.x);
    // A direct branch from another row crosses the column gap. Reserve
    // the center line for a different file's outgoing stem on this row.
    const mid = (b.incoming.length - 1) / 2;
    const middle = b.incoming[mid];
    const skip = middle && middle.a.col === b.col - 1 && middle.a.row !== b.row;
    const step = Math.min(10, (b.height - 16) / Math.max(1, b.incoming.length - (skip ? 0 : 1)));
    b.incoming.forEach((l, i) => {
      const shift = skip ? (i < mid || (i === mid && l.a.row < b.row) ? -0.5 : 0.5) : 0;
      l.arrival = b.y + b.height / 2 + (i - mid + shift) * step;
    });
  }
  // Allocate horizontal lanes between rows. Prefer the midpoint, spilling
  // sideways into nearby gaps when several files span the same columns.
  lanes.sort((p, q) => p.left - q.left || p.right - q.right);
  for (const l of lanes) {
    const { a, b, left, right } = l;
    if (b.col === a.col + 1) {
      l.branch = l.arrival;
      continue;
    }
    const mid = (a.row + b.row + 1) / 2;
    let best = 0,
      cost = Infinity;
    for (
      let k = Math.max(0, Math.floor(mid) - 4);
      k <= Math.min(rows.length, Math.ceil(mid) + 4);
      k++
    ) {
      const track = gaps[k];
      const score =
        Math.abs(k - mid) * 0.9 +
        (track.available(left) ? 0 : track.size) +
        (k === 0 || k === rows.length ? 2 : 0);
      if (score < cost) {
        best = k;
        cost = score;
      }
    }
    l.gap = { index: best, tracks: gaps[best], slot: gaps[best].claim(left, right) };
  }
  const height = cards[0].height;
  const exits = Array.from(x, () => [] as Rail[]),
    entries = Array.from(x, () => [] as Rail[]);
  for (const l of lanes) {
    if (!l.gap) continue;
    const i = l.gap.index;
    const above = i ? rows[i - 1] + height : rows[0] - 84,
      below = i < rows.length ? rows[i] : above + 84;
    l.branch = (above + below) / 2 + coordinate(l.gap, below - above - 62, 8);
    entries[l.b.col].push({
      start: Math.min(l.arrival, l.branch),
      end: Math.max(l.arrival, l.branch),
      links: [l],
    });
  }
  for (const p of ports.values()) {
    if (!p.outgoing.length) continue;
    let start = p.y + p.height / 2,
      end = start;
    for (const l of p.outgoing) {
      start = Math.min(start, l.branch);
      end = Math.max(end, l.branch);
    }
    exits[p.col].push({ start, end, links: p.outgoing });
  }
  for (const group of entries) {
    partition(group);
    for (const r of group) r.links[0].enter = r.lane;
  }
  const cols = [...x.keys()];
  const result: Pipe[] = [];
  for (const group of exits) {
    partition(group);
    for (const r of group)
      for (const l of r.links) {
        const { a, b, branch, arrival } = l;
        const right = a.x + a.width,
          cy = a.y + a.height / 2;
        const width = Math.min(112, ((cols[a.col + 1] ?? right + 96) - right) / 2 - 6);
        const sx = right + (width + 33) / 2 + coordinate(r.lane!, width - 33, 9);
        const points: Point[] = [
          { x: right, y: cy },
          { x: sx, y: cy },
        ];
        if (cy !== branch) points.push({ x: sx, y: branch });
        if (l.enter) {
          const span = Math.min(
            112,
            (b.x - (cols[b.col - 1] ?? b.x - b.width - 96) - b.width) / 2 - 6,
          );
          const tx = b.x - (span + 33) / 2 + coordinate(l.enter, span - 33, 8);
          points.push({ x: tx, y: branch }, { x: tx, y: arrival });
        }
        points.push({ x: b.x, y: arrival });
        result.push({
          id: l.id,
          points,
          fork: a.outgoing.length > 1,
          stem: a.outgoing.length > 1 ? [r.start, r.end] : undefined,
          owner: r.links[0] === l,
        });
      }
  }
  return result;
}
export function pipeRoute(pipe: Pipe, style: Shape = "default", text = "") {
  const [a, b, c] = pipe.points;
  const split = pipe.fork && (b.x === c.x ? 2 : 1);
  const ps = split ? pipe.points.slice(split) : pipe.points;
  const stem =
    pipe.stem && pipe.owner
      ? "M " +
        a.x +
        " " +
        a.y +
        " H " +
        b.x +
        " M " +
        b.x +
        " " +
        pipe.stem[0] +
        " V " +
        pipe.stem[1]
      : undefined;
  const d = rounded(ps, style === "straight" ? 0 : style === "smoothstep" ? 6 : 13);
  let label: Point | undefined,
    span = text.length * 8 + 22;
  if (text)
    for (let i = 1; i < ps.length; i++) {
      const a = ps[i - 1],
        b = ps[i],
        len = Math.abs(a.x - b.x);
      if (len > span && a.y === b.y) {
        label = { x: (a.x + b.x) / 2, y: a.y };
        span = len;
      }
    }
  return { d, label, junction: pipe.fork ? ps[0] : undefined, stem };
}
