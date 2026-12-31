import { createContext, useMemo } from "react";
import { useStore, type Node } from "@xyflow/react";
import { rounded, type Shape, type Route } from "@/core/graph/routing/route";
import type { NodePosition } from "@/core/graph/layoutEngine";
import { pipeRoute, type Wire } from "@/core/graph/routing/pipelines";
import { branchRails, type Branch } from "@/core/graph/routing/branchRails";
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
  branches?: readonly Branch[],
  carried = false,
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

  // Containment participates in routing only. Keep it out of interaction,
  // evidence, selection, statistics and source-related actions.
  // When dragging, the structural grid no longer describes free space.
  // Route those branches as separate wires together with the dependencies.
  const fixed = !!branches?.length && !carried && !moving && !Object.keys(offsets).length;
  const network = useMemo(
    () =>
      !fixed && branches?.length
        ? links.concat(
            branches.map(({ parent, child }, i) => ({
              id: "\0branch:" + i,
              source: parent,
              target: child,
            })),
          )
        : links,
    [branches, links, fixed],
  );
  const routed = usePipes(cards, network, large);
  const { paths, branchPath } = useMemo(() => {
    if (network === links)
      return {
        paths: routed,
        branchPath:
          fixed && branches
            ? branchRails(cards, branches)
                .map((ps) => rounded(ps, 0))
                .join(" ")
            : "",
      };
    const paths = [],
      strokes = [];
    for (const line of routed) {
      if (line.id.startsWith("\0branch:")) strokes.push(rounded(line.points, 9));
      else paths.push(line);
    }
    return { paths, branchPath: strokes.join(" ") };
  }, [routed, network, links, cards, branches, fixed]);
  const compute = useMemo<Compute | null>(() => {
    if (large) return null;

    const byId = new Map(paths.map((p) => [p.id, p]));
    return (id, _a, _b, style, text) => {
      const p = byId.get(id);
      return p ? pipeRoute(p, style, text) : undefined;
    };
  }, [paths, large]);
  return { compute, cards, paths, branchPath };
}
