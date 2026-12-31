import { useMemo } from "react";
import { useStore } from "@xyflow/react";
import { DETAIL_ZOOM } from "./camera";
import type { NodePosition } from "@/core/graph/layoutEngine";

// Reconcile a padded tile only when the camera enters a new cell. A pan
// inside a cell is a transform, not a React update for the entire graph.
export function useWindow(large: boolean) {
  const key = useStore((s) => {
    if (!large) return "all";
    const [x, y, z] = s.transform;
    if (z < DETAIL_ZOOM || !s.width || !s.height) return "map";
    return [
      Math.floor(-x / z / 128),
      Math.floor(-y / z / 96),
      Math.ceil((s.width - x) / z / 128),
      Math.ceil((s.height - y) / z / 96),
    ].join(",");
  });
  return useMemo(() => {
    if (key === "all") return { overview: false, contains: () => true };
    if (key === "map") return { overview: true, contains: () => false };
    const [a, b, c, d] = key.split(",").map(Number);
    return {
      overview: false,
      contains: ({ x, y }: NodePosition, w = 236, h = 120) =>
        x + w > a * 128 - 40 &&
        x < c * 128 + 40 &&
        y + h > b * 96 - 32 &&
        y < d * 96 + 32,
    };
  }, [key]);
}
