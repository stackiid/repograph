import { createContext, useMemo } from "react";
import { useStore, type Node } from "@xyflow/react";
import { makeRouter } from "@/core/graph/routing/route";
import type { NodePosition } from "@/core/graph/layoutEngine";
export const Routing = createContext<ReturnType<typeof makeRouter> | null>(null);
export function useRoutes(
  positions: Record<string, NodePosition>,
  offsets: Record<string, NodePosition>,
  compact: boolean,
  moving: Node[] | null,
) {
  const height =
    useStore(
      (s) => s.nodes.find((n) => n.type === "fileNode" && n.measured?.height)?.measured?.height,
    ) ?? (compact ? 54 : 95);
  return useMemo(() => {
    const cards = moving
      ? moving
          .filter((n) => n.type === "fileNode")
          .map((n) => ({ id: n.id, ...n.position, width: 236, height }))
      : Object.keys(positions).map((id) => ({
          id,
          ...(offsets[id] ?? positions[id]),
          width: 236,
          height,
        }));
    return makeRouter(cards);
  }, [positions, offsets, moving, height]);
}
