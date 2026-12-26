import { useCallback, useEffect, useRef, useState } from "react";
import { useReactFlow, type Edge, type Node, type Viewport } from "@xyflow/react";
import { revealDelay, revealOrder } from "./revealOrder";

export function useReplay(layout: object, enabled: boolean, large = false) {
  const flow = useReactFlow();
  const home = useRef<Viewport | null>(null);
  const generation = useRef(0);
  const panel = useRef<HTMLDivElement>(null);
  const running = useRef<Animation[]>([]);
  const [playing, set] = useState(false);
  const stop = useCallback(() => {
    generation.current++;
    if (home.current && panel.current?.isConnected) void flow.setViewport(home.current);
    home.current = null;
    const animations = running.current;
    running.current = [];
    for (const a of animations) a.cancel();
    set(false);
  }, [flow]);
  useEffect(() => stop, [enabled, layout, stop]);
  useEffect(() => {
    if (!playing) return;
    function cancel(event: KeyboardEvent) {
      if (event.key === "Escape") stop();
    }
    document.addEventListener("keydown", cancel);
    document.addEventListener("visibilitychange", stop);
    return () => {
      document.removeEventListener("keydown", cancel);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [playing, stop]);
  async function replay(nodes: Node[], edges: Edge[], root?: string | null, automatic = false) {
    const el = panel.current;
    if (playing) {
      stop();
      return;
    }
    if (!el || !enabled || typeof el.animate !== "function") return;
    const run = ++generation.current;
    set(true);
    if (large) {
      window.setTimeout(() => {
        if (generation.current === run) stop();
      }, 2050);
      return;
    }
    const before = flow.getViewport();
    const bounds = el.getBoundingClientRect();
    const outside = nodes.some((n) => {
      if (n.type !== "fileNode") return false;
      const x = before.x + n.position.x * before.zoom,
        y = before.y + n.position.y * before.zoom;
      return (
        x < 0 ||
        y < 0 ||
        x + 236 * before.zoom > bounds.width ||
        y + 95 * before.zoom > bounds.height
      );
    });
    if (outside && !automatic) {
      home.current = before;
      await flow.fitView({ padding: 0.12, duration: nodes.length < 100 ? 220 : 0 });
      if (generation.current !== run) return;
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
      if (generation.current !== run) return;
    }
    const cards = Array.from(el.querySelectorAll<HTMLElement>(".react-flow__node-fileNode"));
    const list = new Set(cards.map((card) => card.dataset.id));
    const ranks = revealOrder(
      nodes.filter((n) => list.has(n.id)).map((n) => n.id),
      edges,
      root,
    );
    const timing = (id: string) => revealDelay(ranks.get(id) ?? 0, ranks.size);
    const animations: Animation[] = [];
    const links = new Map(edges.map((edge) => [edge.id, edge]));
    // Dense maps use opacity alone to reduce compositing cost.
    const dense = cards.length > 220 || edges.length > 420;
    for (const card of cards) {
      const start = timing(card.dataset.id!);
      animations.push(
        card.animate(
          dense
            ? [{ opacity: 0 }, { opacity: 1 }]
            : [
                { opacity: 0, scale: "0.34" },
                { opacity: 1, scale: "1.036", offset: 0.72 },
                { opacity: 1, scale: "1" },
              ],
          {
            duration: dense ? 220 : 510,
            delay: start,
            easing: "cubic-bezier(.22,.78,.26,1)",
            fill: "backwards",
          },
        ),
      );
    }
    for (const line of el.querySelectorAll<SVGGElement>(".react-flow__edge")) {
      const edge = links.get(line.dataset.id!);
      if (!edge) continue;
      const start = Math.max(timing(edge.source), timing(edge.target));
      animations.push(
        line.animate([{ opacity: 0 }, { opacity: 1 }], {
          delay: start + 110,
          duration: 320,
          fill: "backwards",
        }),
      );
    }
    running.current = animations;
    void Promise.allSettled(animations.map((a) => a.finished)).then(() => {
      if (running.current !== animations) return;
      if (home.current) {
        const viewport = home.current;
        home.current = null;
        void flow.setViewport(viewport, { duration: 230 });
      }
      stop();
    });
  }
  return { panel, playing, replay, stop };
}
