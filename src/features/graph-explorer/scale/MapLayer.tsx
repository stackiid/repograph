import {
  useLayoutEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  type Ref,
} from "react";
import { useReactFlow, useStoreApi } from "@xyflow/react";
import { colors, detail, overview, reset } from "./paint";
import { createScene, pick, type Focus, type Trace } from "./scene";
import { type extent } from "./camera";
import { revealOrder } from "../motion/revealOrder";
import "./map.css";

export type Picker = { at: (x: number, y: number) => ReturnType<typeof pick> };
interface Props {
  inputs: Parameters<typeof createScene>;
  box: ReturnType<typeof extent>;
  focus: Focus;
  overviewMode: boolean;
  picker: Ref<Picker>;
  playing: boolean;
  reduced: boolean;
  waiting: boolean;
  minimap: boolean;
}
export function MapLayer({
  inputs,
  box,
  focus,
  overviewMode,
  picker,
  playing,
  reduced,
  waiting,
  minimap,
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null),
    dots = useRef<SVGSVGElement>(null);
  const mini = useRef<HTMLCanvasElement>(null),
    percent = useRef<HTMLSpanElement>(null);
  const api = useStoreApi(),
    flow = useReactFlow();
  const [cards, files, routes, edges, appearance] = inputs;
  const scene = useMemo(
    () => createScene(cards, files, routes, edges, appearance),
    [cards, files, routes, edges, appearance],
  );
  // In detail view the small navigator is a stable topological map. Reuse its
  // base layer across jumps. Live viewport and selected location draw on top.
  const navigatorMap = useMemo(() => {
    let cached: HTMLCanvasElement | undefined;
    let colorsKey = "";
    return (palette: ReturnType<typeof colors>) => {
      const key = JSON.stringify(palette);
      if (!cached || key !== colorsKey) {
        cached = overview(
          scene,
          box,
          palette,
          {
            node: null,
            edge: null,
            neighbors: new Set(),
            path: new Set(),
            relevant: new Set(),
          },
          false,
        );
        colorsKey = key;
      }
      return cached;
    };
  }, [scene, box]);
  useImperativeHandle(
    picker,
    () => ({ at: (x, y) => pick(scene, x, y, flow.getZoom(), overviewMode) }),
    [scene, flow, overviewMode],
  );
  const planReady = routes.length === edges.length;
  useLayoutEffect(() => {
    const el = canvas.current!;
    let palette = colors(el),
      atlas: HTMLCanvasElement | undefined;
    let frame = 0,
      last = -100,
      labels = false;
    const start = performance.now();
    let previous: Trace[] = [];
    const animate = playing && !reduced && !waiting;
    const ranks = animate
      ? revealOrder(
          cards.map((c) => c.id),
          edges,
          focus.node,
        )
      : null;
    function draw(time: number) {
      frame = 0;
      const {
        transform: [x, y, z],
        width,
        height,
      } = api.getState();
      if (!width || !height) return;
      const g = reset(el, width, height);
      const progress = animate
        ? Math.min(1, Math.max(0, (time - start) / 1750))
        : 1;
      if ((overviewMode || minimap) && (!atlas || labels !== z >= 0.2)) {
        labels = z >= 0.2;
        atlas = overviewMode
          ? overview(scene, box, palette, focus, labels)
          : navigatorMap(palette);
      }
      let signals: Trace[] = [];
      if (overviewMode && atlas) {
        const w = box.width * z,
          h = box.height * z;
        g.globalAlpha = Math.min(1, 0.08 + progress * 1.7);
        g.drawImage(atlas, box.left * z + x, box.top * z + y, w, h);
        if (ranks && progress < 1) {
          g.globalAlpha = 1;
          g.fillStyle = palette.paper;
          for (const c of cards) {
            const rank = (ranks.get(c.id) ?? 0) / cards.length;
            if (rank < progress - 0.06) continue;
            const cx = c.x * z + x,
              cy = c.y * z + y,
              cw = c.width * z,
              ch = c.height * z;
            g.fillRect(cx - 1, cy - 1, cw + 2, ch + 2);
            if (rank > progress) continue;
            const f = Math.min(1, (progress - rank) / 0.06);
            g.fillStyle = palette.accent;
            g.fillRect(
              cx + (cw * (1 - f)) / 2,
              cy + (ch * (1 - f)) / 2,
              cw * f,
              ch * f,
            );
            g.fillStyle = palette.paper;
          }
        }
      } else
        signals = detail(
          g,
          scene,
          palette,
          focus,
          x,
          y,
          z,
          width,
          height,
          appearance.labels === "all",
        );
      if (percent.current)
        percent.current.textContent = (z * 100).toFixed(z < 0.01 ? 2 : 0) + "%";
      if (mini.current && atlas) {
        const m = mini.current,
          ctx = reset(m, 148, 96),
          r = Math.min(140 / box.width, 88 / box.height);
        const a = (148 - box.width * r) / 2,
          b = (96 - box.height * r) / 2;
        ctx.drawImage(atlas, a, b, box.width * r, box.height * r);
        const selected =
          focus.node && scene.cards.find((c) => c.id === focus.node);
        if (selected) {
          ctx.fillStyle = palette.accent;
          ctx.fillRect(
            a + (selected.x + selected.width / 2) * r - 2,
            b + (selected.y + selected.height / 2) * r - 2,
            4,
            4,
          );
        }
        ctx.strokeStyle = palette.accent;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(
          a + (-x / z - box.left) * r,
          b + (-y / z - box.top) * r,
          (width * r) / z,
          (height * r) / z,
        );
      }
      if (dots.current && !reduced && !waiting) {
        dots.current.setAttribute(
          "viewBox",
          [-x / z, -y / z, width / z, height / z].join(" "),
        );
        if (
          previous.length !== signals.length ||
          signals.some((t, i) => t !== previous[i])
        ) {
          previous = signals;
          dots.current.replaceChildren(
            ...signals.map((t, i) => {
              const node = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "path",
              );
              node.setAttribute("d", t.geometry().d);
              node.setAttribute("class", "rg-signal");
              node.setAttribute("fill", "none");
              node.setAttribute("pathLength", "100");
              node.setAttribute("stroke-width", "5.5");
              node.setAttribute("stroke-dasharray", ".16 99.84");
              node.setAttribute("stroke-linecap", "round");
              node.style.animationDelay = -i * 291 + "ms";
              if (t.e.inCycle) node.dataset.cycle = "true";
              return node;
            }),
          );
        }
      }
      if (progress < 1) {
        last = time;
        frame = requestAnimationFrame(tick);
      }
    }
    function tick(t: number) {
      if (animate && t - last < 30) {
        frame = requestAnimationFrame(tick);
        return;
      }
      draw(t);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(tick);
    }
    const unsubscribe = api.subscribe((s, prev) => {
      if (
        s.transform !== prev.transform ||
        s.width !== prev.width ||
        s.height !== prev.height
      )
        schedule();
    });
    const theme = new MutationObserver(() => {
      palette = colors(el);
      atlas = undefined;
      schedule();
    });
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });
    draw(performance.now());
    const overlay = dots.current;
    return () => {
      unsubscribe();
      cancelAnimationFrame(frame);
      theme.disconnect();
      overlay?.replaceChildren();
    };
  }, [
    api,
    navigatorMap,
    scene,
    box,
    focus,
    overviewMode,
    playing,
    reduced,
    waiting,
    minimap,
    appearance,
    cards,
    edges,
  ]);
  return (
    <>
      <canvas
        className="map-layer"
        ref={canvas}
        aria-hidden="true"
        data-count={cards.length}
        data-routes={routes.length}
        data-ready={planReady || undefined}
        data-view={overviewMode ? "overview" : "detail"}
      />
      <svg
        ref={dots}
        className="map-beads"
        aria-hidden="true"
        preserveAspectRatio="none"
      />
      {overviewMode && (
        <div className="map-guide">
          <span ref={percent} />{" "}
          {planReady ? "Select a file to zoom in" : "Routing connections..."}
        </div>
      )}
      {minimap && (
        <canvas
          className="map-thumbnail nodrag nopan nowheel"
          ref={mini}
          aria-hidden="true"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            go(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId))
              go(e.clientX, e.clientY);
          }}
          onWheel={(e) =>
            void flow.zoomTo(flow.getZoom() * (e.deltaY > 0 ? 0.85 : 1.15))
          }
        />
      )}
    </>
  );
  function go(x: number, y: number) {
    const r = mini.current!.getBoundingClientRect();
    const ratio = Math.min(140 / box.width, 88 / box.height);
    void flow.setCenter(
      box.left +
        box.width / 2 +
        ((x - r.left - r.width / 2) * 148) / r.width / ratio,
      box.top +
        box.height / 2 +
        ((y - r.top - r.height / 2) * 96) / r.height / ratio,
      { zoom: flow.getZoom() },
    );
  }
}
