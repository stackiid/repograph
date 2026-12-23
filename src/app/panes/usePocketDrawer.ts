import { useCallback, useLayoutEffect, useRef, useState } from "react";

type Drawer = "left" | "right" | "none";
// One browser entry for the open sheet, even when a file switches sides.
// History contains no path, selection or query.
export function usePocketDrawer(wide: boolean) {
  const [drawer, set] = useState<Drawer>("none");
  const trigger = useRef<HTMLElement | null>(null);
  const change = useCallback((value: Drawer) => {
    if (value === "none") {
      if (history.state?.rgSheet) history.back();
      set("none");
      return;
    }
    if (!history.state?.rgSheet) {
      trigger.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      history.pushState({ rgSheet: true }, "", location.href);
    }
    set(value);
  }, []);
  useLayoutEffect(() => {
    const back = () => {
      if (history.state?.rgSheet) {
        set("left");
        return;
      }
      set("none");
      if (trigger.current?.isConnected && !document.querySelector('[role="dialog"],dialog[open]'))
        trigger.current.focus({ preventScroll: true });
      trigger.current = null;
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  useLayoutEffect(() => {
    if (wide && drawer !== "none") change("none");
  }, [wide, drawer, change]);
  return [drawer, change] as const;
}
