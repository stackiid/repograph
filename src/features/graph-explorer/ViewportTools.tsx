import { Panel, useReactFlow, useStore } from "@xyflow/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMinus, faPlus, faExpand } from "@fortawesome/free-solid-svg-icons";
import { IconButton } from "@/shared/ui/controls/IconButton";

export function ViewportTools({ reduced }: { reduced: boolean }) {
  const flow = useReactFlow();
  const options = { duration: reduced ? 0 : 160 };
  const atMin = useStore((s) => s.transform[2] <= s.minZoom);
  const overview = useStore((s) => s.transform[2] < 0.58);
  const atMax = useStore((s) => s.transform[2] >= s.maxZoom);
  return (
    <Panel
      position="bottom-left"
      className={overview ? "rg-zoom overview-zoom" : "rg-zoom"}
      role="group"
      aria-label="Zoom controls"
    >
      <IconButton aria-label="Zoom in" disabled={atMax} onClick={() => void flow.zoomIn(options)}>
        <FontAwesomeIcon icon={faPlus} />
      </IconButton>
      <IconButton aria-label="Zoom out" disabled={atMin} onClick={() => void flow.zoomOut(options)}>
        <FontAwesomeIcon icon={faMinus} />
      </IconButton>
      <IconButton
        aria-label="Fit view"
        onClick={() => void flow.fitView({ ...options, padding: 0.16 })}
      >
        <FontAwesomeIcon icon={faExpand} />
      </IconButton>
    </Panel>
  );
}
