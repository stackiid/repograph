import { Select, Choice } from "@/shared/ui/controls/Select";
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
        <Select
          value={edge}
          disabled={busy}
          onValueChange={(choiceValue) => {
            const value = pngEdges.find((n) => n === Number(choiceValue));
            if (value) pick(value);
          }}
        >
          {pngEdges.map((n) => (
            <Choice value={n} key={n}>
              {n / 1024}K · {n.toLocaleString("en-US")} px
            </Choice>
          ))}
        </Select>
      </label>
      <label>
        Graph area
        <Select
          disabled={busy}
          value={fit ? "auto" : "ratio"}
          onValueChange={(choiceValue) => setFit(choiceValue === "auto")}
        >
          <Choice value="auto">Fit to graph</Choice>
          <Choice value="ratio">Diagram ratio</Choice>
        </Select>
      </label>
      <label>
        PNG zoom
        <Select value={zoom} onValueChange={(choiceValue) => setZoom(Number(choiceValue))}>
          <Choice value="0">Fit</Choice>
          <Choice value="0.25">25%</Choice>
          <Choice value="0.5">50%</Choice>
          <Choice value="1">100%</Choice>
        </Select>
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
