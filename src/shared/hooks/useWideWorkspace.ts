import { useLayoutEffect, useState } from "react";
import { desktop } from "@/features/settings/panes";

export function useWideWorkspace() {
  const [size, set] = useState(() => ({
    width: window.innerWidth,
    wide: desktop(window.innerWidth),
  }));
  useLayoutEffect(() => {
    const resize = () =>
      set((prev) => ({ width: window.innerWidth, wide: desktop(window.innerWidth, prev.wide) }));
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  return size;
}
