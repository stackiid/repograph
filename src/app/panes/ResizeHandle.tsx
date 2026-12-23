import { type Side, minimum, defaults } from "@/features/settings/panes";
import { useRef, useLayoutEffect } from "react";
import { flushSync } from "react-dom";
export function ResizeHandle({
  side,
  width,
  max,
  change,
}: {
  side: Side;
  width: number;
  max: number;
  change: (n: number) => void;
}) {
  const drag = useRef<{ x: number; start: number } | null>(null);
  // Fast pointers can send several positions during one graph measurement.
  // Commit the latest width once, before observers measure that frame.
  const frame = useRef(0);
  useLayoutEffect(() => () => cancelAnimationFrame(frame.current), []);
  const factor = side === "left" ? 1 : -1;
  const min = minimum[side];
  const adjust = (n: number) => change(Math.round(Math.max(min, Math.min(max, n))));
  const label = side === "left" ? "Explorer" : "Inspector";
  return (
    <div
      className="resize-line"
      role="separator"
      tabIndex={0}
      aria-label={label + " width"}
      aria-orientation="vertical"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={width}
      aria-valuetext={width + " pixels"}
      aria-controls={"pane-" + side}
      data-hint={"Drag or use arrow keys. Enter resets " + label + " width."}
      onKeyDown={(e) => {
        const by = e.shiftKey ? 40 : 12;
        switch (e.key) {
          case "ArrowLeft":
            adjust(width - factor * by);
            break;
          case "ArrowRight":
            adjust(width + factor * by);
            break;
          case "Home":
            adjust(min);
            break;
          case "End":
            adjust(max);
            break;
          case "Enter":
            change(defaults[side]);
            break;
          default:
            return;
        }
        e.preventDefault();
      }}
      onDoubleClick={() => change(defaults[side])}
      onPointerDown={(e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, start: width };
      }}
      onLostPointerCapture={() => {
        drag.current = null;
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const target = d.start + factor * (e.clientX - d.x);
        cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(() => flushSync(() => adjust(target)));
      }}
    />
  );
}
