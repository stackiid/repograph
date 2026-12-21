import { Button } from "@/shared/ui/controls/Button";
import { Notification } from "@/shared/ui/feedback/Notification";
import { useState } from "react";
import type { Usage } from "@/core/design/reuseMap";
import type { propReader } from "@/core/design/propEvidence";
import { Location, type InsightProps } from "../insights/common";
export function UsageEvidence({
  site,
  nav,
  read,
}: {
  site: Usage;
  nav: InsightProps;
  read: ReturnType<typeof propReader>;
}) {
  const { ref } = site;
  const [details, show] = useState("");
  return (
    <div className="rg-usage">
      <strong>
        {site.owner ?? "Module"} uses &lt;{site.tag}&gt;
      </strong>
      <div>
        {ref.confidence} · {ref.method}
      </div>
      <Location nav={nav} id={ref.fileId} line={ref.line} column={ref.column} />
      <p>
        {site.reason} {ref.explanation}
      </p>
      <Button aria-expanded={!!details} onClick={() => show(details ? "" : read(ref))}>
        {details ? "Hide prop evidence" : "Inspect prop evidence"}
      </Button>
      {details && (
        <Notification as="p" role="status">
          {details}
        </Notification>
      )}
    </div>
  );
}
