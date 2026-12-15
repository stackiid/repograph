import { useEffect, useRef } from "react";
import { useReactFlow, useStore } from "@xyflow/react";
import type { ComputedLayout, NodePosition } from "@/core/graph/layoutEngine";
// Only fit for new geometry, a changed pane width or an explicit request.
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
  const previous = useRef(0),
    current = useRef({ selected, offsets });
  useEffect(() => {
    current.current = { selected, offsets };
  }, [selected, offsets]);
  useEffect(() => {
    if (!canvas || !width) return;
    const timer = setTimeout(() => {
      const { selected, offsets } = current.current;
      const center = previous.current !== request && selected;
      previous.current = request;
      const pos = center && (offsets[center] ?? layout.positions[center]);
      if (pos)
        void flow.setCenter(pos.x + 118, pos.y + 44, { zoom: 1.05, duration: reduced ? 0 : 240 });
      else void flow.fitView({ padding: 0.18, duration: reduced ? 0 : 240 });
    }, 55);
    return () => clearTimeout(timer);
  }, [layout, request, canvas, width, reduced, flow]);
}
