import { useEffect, useRef } from "react";
import gsap from "gsap";

export type MotionPreference = "system" | "full" | "reduced";

export function shouldReduceMotion(pref: MotionPreference): boolean {
  if (pref === "reduced") return true;
  if (pref === "full") return false;
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  return false;
}

export function useGsapEntrance<T extends HTMLElement>(
  dependencyKey: string | number | boolean,
  motionPref: MotionPreference
) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || shouldReduceMotion(motionPref)) return;

    const tween = gsap.fromTo(
      el,
      { opacity: 0, y: 6 },
      { opacity: 1, y: 0, duration: 0.22, ease: "power2.out", clearProps: "transform" }
    );

    return () => {
      tween.kill();
    };
  }, [dependencyKey, motionPref]);

  return ref;
}
