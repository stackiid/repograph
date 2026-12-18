import type { ReactNode } from "react";
import { useDialogFocus } from "@/shared/hooks/useDialogFocus";

export function WorkspaceDrawer({
  side,
  close,
  children,
}: {
  side: "left" | "right";
  close: () => void;
  children: ReactNode;
}) {
  const ref = useDialogFocus(true, close);
  const title = side === "left" ? "Project explorer" : "Inspector";
  return (
    <div
      className={
        "lg:hidden fixed inset-0 z-40 bg-black/55 flex " + (side === "right" ? "justify-end" : "")
      }
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        ref={ref}
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col w-84 max-w-[90vw] h-full bg-[var(--bg-surface)]"
      >
        <div className="flex justify-between items-center border-b border-[var(--border-default)] px-3 py-2 text-xs">
          <strong>{title}</strong>
          <button
            type="button"
            data-initial-focus
            onClick={close}
            className="rounded px-3 py-2 bg-[var(--bg-raised)]"
          >
            Close
          </button>
        </div>
        <div className="flex-1 min-h-0">{children}</div>
      </div>
    </div>
  );
}
