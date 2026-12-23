import { GraphLoader } from "@/shared/ui/feedback/GraphLoader";
import { Button } from "@/shared/ui/controls/Button";
import { Progress } from "@/shared/ui/feedback/Progress";
import { useEffect, useState } from "react";
import type { AnalysisProgressEvent } from "@/core/contracts/types";
import { describeStage } from "./progressStages";
export function ImportProgress({
  progress,
  onCancelAnalysis,
}: {
  progress: AnalysisProgressEvent;
  onCancelAnalysis: () => void;
}) {
  const [show, ready] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => ready(true), 150);
    return () => clearTimeout(timer);
  }, []);
  const { completed, total } = progress;
  const known =
    typeof completed === "number" &&
    typeof total === "number" &&
    completed >= 0 &&
    total > 0 &&
    completed <= total;
  const { label, unit } = describeStage(progress);
  return (
    <section className="import-busy" aria-label="Import progress">
      {show && <GraphLoader large immediate />}
      <h2 aria-live="polite">
        {show ? label : "Opening project"}
        {show && known && (
          <span className="sr-only">
            {" "}
            {Math.floor((completed / total) * 4) * 25}% of this stage
          </span>
        )}
      </h2>
      {show && (
        <div className="work-meter">
          <p>{progress.message}</p>
          {known ? (
            <>
              <Progress aria-label={label} value={completed} max={total} />
              <p>
                {completed} / {total} {unit}
              </p>
            </>
          ) : (
            <div role="progressbar" aria-label={label} className="uncounted">
              <i />
            </div>
          )}
        </div>
      )}
      <Button onClick={onCancelAnalysis}>Cancel</Button>
    </section>
  );
}
