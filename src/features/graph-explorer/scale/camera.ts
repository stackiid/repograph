import type { ComputedLayout, NodePosition } from "@/core/graph/layoutEngine";
export const DETAIL_ZOOM = 0.37;
export const MIN_ZOOM = 0.00001;
export function extent(layout: ComputedLayout, offsets: Record<string, NodePosition>) {
  let left = Infinity,
    right = -Infinity,
    top = Infinity,
    bottom = -Infinity;
  function add(x: number, y: number, w: number, h: number) {
    left = Math.min(x, left);
    top = Math.min(y, top);
    right = Math.max(x + w, right);
    bottom = Math.max(y + h, bottom);
  }
  for (const [id, p] of Object.entries(layout.positions)) {
    const v = offsets[id] ?? p;
    add(v.x, v.y, 236, 112);
  }
  for (const c of layout.clusters) add(c.x, c.y, c.width, c.height);
  return { left: left - 58, top: top - 65, width: right - left + 116, height: bottom - top + 130 };
}
export function fitBounds(box: ReturnType<typeof extent>, width: number, height: number) {
  const inset = height > 260 ? 62 : 22,
    top = width < 740 && height > 180 ? 38 : 12;
  const zoom = Math.max(
    MIN_ZOOM,
    Math.min(1.55, (width - 24) / box.width, (height - inset - top) / box.height),
  );
  return {
    zoom,
    x: width / 2 - (box.left + box.width / 2) * zoom,
    y: (height - inset + top) / 2 - (box.top + box.height / 2) * zoom,
  };
}
