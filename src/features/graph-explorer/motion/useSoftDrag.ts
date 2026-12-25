import { clearDrop } from "@/core/graph/routing/placement";
import { useEffect, useRef, useState } from "react";
import type { Edge, Node, XYPosition } from "@xyflow/react";

// Positions are view-local. Keep dragged cards and both ends of every link
// on the same animation clock. Only immediate neighbors yield, then return.
export function springStep(value: number, target: number, dt: number) {
  return value + (target - value) * (1 - Math.exp(-dt / 35));
}
type Move = {
  id: string;
  from: XYPosition;
  to: XYPosition;
  pos: XYPosition;
  following: Set<string>;
};
export function useSoftDrag(
  nodes: Node[],
  edges: Edge[],
  layout: object,
  enabled: boolean,
  reduced: boolean,
  commit: (node: Node) => void,
) {
  const drag = useRef<Move | null>(null);
  const frame = useRef(0);
  const [pose, draw] = useState<Move | null>(null);
  useEffect(() => {
    drag.current = null;
    draw(null);
    return () => cancelAnimationFrame(frame.current);
  }, [layout, enabled, reduced]);
  function begin(_: unknown, node: Node) {
    if (!enabled) return;
    cancelAnimationFrame(frame.current);
    const from = nodes.find((n) => n.id === node.id)?.position ?? node.position;
    const following = new Set<string>();
    if (!reduced && nodes.length < 100 && edges.length < 160) {
      for (const { source, target } of edges) {
        if (source === node.id) following.add(target);
        if (target === node.id) following.add(source);
        if (following.size === 12) break;
      }
    }
    const move: Move = {
      id: node.id,
      from,
      to: node.position,
      pos: from,
      following,
    };
    drag.current = move;
    let last = performance.now();
    function tick(t: number) {
      if (drag.current !== move) return;
      const { pos, to } = move,
        dt = Math.max(1, t - last);
      last = t;
      move.pos = { x: springStep(pos.x, to.x, dt), y: springStep(pos.y, to.y, dt) };
      if (Math.hypot(move.pos.x - to.x, move.pos.y - to.y) < 0.3) {
        move.pos = to;
      }
      draw({ ...move });
      if (move.pos !== to) frame.current = requestAnimationFrame(tick);
      else frame.current = 0;
    }
    const follow = (target: XYPosition) => {
      move.to = target;
      if (reduced) {
        move.pos = target;
        draw({ ...move });
        return;
      }
      if (!frame.current) {
        last = performance.now() - 10;
        frame.current = requestAnimationFrame(tick);
      }
    };
    frame.current = 0;
    update.current = follow;
    follow(node.position);
  }
  const update = useRef<(pos: XYPosition) => void>(() => {});
  function onDrag(_: unknown, node: Node) {
    if (enabled && drag.current?.id === node.id) update.current(node.position);
  }
  function end(_: unknown, node: Node) {
    if (!enabled) return;
    const cards = nodes
      .filter((n) => n.type === "fileNode")
      .map((n) => ({ id: n.id, ...n.position, width: 236, height: n.measured?.height ?? 95 }));
    const current = cards.find((c) => c.id === node.id);
    if (current)
      node = {
        ...node,
        position: clearDrop({ ...current, ...node.position }, cards, drag.current?.from ?? current),
      };
    commit(node);
    if (!drag.current || reduced) {
      drag.current = null;
      draw(null);
      return;
    }
    const m = drag.current;

    // Ease the last few pixels into the committed location. Relax neighbors independently.
    const start = performance.now(),
      offset = m.pos;
    cancelAnimationFrame(frame.current);
    function settle(t: number) {
      if (drag.current !== m) return;
      const f = Math.pow(1 - Math.min(1, Math.max(0, t - start) / 205), 3);
      if (!f) {
        drag.current = null;
        draw(null);
        return;
      }
      const mix = (p: XYPosition) => ({
        x: node.position.x + (p.x - node.position.x) * f,
        y: node.position.y + (p.y - node.position.y) * f,
      });
      draw({ ...m, pos: mix(offset), from: mix(m.from) });
      frame.current = requestAnimationFrame(settle);
    }
    frame.current = requestAnimationFrame(settle);
  }
  const output = pose
    ? nodes.map((n) => {
        if (n.id === pose.id) return { ...n, position: pose.pos };
        if (!pose.following.has(n.id)) return n;
        const pull = (v: number) => 22 * Math.tanh(v / 250);
        return {
          ...n,
          position: {
            x: n.position.x + pull(pose.pos.x - pose.from.x),
            y: n.position.y + pull(pose.pos.y - pose.from.y),
          },
        };
      })
    : nodes;
  return {
    nodes: output,
    dragging: pose?.id,
    onNodeDragStart: begin,
    onNodeDrag: onDrag,
    onNodeDragStop: end,
  };
}
