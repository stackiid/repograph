import { useLayoutEffect, type RefObject } from "react";

// Mobile browsers can shrink the visual viewport without resizing the page
// when the on-screen keyboard opens. Keep the input and results together.
export function usePaletteViewport(ref: RefObject<HTMLElement | null>, open: boolean) {
  useLayoutEffect(() => {
    const el = ref.current;
    const viewport = window.visualViewport;
    if (!open || !el || !viewport) return;
    const sync = () => {
      if (viewport.scale !== 1) return;
      el.style.setProperty("--palette-height", viewport.height + "px");
      el.style.setProperty("--palette-top", viewport.offsetTop + "px");
    };
    sync();
    viewport.addEventListener("resize", sync);
    viewport.addEventListener("scroll", sync);
    return () => {
      viewport.removeEventListener("resize", sync);
      viewport.removeEventListener("scroll", sync);
    };
  }, [ref, open]);
}
