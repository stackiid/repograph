import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDiagramProject } from "@fortawesome/free-solid-svg-icons";
import type { ProjectGraph } from "@/core/contracts/types";
// Report first layout and paint without gating the canvas on a timer.
export function RenderNotice({ graph }: { graph: ProjectGraph }) {
  const [stage, set] = useState<"layout" | "paint" | "shown">("layout");
  const [visible, reveal] = useState(false);
  useEffect(() => {
    let second = 0;
    const delay = setTimeout(() => reveal(true), 150);
    const first = requestAnimationFrame(() => {
      set("paint");
      second = requestAnimationFrame(() => {
        clearTimeout(delay);
        set("shown");
      });
    });
    return () => {
      clearTimeout(delay);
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
    <div aria-live="polite" className={visible && stage !== "shown" ? "render-notice" : "sr-only"}>
      <FontAwesomeIcon icon={faDiagramProject} /> {body}
    </div>
  );
}
