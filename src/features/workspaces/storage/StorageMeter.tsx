import { GraphLoader } from "@/shared/ui/feedback/GraphLoader";
import { Progress } from "@/shared/ui/feedback/Progress";
import { useEffect, useState } from "react";
import { estimateStorage } from "@/core/persistence/repair";
import { formatBytes } from "@/shared/ui/IconMeta";
export function StorageMeter({ bytes }: { bytes: number }) {
  const [usage, setUsage] = useState<Awaited<ReturnType<typeof estimateStorage>>>();
  useEffect(() => {
    let active = true;
    void estimateStorage().then((value) => {
      if (active) setUsage(value);
    });
    return () => {
      active = false;
    };
  }, [bytes]);
  return (
    <div className="ws-stack">
      <p>Saved project and view estimates · {formatBytes(bytes)}</p>
      {usage ? (
        <>
          <Progress
            value={usage.used}
            max={usage.limit}
            aria-label="Site storage usage"
            style={{ accentColor: "var(--accent-primary)", width: "100%" }}
          />
          <p>
            Entire site · {formatBytes(usage.used)} used of about {formatBytes(usage.limit)}{" "}
            available quota
          </p>
        </>
      ) : (
        <p>
          {usage === undefined && <GraphLoader />}{" "}
          {usage === undefined ? "Checking site usage..." : "Browser storage estimate unavailable."}
        </p>
      )}
      <p>
        Browser data can be evicted or lost at the end of private browsing. Keep a separate export
        of important work.
      </p>
    </div>
  );
}
