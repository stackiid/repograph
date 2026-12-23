import { Dialog } from "@/shared/ui/overlays/Dialog";
import { Button } from "@/shared/ui/controls/Button";
import { ScrollArea } from "@/shared/ui/layout/ScrollArea";
import { createPortal } from "react-dom";
import { useDialogFocus } from "@/shared/hooks/useDialogFocus";
export function ViewDialog({ children, close }: { children: React.ReactNode; close: () => void }) {
  const { ref, dismiss } = useDialogFocus(true, close);
  return createPortal(
    <div className="explore-shade" onClick={dismiss}>
      <Dialog
        className="ws-ui explore-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Saved views"
        ref={ref}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ws-row px-4 py-3 border-b border-[var(--border-default)]">
          <h3>Saved views</h3>
          <Button onClick={dismiss} data-initial-focus>
            Close
          </Button>
        </div>
        <ScrollArea className="overflow-auto min-h-0 p-4 ws-stack">{children}</ScrollArea>
      </Dialog>
    </div>,
    document.body,
  );
}
