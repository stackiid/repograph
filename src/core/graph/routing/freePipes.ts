import type { NodePosition as Point } from "../layouts/geometry";
import { corridors, type Card } from "./corridors";
import { search } from "./search";
import { compact } from "./route";
import type { Pipe, Wire } from "./pipelines";
import { Tracks, coordinate } from "./tracks";

type Span = { at: number; start: number; stop: number; a: Point; b: Point };

// After a drag, padded visibility paths may run on the same obstacle edge.
// Move each parallel run within its own cushion. Reserve the extra length
// a run might gain when either of its two perpendicular neighbors moves.
function separate(spans: Span[], axis: "x" | "y") {
  spans.sort((a, b) => a.at - b.at);
  for (let i = 0; i < spans.length; ) {
    const at = spans[i].at;
    let j = i + 1;
    while (j < spans.length && spans[j].at <= at + 4) j++;
    const group = spans.slice(i, j).sort((a, b) => a.start - b.start);
    const center = (at + spans[j - 1].at) / 2;
    // Adjacent groups may start a fraction of a pixel beyond this
    // group's last member. Bound the spread by center distance.
    const room = Math.min(
      18,
      i ? center - spans[i - 1].at - 1 : 18,
      j < spans.length ? spans[j].at - center - 1 : 18,
    );
    const tracks = new Tracks();
    const slots = group.map((s) => tracks.claim(s.start - 12, s.stop + 12));
    group.forEach(({ a, b }, k) => {
      a[axis] = b[axis] = center + coordinate({ tracks, slot: slots[k] }, room, 6);
    });
    i = j;
  }
}
export function freePipes(cards: Card[], links: Wire[]): Pipe[] {
  const pad = 24;
  const grid = corridors(cards, pad);
  const paths: Pipe[] = [],
    horizontal: Span[] = [],
    vertical: Span[] = [];
  for (const { id, source, target } of links) {
    const a = grid.boxes.get(source),
      b = grid.boxes.get(target);
    if (!a || !b) continue;
    const u = a.exit,
      v = b.entry;
    const first = { x: a.right - pad, y: u.y },
      last = { x: b.left + pad, y: v.y };
    if (!grid.clear(first.x, u.y, u.x, u.y, source) || !grid.clear(v.x, v.y, last.x, v.y, target))
      continue;
    const mid = (u.x + v.x) / 2;
    let via: Point[];
    if (v.x > u.x && grid.clear(u.x, u.y, v.x, v.y)) {
      via = [
        { x: mid, y: u.y },
        { x: mid, y: v.y },
      ];
    } else {
      const track = [(u.y + v.y) / 2, a.top - 6, a.bottom + 6, b.top - 6, b.bottom + 6].find(
        (y) =>
          grid.clear(u.x, u.y, u.x, y) &&
          grid.clear(u.x, y, v.x, y) &&
          grid.clear(v.x, y, v.x, v.y),
      );
      if (track !== undefined) via = [u, { x: u.x, y: track }, { x: v.x, y: track }, v];
      else {
        grid.build();
        via = search(u, v);
        if (!via.length) continue;
      }
    }
    // Detach from the shared visibility graph before adjusting corners.
    const points = compact([first, ...via, last]).map(({ x, y }) => ({ x, y }));
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i];
      const horiz = a.y === b.y;
      const [at, lo, hi] = horiz ? [a.y, a.x, b.x] : [a.x, a.y, b.y];
      (horiz ? horizontal : vertical).push({
        a,
        b,
        at,
        start: Math.min(lo, hi),
        stop: Math.max(lo, hi),
      });
    }
    paths.push({ id, points, fork: false });
  }
  separate(horizontal, "y");
  separate(vertical, "x");
  return paths;
}
