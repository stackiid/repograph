import { GraphLoader } from "@/shared/ui/feedback/GraphLoader";
import { Button } from "@/shared/ui/controls/Button";
import { Notification } from "@/shared/ui/feedback/Notification";
import { useRef, useState, useEffect } from "react";
import type { ComponentProps } from "react";
import { ReportPages } from "./ReportPages";
export function PrintPreview({
  back,
  ...props
}: ComponentProps<typeof ReportPages> & { back: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, warn] = useState(""),
    [ready, setReady] = useState(false);
  useEffect(() => {
    const img = ref.current?.querySelector("img");
    let active = true;
    img
      ?.decode()
      .then(() => {
        if (active) setReady(true);
      })
      .catch(() => {
        if (active) warn("Could not load the diagram. Return to exports and try again.");
      });
    return () => {
      active = false;
    };
  }, []);
  return (
    <>
      <div className="rg-bar rg-noprint">
        <Button autoFocus onClick={back}>
          Back to exports
        </Button>
        <h2>Print preview</h2>
        <Button
          variant="primary"
          className="rg-primary"
          disabled={!ready}
          onClick={() => {
            try {
              window.print();
            } catch {
              warn("Print is unavailable in this browser. Use the architecture document instead.");
            }
          }}
        >
          {!ready && !error && <GraphLoader />} Print / Save PDF
        </Button>
      </div>
      <p className="rg-instructions rg-noprint">
        Use A4 portrait at 100% with browser headers and footers off. Enable background graphics for
        dark diagrams. Select Save as PDF in the print dialog.
      </p>
      {error && (
        <Notification as="p" className="rg-noprint" role="alert">
          {error}
        </Notification>
      )}
      <div
        ref={ref}
        className="rg-preview-scroll"
        tabIndex={0}
        role="region"
        aria-label="Report pages"
      >
        <ReportPages {...props} />
      </div>
    </>
  );
}
