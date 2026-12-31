import { railInset, branchPort } from "./branchRails";
import type { Card } from "./corridors";
import { freePipes } from "./freePipes";
import { Tracks, coordinate, type Slot } from "./tracks";
import type { Pipe, Wire } from "./pipelines";

// File dependencies and folder branches compete for the same free space.
// Allocate horizontal spans before the vertical turns, so that each turn
// reserves precisely the interval it uses, even for returns and self-links.
type Position = Card & { col: number; row: number };
type Port = { y: number; to: Position };
type Leg = { lo: number; hi: number; x: number };
type Path = {
  id: string;
  a: Position;
  b: Position;
  out: Port;
  into: Port;
  first?: Leg;
  last?: Leg;
  bridge?: Slot & { row: number };
  y?: number;
};
function axis(values: number[]) {
  const sorted = [...new Set(values)].sort((a, b) => a - b);
  const index = new Map(sorted.map((n, i) => [n, i]));
  return {
    sorted,
    index,
    aligned: (min: number) => sorted.every((n, i) => !i || n - sorted[i - 1] >= min),
  };
}

function channel(sorted: number[], i: number, size: number, margin: number, slot: Slot) {
  const low = i ? sorted[i - 1] + size : sorted[0] - 130;
  const high = i < sorted.length ? sorted[i] : low + 130;
  return (low + high) / 2 + coordinate(slot, high - low - 2 * margin, 10);
}

export function mapPipes(cards: Card[], links: Wire[]): Pipe[] {
  if (!cards.length || !links.length) return [];
  const x = axis(cards.map((c) => c.x)),
    y = axis(cards.map((c) => c.y));
  const { width, height } = cards[0];
  if (
    !x.aligned(width + 72) ||
    !y.aligned(height + 58) ||
    cards.some((c) => c.width !== width || c.height !== height)
  )
    return freePipes(cards, links);
  const cardsById = new Map<string, Position>();
  for (const c of cards)
    cardsById.set(c.id, { ...c, col: x.index.get(c.x)!, row: y.index.get(c.y)! });
  const ports = new Map<number, Port[]>();
  const vertical = Array.from({ length: x.sorted.length + 1 }, () => [] as Leg[]);
  const horizontal = Array.from({ length: y.sorted.length + 1 }, () => new Tracks());
  function port(gap: number, from: Position, to: Position) {
    const k = gap * y.sorted.length + from.row;
    const group = ports.get(k) ?? [];
    const p = { y: from.y + height / 2, to };
    group.push(p);
    ports.set(k, group);
    return p;
  }
  const plan: Path[] = [];
  for (const wire of links) {
    const a = cardsById.get(wire.source),
      b = cardsById.get(wire.target);
    if (!a || !b) continue;
    const out = port(a.col + 1, a, b);
    const into = a.col + 1 === b.col && a.row === b.row ? out : port(b.col, b, a);
    plan.push({ a, b, id: wire.id, out, into });
  }
  // Opposing ports also share one pool, preventing a stub from merging
  // into a different card's approach across the same gap.
  for (const group of ports.values()) {
    group.sort((p, q) => p.to.row - q.to.row || p.to.col - q.to.col);
    const pitch = Math.min(12, (height - 2 * (branchPort + 7)) / Math.max(1, group.length - 1));
    group.forEach((p, i) => {
      p.y += pitch * (i - (group.length - 1) / 2);
    });
  }
  const left = (p: Path) => Math.min(p.a.col + 1, p.b.col);
  const bridges = plan.filter((p) => p.a.col + 1 !== p.b.col).sort((p, q) => left(p) - left(q));
  for (const p of bridges) {
    const lo = left(p),
      hi = Math.max(p.a.col + 1, p.b.col);
    const mid = (p.a.row + p.b.row + 1) / 2;
    let row = Math.floor(mid),
      best = Infinity;
    for (
      let k = Math.max(0, row - 3), end = Math.min(horizontal.length - 1, row + 4);
      k <= end;
      k++
    ) {
      const tracks = horizontal[k];
      const cost =
        (tracks.available(lo) ? 0 : tracks.size * 0.74) +
        Math.abs(mid - k) +
        Math.max(0, Math.min(p.a.row, p.b.row) - k, k - Math.max(p.a.row, p.b.row) - 1) * 2;
      if (cost < best) {
        best = cost;
        row = k;
      }
    }
    const tracks = horizontal[row];
    p.bridge = { row, tracks, slot: tracks.claim(lo, hi) };
  }
  function leg(gap: number, u: number, v: number) {
    const l = { lo: Math.min(u, v), hi: Math.max(u, v), x: 0 };
    vertical[gap].push(l);
    return l;
  }
  for (const p of plan) {
    if (p.bridge) {
      p.y = channel(y.sorted, p.bridge.row, height, 27, p.bridge);
      p.first = leg(p.a.col + 1, p.out.y, p.y);
      p.last = leg(p.b.col, p.y, p.into.y);
    } else if (p.out !== p.into) p.first = leg(p.b.col, p.out.y, p.into.y);
  }
  vertical.forEach((legs, i) => {
    const tracks = new Tracks();
    legs.sort((a, b) => a.lo - b.lo);
    const slots = legs.map((l) => tracks.claim(l.lo - 5, l.hi + 5));
    legs.forEach((l, j) => {
      l.x = channel(x.sorted, i, width, railInset + 12, { tracks, slot: slots[j] });
    });
  });
  return plan.map(({ id, a, b, out, into, first, last, y: track }) => {
    const points = [{ x: a.x + width, y: out.y }];
    if (first) {
      points.push({ x: first.x, y: out.y });
      if (last && track !== undefined)
        points.push({ x: first.x, y: track }, { x: last.x, y: track });
      points.push({ x: (last ?? first).x, y: into.y });
    }
    points.push({ x: b.x, y: into.y });
    return { id, points, fork: false };
  });
}
