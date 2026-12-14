import { useEffect, useRef } from "react";
const focusable =
  'button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href],[tabindex="0"]';
export function useDialogFocus(open: boolean, close: () => void) {
  const dialog = useRef<HTMLDivElement>(null);
  const currentClose = useRef(close);
  useEffect(() => {
    currentClose.current = close;
  }, [close]);
  useEffect(() => {
    const panel = dialog.current;
    if (!open || !panel) return;
    const previous = document.activeElement;
    const controls = () =>
      [...panel.querySelectorAll<HTMLElement>(focusable)].filter(
        (el) => el.getClientRects().length,
      );
    const first = panel.querySelector<HTMLElement>("[data-initial-focus]") ?? controls()[0];
    first?.focus();
    function handle(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        currentClose.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = controls(),
        first = items[0],
        last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
    panel.addEventListener("keydown", handle);
    return () => {
      panel.removeEventListener("keydown", handle);
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [open]);
  return dialog;
}
