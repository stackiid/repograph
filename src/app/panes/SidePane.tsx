import { type ReactNode, type CSSProperties, useRef, useLayoutEffect } from "react";
import { ResizeHandle } from "./ResizeHandle";
import { maximum, minimum, type Side } from "@/features/settings/panes";
import "./panes.css";
type Props = {
  side: Side;
  width: number;
  available: number;
  other: number;
  change: (n: number) => void;
  children: ReactNode;
};

export function SidePane({ side, width, available, other, change, children }: Props) {
  const last = useRef(width || minimum[side]);
  useLayoutEffect(() => {
    if (width) last.current = width;
  }, [width]);
  const max = Math.max(minimum[side], Math.min(maximum[side], available - other));
  return (
    <div
      className="pane-space"
      data-side={side}
      data-open={!!width}
      inert={!width}
      style={{ "--pane": (width || last.current) + "px" } as CSSProperties}
    >
      <div className={side === "left" ? "editor-sidebar" : "editor-inspector"} id={"pane-" + side}>
        {children}
      </div>
      {!!width && <ResizeHandle side={side} width={width} max={max} change={change} />}
    </div>
  );
}
