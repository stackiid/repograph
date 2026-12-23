import { useEffect, useState } from "react";
import type { GraphView } from "@/core/graph/grouping";

// Preview the connected paths without mutating graph data, layout, history or the pinned inspector.
export function useFileTrace(view: GraphView) {
  const [preview, show] = useState<string | null>(null);
  useEffect(() => {
    const body = document.querySelector<HTMLElement>(".editor-body");
    if (!body) return;
    let hover: string | null = null,
      keyboard: string | null = null,
      frame = 0;
    const selector = ".react-flow__node-fileNode,[data-file]";
    const file = (el: EventTarget | null) => {
      if (!(el instanceof Element)) return null;
      const node = el.closest<HTMLElement>(selector);
      return node?.dataset.file ?? node?.dataset.id ?? null;
    };
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const id = hover ?? keyboard;
        const key = id && (view.owners.get(id) ?? id);
        show(key && view.nodes.some((n) => n.id === key) ? key : null);
      });
    };
    function enter(e: PointerEvent) {
      if (e.pointerType === "touch" || e.buttons) return;
      hover = file(e.target);
      update();
    }
    function leave(e: PointerEvent) {
      hover = file(e.relatedTarget);
      update();
    }
    function focus(e: FocusEvent) {
      keyboard =
        e.target instanceof Element && e.target.matches(":focus-visible") ? file(e.target) : null;
      update();
    }
    function blur() {
      keyboard = null;
      update();
    }
    const clear = () => {
      hover = null;
      keyboard = null;
      update();
    };
    body.addEventListener("pointerover", enter);
    body.addEventListener("pointerout", leave);
    body.addEventListener("pointerdown", clear);
    body.addEventListener("focusin", focus);
    body.addEventListener("focusout", blur);
    return () => {
      cancelAnimationFrame(frame);
      body.removeEventListener("pointerover", enter);
      body.removeEventListener("pointerout", leave);
      body.removeEventListener("pointerdown", clear);
      body.removeEventListener("focusin", focus);
      body.removeEventListener("focusout", blur);
      show(null);
    };
  }, [view]);
  return preview;
}
