import { ViewportPortal } from "@xyflow/react";
import { useMemo } from "react";
import type { Card } from "@/core/graph/routing/corridors";
import { makeRouter } from "@/core/graph/routing/route";
import type { FolderProjection } from "@/core/graph/folderMap";

// One non-interactive layer. Containment does not participate in edge picking.
export function FolderBranches({
  map,
  cards,
  free,
}: {
  map: FolderProjection;
  cards: Card[];
  free: boolean;
}) {
  const path = useMemo(() => {
    const boxes = new Map(cards.map((c) => [c.id, c]));
    const route = free && cards.length < 200 ? makeRouter(cards) : null;
    const groups = new Map<string, Card[]>();
    for (const { parent, child } of map.branches) {
      const dest = boxes.get(child);
      if (!dest) continue;
      const children = groups.get(parent) ?? [];
      children.push(dest);
      groups.set(parent, children);
    }
    const strokes: string[] = [];
    for (const [id, children] of groups) {
      const box = boxes.get(id);
      if (!box) continue;
      if (route) {
        for (const c of children) {
          const line = route("contains:" + c.id, id, c.id);
          if (line) strokes.push(line.d);
        }
        continue;
      }
      const x = box.x + box.width,
        y = box.y + box.height / 2;
      const top = children[0].y - 26,
        first = children[0].x - 54;
      strokes.push(`M${x} ${y}H${first}`);
      const columns = new Map<number, number[]>();
      for (const c of children) {
        const rail = c.x - 54,
          mid = c.y + c.height / 2;
        const ys = columns.get(rail) ?? [];
        ys.push(mid);
        columns.set(rail, ys);
        strokes.push(`M${rail} ${mid}H${c.x}`);
      }
      for (const [rail, ys] of columns) {
        const base = rail === first ? y : top;
        strokes.push(`M${rail} ${Math.min(base, ...ys)}V${Math.max(base, ...ys)}`);
      }
      if (columns.size > 1) strokes.push(`M${first} ${y}V${top}H${Math.max(...columns.keys())}`);
    }
    return strokes.join("");
  }, [map, cards, free]);
  return path ? (
    <ViewportPortal>
      <svg aria-hidden="true" width="1" height="1" className="folder-branches">
        <path d={path} />
      </svg>
    </ViewportPortal>
  ) : null;
}
