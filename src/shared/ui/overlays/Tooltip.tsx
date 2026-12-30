import { useEffect, useRef } from "react";

// One delegated hint for the whole document, including portaled controls.
export function Tooltip() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bubble = ref.current!;
    let active: HTMLElement | null = null,
      timer = 0;
    function hide() {
      window.clearTimeout(timer);
      if (active && active.getAttribute("aria-describedby") === bubble.id)
        active.removeAttribute("aria-describedby");
      active = null;
      bubble.hidden = true;
    }
    let leaveTimer = 0;
    let touch = false;
    // Mobile layout changes can synthesize a mouse hover after a tap. Only
    // genuine hover-capable pointers or keyboard navigation may show hints.
    const supportsHover = window.matchMedia("(any-hover: hover)");
    function pointer(e: Event) {
      touch = e instanceof PointerEvent && (e.pointerType === "touch" || !supportsHover.matches);
      hide();
    }
    function show(e: Event) {
      // Touch may dispatch a delayed focusin on newly opened drawer controls.
      if (e instanceof PointerEvent) {
        if (e.pointerType === "touch" || !supportsHover.matches) {
          pointer(e);
          return;
        }
        touch = false;
      }
      if (touch) return;
      if (e.target === bubble) {
        window.clearTimeout(leaveTimer);
        return;
      }
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-hint]") : null;
      if (!el || !el.dataset.hint || el.matches(":disabled")) return;
      window.clearTimeout(leaveTimer);
      if (el === active) return;
      if (e.type === "focusin" && !el.matches(":focus-visible")) return;
      hide();
      active = el;
      timer = window.setTimeout(() => {
        if (
          !el.isConnected ||
          !el.getClientRects().length ||
          document.querySelector("dialog[open]")
        )
          return hide();
        bubble.textContent = el.dataset.hint || "";
        bubble.hidden = false;
        if (!el.hasAttribute("aria-describedby")) el.setAttribute("aria-describedby", bubble.id);
        const r = el.getBoundingClientRect();
        bubble.style.left =
          Math.max(
            8,
            Math.min(
              innerWidth - bubble.offsetWidth - 8,
              r.left + (r.width - bubble.offsetWidth) / 2,
            ),
          ) + "px";
        bubble.style.top =
          Math.max(
            6,
            r.top > bubble.offsetHeight + 12
              ? r.top - bubble.offsetHeight - 7
              : Math.min(innerHeight - bubble.offsetHeight - 8, r.bottom + 7),
          ) + "px";
      }, 400);
    }
    function leave(e: Event) {
      if (
        e instanceof MouseEvent &&
        e.relatedTarget instanceof Node &&
        active?.contains(e.relatedTarget)
      )
        return;
      window.clearTimeout(leaveTimer);
      leaveTimer = window.setTimeout(hide, 130);
    }
    function key(e: KeyboardEvent) {
      touch = false;
      if (active && e.key === "Escape" && !bubble.hidden && !active.closest('[role="dialog"]')) {
        e.preventDefault();
        e.stopPropagation();
      }
      hide();
    }
    document.addEventListener("keydown", key, true);
    const events: Record<string, EventListener> = {
      pointerover: show,
      pointerout: leave,
      focusin: show,
      focusout: hide,
      pointerdown: pointer,
      scroll: hide,
    };
    for (const [event, fn] of Object.entries(events)) document.addEventListener(event, fn, true);
    return () => {
      window.clearTimeout(leaveTimer);
      hide();
      document.removeEventListener("keydown", key, true);
      for (const [event, fn] of Object.entries(events))
        document.removeEventListener(event, fn, true);
    };
  }, []);
  return <div className="ui-tip" ref={ref} id="rg-control-hint" role="tooltip" hidden />;
}
