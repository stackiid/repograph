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
              className="ws-ui explore-dialog"
              role="dialog"
              aria-modal="true"
              aria-label="Project diagnostics"
              ref={ref}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="ws-row px-4 py-3 border-b border-[var(--border-default)]">
                <h2 className="font-semibold">Project diagnostics</h2>
                <Button data-initial-focus onClick={dismiss}>
                  Close
                </Button>
              </div>
              <ScrollArea className="overflow-auto min-h-0 p-4 ws-stack">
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
