import { createContext, useMemo } from "react";
import { useStore, type Node } from "@xyflow/react";
import { makeRouter, type Shape, type Route } from "@/core/graph/routing/route";
import type { NodePosition } from "@/core/graph/layoutEngine";
import { pipeRoute, type Wire } from "@/core/graph/routing/pipelines";
import { usePipes } from "../scale/usePipes";
type Compute = (
  id: string,
  source: string,
  target: string,
  shape?: Shape,
  text?: string,
) => (Route & { junction?: NodePosition; stem?: string }) | undefined;
export const Routing = createContext<Compute | null>(null);
export function useRoutes(
  positions: Record<string, NodePosition>,
  offsets: Record<string, NodePosition>,
  compact: boolean,
  moving: Node[] | null,
  links: Wire[],
  large: boolean,
) {
  const measured = useStore((s) =>
    large
      ? undefined
      : s.nodes.find((n) => n.type === "fileNode" && n.measured?.height)?.measured?.height,
  );
  const height = measured ?? (compact ? 54 : 95);
  const free = !large ? moving : null;
  const cards = useMemo(
    () =>
      free
        ? free
            .filter((n) => n.type === "fileNode")
            .map((n) => ({ id: n.id, ...n.position, width: 236, height }))
        : Object.keys(positions).map((id) => ({
            id,
            ...(offsets[id] ?? positions[id]),
            width: 236,
            height,
          })),
    [positions, offsets, free, height],
  );
  const paths = usePipes(cards, links, large);
  const compute = useMemo<Compute | null>(() => {
    if (large) return null;
    if (moving || Object.keys(offsets).length) return makeRouter(cards);
    const byId = new Map(paths.map((p) => [p.id, p]));
    return (id, _a, _b, style, text) => {
      const p = byId.get(id);
      return p ? pipeRoute(p, style, text) : undefined;
    };
  }, [paths, cards, offsets, moving, large]);
  return { compute, cards, paths };
}
