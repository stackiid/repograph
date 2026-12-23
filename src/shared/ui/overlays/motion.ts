import { animate } from "motion/mini";

const easing = [0.22, 0.74, 0.25, 1] as const;
const closing = new WeakSet<HTMLElement>();
function duration(node: HTMLElement) {
  const time = getComputedStyle(node).getPropertyValue("--panel-time").trim();
  return typeof node.animate === "function" && time
    ? parseFloat(time) * (time.endsWith("ms") ? 1 : 1000)
    : 0;
}

function pose(node: HTMLElement) {
  const side = node.parentElement?.dataset.side;
  return side ? "translateX(" + (side === "left" ? -8 : 8) + "px)" : "translateY(6px) scale(.975)";
}

export function enterPanel(node: HTMLElement) {
  const ms = duration(node);
  if (!ms) return () => {};
  const control = animate(
    node,
    { opacity: [0, 1], transform: [pose(node), "none"] },
    { duration: ms / 1000, ease: [...easing] },
  );
  return () => control.cancel();
}

// Keep the actual controls and focus boundary alive for the exit. Never copy a
// preview, input value or active job into a second DOM tree.
export function dismissPanel(panel: HTMLElement | null, close: () => void) {
  if (!panel || !duration(panel)) return close();
  if (closing.has(panel)) return;
  closing.add(panel);
  const node = panel.classList.contains("inset-0") ? panel.firstElementChild : panel;
  const shade = node !== panel ? panel : panel.parentElement;
  const opts = {
    duration: Math.round(duration(panel) * 0.8),
    easing: "cubic-bezier(.4,0,.8,.4)",
    fill: "forwards" as const,
  };
  const exit = (node || panel).animate([{ opacity: 0, transform: pose(panel) }], opts);
  if (shade && shade !== document.body && getComputedStyle(shade).position === "fixed")
    shade.animate([{ opacity: 0 }], opts);
  const finish = () => {
    closing.delete(panel);
    if (panel.isConnected) close();
  };
  void exit.finished.then(finish, finish);
}
