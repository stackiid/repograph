import { useLayoutEffect, useEffect, useRef, useMemo, useState } from "react";
import { useReactFlow, useStore, useStoreApi } from "@xyflow/react";
import type { ComputedLayout, NodePosition } from "@/core/graph/layoutEngine";
import { extent, fitBounds } from "./scale/camera";

// Fit the data extent, including when there are no mounted file components.
export function useGraphViewport(
  layout: ComputedLayout,
  offsets: Record<string, NodePosition>,
  selected: string | null,
  request: number,
  canvas: boolean,
  reduced: boolean,
  large: boolean,
  pocket: boolean,
  directoryAnchor?: string,
) {
  const flow = useReactFlow(),
    width = useStore((s) => s.width),
    height = useStore((s) => s.height);
  const store = useStoreApi();
  const [target, setTarget] = useState<NodePosition>();
  const box = useMemo(() => extent(layout, offsets), [layout, offsets]);
  // Apply the change in pane width to the camera center. Resize events
  // include the animated inspector opening and the phone rotating.
  const size = useRef({ width, height });
  useEffect(() => {
    const before = size.current;
    size.current = { width, height };
    if (
      target ||
      (!canvas && !pocket) ||
      (!large && !pocket && !directoryAnchor) ||
      !before.width ||
      !before.height ||
      !width ||
      !height ||
      applied.current !== layout
    )
      return;
    const v = flow.getViewport();
    const original = fitBounds(box, before.width, before.height);
    const fitted =
      large &&
      Math.abs(v.zoom - original.zoom) < 1e-5 &&
      Math.abs(v.x - original.x) < 2 &&
      Math.abs(v.y - original.y) < 2;
    if (width !== before.width || height !== before.height)
      void flow.setViewport(
        fitted
          ? fitBounds(box, width, height)
          : {
              ...v,
              x: v.x + (width - before.width) / 2,
              y: v.y + (height - before.height) / 2,
            },
      );
  }, [width, height, canvas, large, pocket, flow, box, layout, target]);
  const applied = useRef<ComputedLayout | null>(null),
    previous = useRef(0);
  const current = useRef({ selected, offsets, box });
  useEffect(() => {
    current.current = { selected, offsets, box };
  }, [selected, offsets, box]);
  function fit() {
    if (large) void flow.setViewport(fitBounds(box, width, height), { duration: 0 });
    else void flow.fitView({ padding: 0.16, duration: reduced ? 0 : 200 });
  }
  // Move a known large-map selection before painting the old tile.
  useLayoutEffect(() => {
    if (!large || !canvas || !width || !height || !selected || previous.current === request) return;
    const pos = offsets[selected] ?? layout.positions[selected];
    if (!pos) return;
    previous.current = request;
    applied.current = layout;
    const zoom = 1.05;
    void flow.setViewport({
      zoom,
      x: width / 2 - (pos.x + 118) * zoom,
      y: height / 2 - (pos.y + 38) * zoom,
    });
  }, [canvas, large, width, height, selected, request, offsets, layout, flow]);
  useEffect(() => {
    if (
      !canvas ||
      !width ||
      !height ||
      (applied.current === layout && previous.current === request)
    )
      return;
    if (layout.keepCamera && applied.current && previous.current === request) {
      applied.current = layout;
      return;
    }
    const timer = setTimeout(
      () => {
        const { selected, offsets, box } = current.current;
        const center = previous.current !== request && selected;
        previous.current = request;
        applied.current = layout;
        const pos = center && (offsets[center] ?? layout.positions[center]);
        if (pos) {
          void flow.setCenter(pos.x + 118, pos.y + 38, {
            zoom: 1.05,
            duration: reduced || large ? 0 : 200,
          });
          return;
        }
        if (directoryAnchor) {
          const fit = fitBounds(box, width, height);
          const zoom = Math.max(
            width < 560 ? Math.min(0.52, (width - 20) / 616) : 0.56,
            Math.min(1.2, fit.zoom),
          );
          const anchor = layout.positions[directoryAnchor] ?? Object.values(layout.positions)[0];
          if (!anchor) return;
          // Fit each axis independently to retain context without making text too small.
          const overflow = box.width * zoom > width - 12;
          const x = overflow
            ? anchor.x +
              118 +
              (directoryAnchor.startsWith("/") ? Math.min(190, width / zoom / 2 - 150) : 0)
            : box.left + box.width / 2;
          const y = box.height * zoom > height - 48 ? anchor.y + 47 : box.top + box.height / 2;
          void flow.setViewport(
            { x: width / 2 - x * zoom, y: (height - 40) / 2 - y * zoom, zoom },
            { duration: reduced || large ? 0 : 180 },
          );
          return;
        }
        if (large) {
          void flow.setViewport(fitBounds(box, width, height));
          return;
        }
        const nodes = flow.getNodes().filter((n) => n.type === "fileNode");
        if (window.innerWidth < 768 && width < 560 && nodes.length > 6) {
          const scores = new Map<string, number>();
          for (const e of flow.getEdges())
            for (const id of [e.source, e.target]) scores.set(id, (scores.get(id) ?? 0) + 1);
          const hub = nodes.reduce((a, b) =>
            (scores.get(b.id) ?? 0) > (scores.get(a.id) ?? 0) ? b : a,
          );
          void flow.setCenter(hub.position.x + 118, hub.position.y + 44, {
            zoom: 0.64,
            duration: reduced ? 0 : 200,
          });
        } else
          void flow.fitView({
            padding: 0.12,
            duration: reduced || nodes.length >= 100 ? 0 : 200,
          });
      },
      large ? 0 : !reduced && request !== previous.current ? 85 : 55,
    );
    return () => clearTimeout(timer);
  }, [layout, request, canvas, width, height, reduced, large, flow]);
  // One animation owns the camera during selection. Read the current pane
  // size on every frame so an opening inspector cannot interrupt the zoom.
  useEffect(() => {
    if (!target || !large || !canvas) return;
    const before = flow.getViewport();
    const start = performance.now();
    const { x, y } = target;
    const initial = store.getState();
    const originX = (initial.width / 2 - before.x) / before.zoom;
    const originY = (initial.height / 2 - before.y) / before.zoom;
    let frame = 0;
    function tick(now: number) {
      const { width, height } = store.getState();
      const t = reduced ? 1 : Math.min(1, Math.max(0, (now - start) / 220));
      const f = 1 - (1 - t) ** 3;
      const zoom = before.zoom * (0.87 / before.zoom) ** f;
      // Interpolate screen coordinates to avoid a long sideways sweep
      // when the selected file is near the edge of the overview.
      const dx = (x + 118 - originX) * before.zoom * (1 - f);
      const dy = (y + 32 - originY) * before.zoom * (1 - f);
      void flow.setViewport({
        x: width / 2 + dx - (x + 118) * zoom,
        y: height / 2 + dy - (y + 32) * zoom,
        zoom,
      });
      if (t === 1) setTarget(undefined);
      else frame = requestAnimationFrame(tick);
    }
    const cancel = () => setTarget(undefined);
    const el = initial.domNode;
    el?.addEventListener("pointerdown", cancel);
    el?.addEventListener("wheel", cancel);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      el?.removeEventListener("pointerdown", cancel);
      el?.removeEventListener("wheel", cancel);
    };
  }, [target, large, canvas, flow, store, reduced]);
  useEffect(() => setTarget(undefined), [layout, canvas]);
  return { box, fit, locate: setTarget };
}
