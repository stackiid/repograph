import { useDialogFocus } from "@/shared/hooks/useDialogFocus";
import { Dialog } from "./Dialog";
import { Button } from "../controls/Button";
import { ScrollArea } from "../layout/ScrollArea";
export function Drawer({
  side,
  close,
  title,
  children,
}: {
  side: "left" | "right";
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const { ref, dismiss } = useDialogFocus(true, close);
  return (
    <div className="ui-drawer-shade" data-side={side} onClick={dismiss}>
      <Dialog
        ref={ref}
        className="ui-drawer"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="ui-drawer-top">
          <strong>{title}</strong>
          <Button data-initial-focus onClick={dismiss}>
            Close
          </Button>
        </div>
        <ScrollArea className="ui-drawer-body">{children}</ScrollArea>
      </Dialog>
    </div>
  );
}
