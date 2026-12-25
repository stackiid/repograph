import type { NodePosition as Point } from "../layouts/geometry";
export interface Card extends Point {
  id: string;
  width: number;
  height: number;
}
export interface Site extends Point {
  next: Site[];
}
export type Box = {
  id: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
  entry: Site;
  exit: Site;
  sides: Site[][];
};
const site = (x: number, y: number): Site => ({ x, y, next: [] });
function join(a: Site, b: Site) {
  a.next.push(b);
  b.next.push(a);
}
// Split the free space into lanes along padded card boundaries. Only project
// corners and ports to the nearest wall. No bitmap proportional to canvas area.
export function corridors(cards: Card[], margin: number) {
  const boxes = new Map<string, Box>();
  const rows = new Map<number, Box[]>(),
    columns = new Map<number, Box[]>();
  function add(map: Map<number, Box[]>, lo: number, hi: number, box: Box) {
    for (let i = Math.floor(lo / 128); i <= Math.floor(hi / 128); i++) {
      const items = map.get(i) ?? [];
      items.push(box);
      map.set(i, items);
    }
  }
  let left = Infinity,
    right = -Infinity,
    top = Infinity,
    bottom = -Infinity;
  for (const c of cards) {
    const l = c.x - margin,
      r = c.x + c.width + margin,
      t = c.y - margin,
      b = c.y + c.height + margin;
    left = Math.min(left, l);
    right = Math.max(right, r);
    top = Math.min(top, t);
    bottom = Math.max(bottom, b);
    const entry = site(l, (t + b) / 2),
      exit = site(r, (t + b) / 2);
    const box: Box = {
      id: c.id,
      left: l,
      right: r,
      top: t,
      bottom: b,
      entry,
      exit,
      sides: [[], [], [], []],
    };
    add(rows, t, b, box);
    add(columns, l, r, box);
    boxes.set(c.id, box);
  }
  // Spatial buckets also answer short clear-span and label-placement queries.
  function clear(x: number, y: number, u: number, v: number, skip?: string, also?: string) {
    const horizontal = Math.abs(y - v) < Math.abs(x - u);
    const lo = horizontal ? Math.min(y, v) : Math.min(x, u),
      hi = horizontal ? Math.max(y, v) : Math.max(x, u);
    const map = horizontal ? rows : columns;
    for (let i = Math.floor(lo / 128); i <= Math.floor(hi / 128); i++) {
      for (const b of map.get(i) ?? []) {
        if (b.id === skip || b.id === also) continue;
        if (
          b.left < Math.max(x, u) &&
          b.right > Math.min(x, u) &&
          b.top < Math.max(y, v) &&
          b.bottom > Math.min(y, v)
        )
          return false;
      }
    }
    return true;
  }
  let ready = false;
  function build() {
    if (ready) return;
    ready = true;
    const frame = {
      left: left - 16,
      right: right + 16,
      top: top - 16,
      bottom: bottom + 16,
      sides: [[], [], [], []] as Site[][],
    };
    function corners(b: typeof frame) {
      const nw = site(b.left, b.top),
        ne = site(b.right, b.top),
        sw = site(b.left, b.bottom),
        se = site(b.right, b.bottom);
      b.sides[0].push(nw, sw);
      b.sides[1].push(ne, se);
      b.sides[2].push(nw, ne);
      b.sides[3].push(sw, se);
      return [nw, ne, sw, se];
    }
    corners(frame);
    // Side order is left, right, top, bottom. Rays remain in free space.
    function extend(p: Site, d: number, own: Box) {
      const horiz = d < 2,
        positive = d % 2 === 1;
      const axis = horiz ? p.x : p.y,
        at = horiz ? p.y : p.x;
      const strip = (horiz ? rows : columns).get(Math.floor(at / 128)) ?? [];
      let wall = frame,
        side = d,
        end = [frame.left, frame.right, frame.top, frame.bottom][d];
      for (const b of strip) {
        if (b === own || (horiz ? at < b.top || at > b.bottom : at < b.left || at > b.right))
          continue;
        const low = horiz ? b.left : b.top,
          high = horiz ? b.right : b.bottom;
        if (positive ? low >= axis && low < end : high <= axis && high > end) {
          wall = b;
          side = d ^ 1;
          end = positive ? low : high;
        }
      }
      const q = horiz ? site(end, at) : site(at, end);
      join(p, q);
      wall.sides[side].push(q);
    }
    for (const b of boxes.values()) {
      const [nw, ne, sw, se] = corners(b);
      b.sides[0].push(b.entry);
      b.sides[1].push(b.exit);
      for (const p of [nw, sw, b.entry]) extend(p, 0, b);
      for (const p of [ne, se, b.exit]) extend(p, 1, b);
      for (const p of [nw, ne]) extend(p, 2, b);
      for (const p of [sw, se]) extend(p, 3, b);
    }
    for (const b of [...boxes.values(), frame]) {
      b.sides.forEach((side, i) => {
        side.sort((a, b) => (i < 2 ? a.y - b.y : a.x - b.x));
        for (let j = 1; j < side.length; j++) join(side[j - 1], side[j]);
      });
    }
  }
  return { boxes, clear, build };
}
