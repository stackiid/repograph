import { Dialog } from "@/shared/ui/overlays/Dialog";
import { useDialogFocus } from "@/shared/hooks/useDialogFocus";
import { SourceReader } from "./SourceReader";
import type { ComponentProps } from "react";

export function SourceViewerModal(props: ComponentProps<typeof SourceReader>) {
  const { ref, dismiss } = useDialogFocus(!!props.file, props.onClose);
  if (!props.file) return null;
  return (
    <div className="source-shade" onClick={dismiss}>
      <Dialog
        ref={ref}
        aria-label={"Read-only source preview for " + props.file.path}
        className="source-dialog"
        onClick={(event) => event.stopPropagation()}
      >
        <SourceReader {...props} onClose={dismiss} />
      </Dialog>
    </div>
  );
}
