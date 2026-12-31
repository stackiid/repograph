import { detailSheets } from "./detailSheets";
import { sheetSize } from "@/core/export/png/details";
import { ScopePicker } from "./ScopePicker";
import { neighborhood, projectSlice } from "./scope";
import { GraphLoader } from "@/shared/ui/feedback/GraphLoader";
import { Button } from "@/shared/ui/controls/Button";
import { Notification } from "@/shared/ui/feedback/Notification";
import { useEffect, useMemo, useRef, useState } from "react";
import { describeFailure } from "@/core/diagnostics/operationError";
import { planPoster, type PosterInput } from "@/core/export/png/poster";
import { pixelSize, type PngEdge } from "@/core/export/png/resolution";
import { useExport } from "../useExport";
import { useVectorPreview } from "../useVectorPreview";
import { renderPng } from "./renderPng";
import { PngSettings } from "./PngSettings";
import "./png.css";

export function PngPreview({
  graph,
  files: filtered,
  edges: filteredEdges,
  created,
  selected,
  style,
  layout,
  back,
}: PosterInput & { back: () => void; selected?: string | null; created: string }) {
  const [edge, pick] = useState<PngEdge>(8192),
    [fit, setFit] = useState(true),
    [zoom, setZoom] = useState(0);
  const [part, mode] = useState(false);
  const [value, change] = useState(() => neighborhood(graph, selected, filtered));
  const { files, edges } = useMemo(
    () => projectSlice(graph, part ? value : null, filteredEdges),
    [graph, part, value, filteredEdges],
  );
  const viewport = useRef<HTMLDivElement>(null);
  const job = useExport(graph.name, graph.summary.timings);
  const plan = useMemo(() => {
    try {
      const poster = planPoster(
        { graph, files, edges, style, layout, scope: part ? "Selected part" : "Entire project" },
        fit,
      );
      return { poster, error: "" };
    } catch (e) {
      return { text: "", error: describeFailure(e) };
    }
  }, [graph, files, edges, style, layout, fit, part]);
  const { poster } = plan;
  const artwork = useMemo(() => {
    try {
      return { text: poster?.svg(created) ?? "", error: plan.error };
    } catch (e) {
      return { text: "", error: describeFailure(e) };
    }
  }, [poster, plan.error, created]);
  const preview = useVectorPreview(artwork);
  const pixels = poster ? pixelSize(poster.size, edge) : null;
  const detail =
    poster?.labelHeight && pixels ? (poster.labelHeight * pixels.width) / poster.size.width : null;
  useEffect(() => {
    const el = viewport.current;
    if (el)
      el.scrollTo((el.scrollWidth - el.clientWidth) / 2, (el.scrollHeight - el.clientHeight) / 2);
  }, [zoom, edge, fit]);
  function download() {
    if (!poster || !pixels || !preview.ready) return;
    if (!files.length) return;
    job.prepare(
      (part ? "-selected-" : "-entire-") +
        layout +
        "-" +
        pixels.width +
        "x" +
        pixels.height +
        ".png",
      (signal, progress) => renderPng(poster, edge, created, signal, progress),
    );
  }
  return (
    <>
      <div className="rg-bar rg-png-bar">
        <Button type="button" autoFocus data-initial-focus onClick={back}>
          Back to exports
        </Button>
        <h2>PNG preview</h2>
        <Button
          variant="primary"
          className="rg-primary"
          type="button"
          onClick={download}
          disabled={!files.length || !preview.ready || job.busy}
        >
          Download PNG
        </Button>
      </div>
      <div className="rg-png-panel">
        <div className="png-options">
          <ScopePicker
            {...{ graph, selected, filtered, part, mode, value, change }}
            count={files.length}
            links={edges.length}
            busy={job.busy}
          />
          <PngSettings
            edge={edge}
            pick={pick}
            fit={fit}
            setFit={setFit}
            zoom={zoom}
            setZoom={setZoom}
            pixels={pixels}
            background={style.background}
            busy={job.busy}
          />
          {detail !== null && (
            <div className="png-clarity">
              <strong>File names · about {Math.round(detail)} px</strong>
              <span>At full size. Use 100% zoom to check the lettering.</span>
              {(files.length > sheetSize || detail < 16) && (
                <>
                  <Button
                    type="button"
                    disabled={job.busy || !preview.ready}
                    onClick={() =>
                      job.prepare(
                        part ? "-selected-details.zip" : "-entire-details.zip",
                        (signal, progress) =>
                          detailSheets(
                            { graph, files, edges, style, layout },
                            created,
                            signal,
                            progress,
                          ),
                      )
                    }
                  >
                    Download detail PNGs
                  </Button>
                  <span>
                    ZIP with {Math.ceil(files.length / sheetSize)} layered{" "}
                    {files.length > sheetSize ? "maps" : "map"} at 4K, grouped by path. Each shows
                    links within its page. INDEX.json lists full paths and all links across pages.
                  </span>
                </>
              )}
            </div>
          )}
        </div>
        <div
          className="rg-image"
          ref={viewport}
          data-paper={style.theme}
          tabIndex={zoom ? 0 : -1}
          role="region"
          aria-label="PNG artwork"
        >
          {preview.url && pixels && (
            <img
              alt={
                graph.name +
                " dependency map with " +
                files.length +
                " files and " +
                edges.length +
                " links. " +
                style.notes
              }
              src={preview.url}
              style={
                zoom
                  ? {
                      left: 0,
                      top: 0,
                      width: pixels.width * zoom,
                      height: pixels.height * zoom,
                      maxWidth: "none",
                    }
                  : undefined
              }
              onLoad={preview.onLoad}
              onError={preview.onError}
            />
          )}
          {preview.error ? (
            <Notification as="p" role="alert">
              {preview.error}
            </Notification>
          ) : (
            !preview.ready &&
            !job.busy && (
              <Notification as="p" role="status">
                <GraphLoader /> Preparing preview...
              </Notification>
            )
          )}
        </div>
        <div className="rg-png-help">
          {detail !== null && detail < 16 && (
            <p>
              <strong>Small labels at this size.</strong> Try the detail PNGs, choose a larger size
              or use SVG for deeper zoom.
            </p>
          )}
          <p>
            The long edge sets the resolution. Zoom affects the preview only. The preview and
            download share one UTC creation time. Review paths and notes before sharing.
          </p>
          {style.background === "transparent" && (
            <p>Transparent areas use the theme background in preview.</p>
          )}
          {edge >= 12288 && (
            <p>Large images can take longer to save and require more memory to open.</p>
          )}
        </div>
      </div>
      <div className="rg-export-status">
        {job.error ? (
          <Notification as="p" role="alert">
            {job.error}
          </Notification>
        ) : (
          <Notification as="span" role="status">
            {job.busy && <GraphLoader />}
            {job.status || "Generated locally in your browser."}
          </Notification>
        )}
        {job.busy && <Button onClick={job.cancel}>Cancel export</Button>}
      </div>
    </>
  );
}
