import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGaugeHigh } from "@fortawesome/free-solid-svg-icons";
import { CloseButton } from "@/shared/ui/controls/CloseButton";
import { Button } from "@/shared/ui/controls/Button";
import { Dialog } from "@/shared/ui/overlays/Dialog";
import { ScrollArea } from "@/shared/ui/layout/ScrollArea";
import { useState } from "react";
import { createPortal } from "react-dom";
import { useDialogFocus } from "@/shared/hooks/useDialogFocus";
import { timings, type Timings } from "@/core/performance/session";
import type { ProjectGraph } from "@/core/contracts/types";
import { ReportReview } from "../diagnostics/ReportReview";
import { TimingPanel } from "./TimingPanel";
export function PerformanceDialog({ graph }: { graph: ProjectGraph }) {
  const [data, show] = useState<Timings | null>(null);
  const close = () => show(null);
  const { ref, dismiss } = useDialogFocus(!!data, close);
  return (
    <>
      <Button onClick={() => show(timings(graph.summary.timings))}>Diagnostics</Button>
      {data &&
        createPortal(
          <div className="explore-shade" onClick={dismiss}>
            <Dialog
              className="diagnostics-dialog"
              role="dialog"
              aria-modal="true"
              aria-label="Project diagnostics"
              ref={ref}
              onClick={(e) => e.stopPropagation()}
            >
              <header>
                <FontAwesomeIcon icon={faGaugeHigh} />
                <h2 className="font-semibold">Project diagnostics</h2>
                <CloseButton data-initial-focus onClick={dismiss} />
              </header>
              <ScrollArea className="diagnostics-body">
                <TimingPanel data={data} />
                <ReportReview graph={graph} />
              </ScrollArea>
            </Dialog>
          </div>,
          document.body,
        )}
    </>
  );
}
