import { useSyncExternalStore } from "react";
import { record } from "@/core/contracts/guards";
import type { GuideStep } from "../onboarding/FirstUse";
export interface Display {
  color: "light" | "dark" | "system";
  size: "normal" | "large" | "larger";
  shortcut: boolean;
}
export function readGuide(v: unknown): GuideStep {
  return v === 1 || v === 2 || v === "done" || v === "skipped" ? v : 0;
}
export function readDisplay(raw: unknown, legacy?: unknown): Display {
  const v = record(raw) ? raw : {};
  return {
    color:
      v.color === "system" || (v.color == null && legacy !== "dark" && legacy !== "light")
        ? "system"
        : v.color === "light" || (!v.color && legacy === "light")
          ? "light"
          : "dark",
    size: v.size === "large" || v.size === "larger" ? v.size : "normal",
    shortcut: v.shortcut !== false,
  };
}
const query = "(prefers-color-scheme: dark)";
function listen(update: () => void) {
  const q = window.matchMedia?.(query);
  q?.addEventListener("change", update);
  return () => q?.removeEventListener("change", update);
}
export function useTheme(color: Display["color"]) {
  const dark = useSyncExternalStore(
    listen,
    () => window.matchMedia?.(query).matches ?? true,
    () => true,
  );
  return color === "system" ? (dark ? "dark" : "light") : color;
}
