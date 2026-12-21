import { animate } from "motion/mini";

export function enterPanel(node: HTMLElement) {
  const duration = parseFloat(getComputedStyle(node).getPropertyValue("--panel-time"));
  if (!duration || !node.animate) return () => {};
  const side = node.parentElement?.dataset.side;
  const from = side ? `translateX(${side === "left" ? -8 : 8}px)` : "translateY(6px)";
  const control = animate(
    node,
    { opacity: [0, 1], transform: [from, "none"] },
    { duration: duration >= 1 ? duration / 1000 : duration, ease: [0.2, 0.65, 0.3, 1] },
  );
  return () => control.cancel();
}
