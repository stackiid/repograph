import { PanPad } from "./PanPad";
import { Panel, useReactFlow, useStore } from "@xyflow/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faWandMagicSparkles,
  faStop,
  faMinus,
  faPlus,
  faExpand,
} from "@fortawesome/free-solid-svg-icons";
import { IconButton } from "@/shared/ui/controls/IconButton";

export function ViewportTools({
  fit,
  large,
  reduced,
  playing,
  replay,
}: {
  fit: () => void;
  large: boolean;
  reduced: boolean;
  playing: boolean;
  replay: () => void;
}) {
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
      <IconButton
        aria-label="Zoom in"
        disabled={atMax}
        onClick={() =>
          void flow.zoomTo(Math.min(2.2, flow.getZoom() * (large ? 1.65 : 1.2)), options)
        }
      >
        <FontAwesomeIcon icon={faPlus} />
      </IconButton>
      <IconButton
        aria-label="Zoom out"
        disabled={atMin}
        onClick={() =>
          void flow.zoomTo(
            Math.max(large ? 0.00001 : 0.055, flow.getZoom() / (large ? 1.65 : 1.2)),
            options,
          )
        }
      >
        <FontAwesomeIcon icon={faMinus} />
      </IconButton>
      <IconButton aria-label="Fit view" onClick={fit}>
        <FontAwesomeIcon icon={faExpand} />
      </IconButton>
      <IconButton
        className="graph-replay"
        disabled={reduced || typeof Element.prototype.animate !== "function"}
        aria-pressed={playing}
        aria-label={playing ? "Stop graph replay" : "Replay file creation"}
        title={
          reduced
            ? "Turn off Reduce motion in Settings to replay"
            : playing
              ? "Stop graph replay"
              : "Replay file creation"
        }
        onClick={replay}
      >
        <FontAwesomeIcon icon={playing ? faStop : faWandMagicSparkles} />
      </IconButton>
      <PanPad reduced={reduced} />
    </Panel>
  );
}
