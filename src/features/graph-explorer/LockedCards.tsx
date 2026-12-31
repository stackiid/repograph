import { useState } from "react";
import { ViewportPortal, type Node } from "@xyflow/react";
import { FileCard, type FileGraphNodeData } from "./FileGraphNode";
// Locked maps already have authoritative layout geometry and a canvas route
// layer. Keep the real, accessible file controls without registering drag handles.
export function LockedCards({ nodes, select }: { nodes: Node[]; select: (id: string) => void }) {
  // Reuse bounded view slots rather than remounting every icon and label on
  // each long jump. A focused keyboard control must never be recycled in place.
  const [focused, retain] = useState<{ id: string; slot: number } | null>(null);
  const index = nodes.findIndex((n) => n.id === focused?.id);
  const key = (i: number) => {
    if (!focused) return i;
    if (i === index) return focused.slot;
    if (i === focused.slot) return index === -1 ? -1 : index;
    return i;
  };
  const render = (n: Node, i: number) => (
    <div
      key={key(i)}
      onFocus={() => retain({ id: n.id, slot: key(i) })}
      onBlur={() => retain(null)}
      data-id={n.id}
      role="button"
      tabIndex={0}
      aria-label={n.ariaLabel}
      aria-expanded={(n.data as FileGraphNodeData).folder?.expanded}
      className={
        "locked-file react-flow__node react-flow__node-fileNode nopan nodrag " + (n.className ?? "")
      }
      style={{
        transform: `translate(${n.position.x}px,${n.position.y}px)`,
        zIndex: n.zIndex,
        pointerEvents: "auto",
        cursor: "pointer",
        contain: "layout style",
      }}
      onClick={(event) => {
        event.stopPropagation();
        select(n.id);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          select(n.id);
        }
      }}
    >
      <FileCard data={n.data as FileGraphNodeData} locked />
    </div>
  );
  // Preserve focus across tile changes by keeping a focused control in its slot.
  return <ViewportPortal>{nodes.map((n, i) => render(n, i))}</ViewportPortal>;
}
