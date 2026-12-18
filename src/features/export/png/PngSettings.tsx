import { pngEdges, type PngEdge, type Size } from "@/core/export/png/resolution";
import type { Presentation } from "@/core/export/presentation";
interface Props {
  edge: PngEdge;
  pick: (value: PngEdge) => void;
  fit: boolean;
  setFit: (value: boolean) => void;
  zoom: number;
  setZoom: (value: number) => void;
  pixels: Size | null;
  busy: boolean;
  background: Presentation["background"];
}
export function PngSettings({
  edge,
  pick,
  fit,
  setFit,
  zoom,
  setZoom,
  pixels,
  busy,
  background,
}: Props) {
  return (
    <div className="rg-png-settings">
      <label>
        Resolution
        <select
          value={edge}
          disabled={busy}
          onChange={(e) => {
            const value = pngEdges.find((n) => n === Number(e.target.value));
            if (value) pick(value);
          }}
        >
          {pngEdges.map((n) => (
            <option value={n} key={n}>
              {n / 1024}K · {n.toLocaleString("en-US")} px
            </option>
          ))}
        </select>
      </label>
      <label>
        Graph area
        <select
          disabled={busy}
          value={fit ? "auto" : "ratio"}
          onChange={(e) => setFit(e.target.value === "auto")}
        >
          <option value="auto">Fit to graph</option>
          <option value="ratio">Diagram ratio</option>
        </select>
      </label>
      <label>
        PNG zoom
        <select value={zoom} onChange={(e) => setZoom(Number(e.target.value))}>
          <option value="0">Fit</option>
          <option value="0.25">25%</option>
          <option value="0.5">50%</option>
          <option value="1">100%</option>
        </select>
      </label>
      {pixels && (
        <div className="rg-png-size" aria-live="polite">
          <strong>
            {pixels.width} × {pixels.height} px
          </strong>
          <span>Lossless PNG · 300 ppi · {background === "solid" ? "Solid" : "Transparent"}</span>
        </div>
      )}
    </div>
  );
}
