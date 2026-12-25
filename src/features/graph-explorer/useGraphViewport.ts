import { useEffect, useRef } from "react";
import { useReactFlow, useStore } from "@xyflow/react";
import type { ComputedLayout, NodePosition } from "@/core/graph/layoutEngine";
// Fit new geometry or an explicit request. Keep the camera during pane and view changes.
// Reading the latest selection at execution avoids replaying a previous jump on every click.
export function useGraphViewport(
  layout: ComputedLayout,
  offsets: Record<string, NodePosition>,
  selected: string | null,
  request: number,
  canvas: boolean,
  reduced: boolean,
) {
  const flow = useReactFlow(),
    width = useStore((s) => s.width);
  const applied = useRef<ComputedLayout | null>(null);
  const previous = useRef(0),
    current = useRef({ selected, offsets });
  useEffect(() => {
    current.current = { selected, offsets };
  }, [selected, offsets]);
  useEffect(() => {
    if (!canvas || !width || (layout === applied.current && request === previous.current)) return;
    const timer = setTimeout(
      () => {
        const { selected, offsets } = current.current;
        const center = previous.current !== request && selected;
        previous.current = request;
        applied.current = layout;
        const pos = center && (offsets[center] ?? layout.positions[center]);
        if (pos)
          void flow.setCenter(pos.x + 118, pos.y + 44, {
            zoom: 1.05,
            duration: reduced || flow.getNodes().length >= 100 ? 0 : 200,
          });
        else {
          // On phones open around the most connected file. Fit remains available for the whole map.
          const nodes = flow.getNodes().filter((n) => n.type === "fileNode");
          const phone = window.innerWidth < 768 && width < 560;
          // An extremely long chain can collapse to a hairline at Fit scale.
          // Open a usable neighborhood and keep the explicit Fit action intact.
          const bounds = nodes.length >= 100 ? flow.getNodesBounds(nodes) : null;
          const narrow =
            bounds && (bounds.width > width * 5 || bounds.height > window.innerHeight * 4);
          if ((phone || narrow) && nodes.length > 6) {
            const scores = new Map<string, number>();
            for (const edge of flow.getEdges()) {
              for (const id of [edge.source, edge.target])
                scores.set(id, (scores.get(id) ?? 0) + 1);
            }
            const hub = nodes.reduce((a, b) =>
              (scores.get(b.id) ?? 0) > (scores.get(a.id) ?? 0) ? b : a,
            );
            void flow.setCenter(hub.position.x + 118, hub.position.y + 44, {
              zoom: phone ? 0.64 : 0.72,
              duration: reduced || flow.getNodes().length >= 100 ? 0 : 200,
            });
          } else
            void flow.fitView({
              padding: 0.12,
              duration: reduced || flow.getNodes().length >= 100 ? 0 : 200,
            });
        }
      },
      !reduced && request !== previous.current ? 85 : 55,
    );
    return () => clearTimeout(timer);
  }, [layout, request, canvas, width, reduced, flow]);
}
