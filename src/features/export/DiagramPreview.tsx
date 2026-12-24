import { GraphLoader } from "@/shared/ui/feedback/GraphLoader";
import { Select, Choice } from "@/shared/ui/controls/Select";
import { Notification } from "@/shared/ui/feedback/Notification";
import { Button } from "@/shared/ui/controls/Button";
import { useState, useRef, useEffect } from "react";
import type { Presentation } from "@/core/export/presentation";
import type { useDiagram } from "./useDiagram";
interface Props {
  diagram: ReturnType<typeof useDiagram>;
  style: Presentation;
  scope: string;
  preview: () => void;
  png: () => void;
  download: () => void;
}
export function DiagramPreview({ diagram: d, style, scope, preview, png, download }: Props) {
  const [zoom, setZoom] = useState(0);
  const viewport = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = viewport.current;
    if (el)
      el.scrollTo((el.scrollWidth - el.clientWidth) / 2, (el.scrollHeight - el.clientHeight) / 2);
  }, [zoom, d.url]);
  return (
    <section className="rg-diagram" aria-label="Diagram preview">
      <div className="rg-line">
        <h3>Diagram preview</h3>
        <span>{scope}</span>
        <Select
          aria-label="Preview zoom"
          value={zoom}
          onValueChange={(choiceValue) => setZoom(Number(choiceValue))}
        >
          <Choice value="0">Fit</Choice>
          <Choice value="1">100%</Choice>
          <Choice value="2">200%</Choice>
          <Choice value="4">400%</Choice>
        </Select>
      </div>
      <div
        ref={viewport}
        className="rg-image"
        data-paper={style.theme}
        tabIndex={zoom ? 0 : -1}
        role="region"
        aria-label="Diagram viewport"
      >
        {d.url && (
          <img
            src={d.url}
            style={
              zoom
                ? {
                    left: 0,
                    top: 0,
                    maxWidth: "none",
                    width: style.width * zoom,
                    height: style.height * zoom,
                  }
                : undefined
            }
            alt={"Preview of the exported dependency diagram. " + scope}
            onLoad={d.onLoad}
            onError={d.onError}
          />
        )}
        {d.error ? (
          <Notification as="p" role="alert">
            {d.error}
          </Notification>
        ) : (
          !d.ready && (
            <Notification as="p" role="status">
              <GraphLoader /> Preparing diagram...
            </Notification>
          )
        )}
      </div>
      <p>
        {style.width} × {style.height} px ·{" "}
        {style.background === "transparent" ? "Transparent SVG shown on a matching backing. " : ""}
        SVG scales without a pixel limit. Preview zoom leaves export size unchanged.
      </p>
      <div className="rg-actions">
        <Button variant="primary" disabled={!d.ready} className="rg-primary" onClick={png}>
          Export PNG
        </Button>
        <Button disabled={!d.ready} onClick={download}>
          Export SVG
        </Button>
        <Button disabled={!d.ready} onClick={preview}>
          Preview print / PDF
        </Button>
      </div>
    </section>
  );
}
