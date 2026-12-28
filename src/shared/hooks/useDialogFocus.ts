import { useEffect, useRef, useLayoutEffect } from "react";
import { enterPanel, dismissPanel } from "../ui/overlays/motion";
const focusable =
  'summary,button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href],[tabindex="0"]';
export function useDialogFocus(
  open: boolean,
  close: () => void,
  back?: () => void,
  beforeExit?: () => void,
  backgroundSelector?: string,
) {
  const dialog = useRef<HTMLDivElement>(null);
  const currentClose = useRef(close);
  const dismiss = () => {
    beforeExit?.();
    dismissPanel(dialog.current, close);
  };
  useEffect(() => {
    currentClose.current = back ?? dismiss;
  }, [close, back, beforeExit]);
  useLayoutEffect(() => {
    const panel = dialog.current;
    if (!open || !panel) return;
    const previous = document.activeElement;
    const animated = panel.classList.contains("inset-0") ? panel.firstElementChild : panel;
    const stop = animated instanceof HTMLElement ? enterPanel(animated) : () => {};

    const controls = () =>
      [...panel.querySelectorAll<HTMLElement>(focusable)].filter(
        (el) =>
          el.tabIndex >= 0 &&
          !el.closest("[inert]") &&
          el.getClientRects().length &&
          getComputedStyle(el).visibility !== "hidden",
      );
    const first = panel.querySelector<HTMLElement>("[data-initial-focus]") ?? controls()[0];
    first?.focus();
    // Capture the trigger first. Removing it from the focus order any earlier
    // loses the target for keyboard users when the panel closes.
    const background = backgroundSelector
      ? document.querySelector<HTMLElement>(backgroundSelector)
      : null;
    const restoreBackground = background && !background.inert && !background.contains(panel);
    if (restoreBackground) background.inert = true;
    function handle(event: KeyboardEvent) {
      if (document.querySelector("dialog[open]")) return;
      if (event.key === "Escape") {
        if (
          event.target instanceof HTMLElement &&
          (event.target.matches('[role="combobox"][aria-expanded="true"]') ||
            event.target.closest('[role="menu"]'))
        )
          return;
        event.preventDefault();
        event.stopPropagation();
        currentClose.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = controls(),
        first = items[0],
        last = items[items.length - 1];
      if (!items.length) {
        event.preventDefault();
        return;
      }
      if (!items.some((el) => el === document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
        // Capture the trigger first. Removing it from the focus order any earlier
        // loses the target for keyboard users when the panel closes.
        const background = backgroundSelector
          ? document.querySelector<HTMLElement>(backgroundSelector)
          : null;
        const restoreBackground = background && !background.inert && !background.contains(panel);
        if (restoreBackground) background.inert = true;
      }
    }
    // A disabled control can still be active at mutation time, before the browser
    // delivers blur. Keep keyboard handling inside the dialog through that transition.
    const recovery = new MutationObserver(() => {
      const active = document.activeElement;
      if (!panel.isConnected) return;
      if (
        active === document.body ||
        (active &&
          panel.contains(active) &&
          (active.matches(":disabled") || active.closest("[hidden]")))
      ) {
        const items = controls();
        (items.find((item) => item.hasAttribute("data-initial-focus")) ?? items[0])?.focus();
      }
    });
    recovery.observe(panel, {
      childList: true,
      subtree: true,
      attributeFilter: ["disabled", "hidden"],
    });
    panel.addEventListener("keydown", handle);
    return () => {
      stop();
      recovery.disconnect();
      panel.removeEventListener("keydown", handle);
      if (restoreBackground) background.inert = false;
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [open, backgroundSelector]);
  return { ref: dialog, dismiss };
}
