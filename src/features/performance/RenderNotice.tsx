import { GraphLoader } from "@/shared/ui/feedback/GraphLoader";
import { useEffect, useState } from "react";

import type { ProjectGraph } from "@/core/contracts/types";
// Report first layout and paint without gating the canvas on a timer.
export function RenderNotice({ graph }: { graph: ProjectGraph }) {
  const [stage, set] = useState<"layout" | "paint" | "shown">("layout");
  useEffect(() => {
    let second = 0;

    const first = requestAnimationFrame(() => {
      set("paint");
      second = requestAnimationFrame(() => {
        set("shown");
      });
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, []);
  const body =
    stage === "layout"
      ? "Preparing graph layout"
      : stage === "paint"
        ? "Rendering the map"
        : "Map ready. " +
          graph.nodes.length +
          " files. " +
          (Object.keys(graph.sourceContents).length ? "Includes source. " : "Analysis only. ") +
          (graph.summary.excludedEntries
            ? graph.summary.excludedEntries + " entries excluded. See Diagnostics."
            : "");
  return (
    <div aria-live="polite" className={stage !== "shown" ? "render-notice" : "sr-only"}>
      {stage !== "shown" && <GraphLoader immediate />} {body}
    </div>
  );
}
