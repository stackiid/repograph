import { useLayoutEffect, type RefObject } from "react";

// Keep the layer in its dialog for assistive technology. The top layer escapes scrolling panels.
export function useFloating(
  anchor: RefObject<HTMLElement | null>,
  layer: RefObject<HTMLElement | null>,
  open: boolean,
  close: () => void,
) {
  useLayoutEffect(() => {
    const button = anchor.current,
      el = layer.current;
    if (!open || !button || !el) return;
    el.showPopover?.();
    const preferred = Math.min(300, Math.ceil(el.scrollWidth) + 20);
    function place() {
      if (!button || !el) return;
      const viewport = window.visualViewport;
      const r = button.getBoundingClientRect();
      const w = viewport?.width ?? innerWidth,
        h = viewport?.height ?? innerHeight;
      const left = viewport?.offsetLeft ?? 0,
        top = viewport?.offsetTop ?? 0;
      const below = top + h - r.bottom - 14,
        above = r.top - top - 14;
      const up = below < Math.min(el.scrollHeight + 4, 252) && above > below;
      const width = Math.min(w - 16, Math.max(r.width, preferred));
      Object.assign(el.style, {
        width: width + "px",
        maxHeight: Math.max(44, Math.min(320, up ? above : below)) + "px",
        left: Math.max(left + 8, Math.min(left + w - width - 8, r.left)) + "px",
      });
      el.style.top =
        Math.max(
          top + 6,
          Math.min(top + h - el.offsetHeight - 6, up ? r.top - 5 - el.offsetHeight : r.bottom + 5),
        ) + "px";
    }
    function outside(e: Event) {
      if (e.target instanceof Node && !el?.contains(e.target) && !button?.contains(e.target))
        close();
    }
    function scroll(e: Event) {
      if (e.target !== el) place();
    }
    place();
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside, true);
    document.addEventListener("scroll", scroll, true);
    window.addEventListener("resize", place);
    window.visualViewport?.addEventListener("resize", place);
    window.visualViewport?.addEventListener("scroll", place);
    return () => {
      if (el.isConnected && el.hidePopover && el.matches(":popover-open")) el.hidePopover();
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside, true);
      document.removeEventListener("scroll", scroll, true);
      window.removeEventListener("resize", place);
      window.visualViewport?.removeEventListener("resize", place);
      window.visualViewport?.removeEventListener("scroll", place);
    };
  }, [open, anchor, layer, close]);
}
