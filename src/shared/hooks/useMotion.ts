import { useEffect, useRef, useSyncExternalStore } from "react";

export type MotionPreference = "system" | "full" | "reduced";

export function shouldReduceMotion(pref: MotionPreference): boolean {
  if (pref === "reduced") return true;
  if (pref === "full") return false;
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  return false;
}

function listen(listener: () => void) {
  const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  media?.addEventListener("change", listener);
  return () => media?.removeEventListener("change", listener);
}
export function useReducedMotion(pref: MotionPreference) {
  return useSyncExternalStore(
    listen,
    () => shouldReduceMotion(pref),
    () => true,
  );
}
export function useEntrance<T extends HTMLElement>(
  dependencyKey: string | number | boolean,
  motionPref: MotionPreference,
) {
  const reduced = useReducedMotion(motionPref);
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;

    if (typeof el.animate !== "function") return;
    const entrance = el.animate(
      [
        { opacity: 0, transform: "translateY(6px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 200, easing: "ease-out" },
    );
    return () => entrance.cancel();
  }, [dependencyKey, reduced]);

  return ref;
}
