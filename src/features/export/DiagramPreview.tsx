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
        <select
          aria-label="Preview zoom"
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
        >
          <option value="0">Fit</option>
          <option value="1">100%</option>
          <option value="2">200%</option>
          <option value="4">400%</option>
        </select>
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
          <p role="alert">{d.error}</p>
        ) : (
          !d.ready && <p role="status">Preparing diagram...</p>
        )}
      </div>
      <p>
        {style.width} × {style.height} px ·{" "}
        {style.background === "transparent" ? "Transparent SVG shown on a matching backing. " : ""}
        Preview zoom leaves the export size unchanged.
      </p>
      <div className="rg-actions">
        <button disabled={!d.ready} className="rg-primary" onClick={png}>
          Export PNG
        </button>
        <button disabled={!d.ready} onClick={download}>
          Export SVG
        </button>
        <button disabled={!d.ready} onClick={preview}>
          Preview print / PDF
        </button>
      </div>
    </section>
  );
}
