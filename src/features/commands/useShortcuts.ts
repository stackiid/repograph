import { useEffect } from "react";
export function paletteShortcut(event: KeyboardEvent) {
  if (
    event.defaultPrevented ||
    event.isComposing ||
    event.altKey ||
    event.shiftKey ||
    event.repeat ||
    event.metaKey === event.ctrlKey ||
    event.key.toLowerCase() !== "k"
  )
    return false;
  const target = event.target;
  if (
    target instanceof Element &&
    (target.closest(
      'input,textarea,select,[contenteditable],[role="textbox"],[role="searchbox"],[role="combobox"],[role="spinbutton"],[role="listbox"]',
    ) ||
      (target instanceof HTMLElement && target.isContentEditable))
  )
    return false;
  return !document.querySelector('[role="dialog"],[role="alertdialog"],dialog[open]');
}
export function useShortcuts(open: (enabled: boolean) => void, enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    function handle(event: KeyboardEvent) {
      if (paletteShortcut(event)) {
        event.preventDefault();
        open(true);
      }
    }
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [open, enabled]);
}
