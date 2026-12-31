import { CloseButton } from "@/shared/ui/controls/CloseButton";
import { RedactedReport } from "./RedactedReport";
import { GraphLoader } from "@/shared/ui/feedback/GraphLoader";
import { Dialog } from "@/shared/ui/overlays/Dialog";
import { Button } from "@/shared/ui/controls/Button";
import { Notification } from "@/shared/ui/feedback/Notification";
import { PngPreview } from "./png/PngPreview";
import { createPortal } from "react-dom";
import { useRef, useState } from "react";
import { useDialogFocus } from "@/shared/hooks/useDialogFocus";
import type { ProjectGraph, FileNode, LayoutMode, RelationshipEdge } from "@/core/contracts/types";
import { standard } from "@/core/export/presentation";
import { useDiagram } from "./useDiagram";
import { useExport } from "./useExport";
import { PresentationControls } from "./PresentationControls";
import { DiagramPreview } from "./DiagramPreview";
import { PrintPreview } from "./print/PrintPreview";
import { MermaidPanel } from "./MermaidPanel";
import { Downloads, Inventories } from "./Downloads";
import "./export.css";
interface ExportModalProps {
  selected?: string | null;
  open: boolean;
  onClose: () => void;
  graph: ProjectGraph;
  visibleNodes: FileNode[];
  visibleEdges: RelationshipEdge[];
  layoutMode: LayoutMode;
}
export function ExportModal(props: ExportModalProps) {
  return props.open
    ? createPortal(<Studio key={props.graph.id} {...props} />, document.body)
    : null;
}
function Studio({
  onClose,
  graph,
  selected,
  visibleNodes: files,
  visibleEdges: edges,
  layoutMode,
}: ExportModalProps) {
  const [style, change] = useState(standard),
    [panel, show] = useState<"studio" | "print" | "png">("studio");
  const job = useExport(graph.name, graph.summary.timings);
  const [created] = useState(() => new Date().toISOString());
  const diagram = useDiagram(graph.name, files, edges, layoutMode, style, created, !!graph.isDemo);

  const previous = useRef<HTMLElement | null>(null);
  function open(panel: "print" | "png") {
    previous.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    show(panel);
  }
  function back() {
    show("studio");
    requestAnimationFrame(() => previous.current?.focus());
  }
  const { ref, dismiss } = useDialogFocus(true, onClose, panel === "studio" ? undefined : back);
  const scope = files.length + " files · " + edges.length + " links · " + layoutMode;
  return (
    <div className="rg-export-layer" onClick={dismiss}>
      <Dialog
        role="dialog"
        ref={ref}
        aria-label={
          panel === "png"
            ? "PNG preview"
            : panel === "print"
              ? "Print preview"
              : "Export graph artifacts"
        }
        aria-modal="true"
        className="rg-export-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        {panel === "png" && (
          <PngPreview
            selected={selected}
            created={created}
            graph={graph}
            files={files}
            edges={edges}
            layout={layoutMode}
            style={style}
            back={back}
          />
        )}
        {panel === "print" && (
          <PrintPreview
            created={created}
            graph={graph}
            scope={scope}
            dark={style.theme === "dark"}
            image={diagram.url}
            title={style.title}
            notes={style.notes}
            back={back}
          />
        )}
        <div className="rg-noprint rg-studio" hidden={panel !== "studio"}>
          <div className="rg-bar">
            <div>
              <h2>Export project</h2>
              <p>
                {graph.name} · {graph.nodes.length} files · {graph.edges.length} links{" "}
                {graph.isDemo ? " · Demo" : ""}
              </p>
            </div>
            <CloseButton data-initial-focus aria-label="Close export modal" onClick={dismiss} />
          </div>
          <div className="rg-export-scroll" tabIndex={0} role="region" aria-label="Export settings">
            <div className="export-guide">
              <b>Choose a format</b>
              <span>
                PNG starts with the entire project. SVG and print use the filtered diagram. Review
                file paths and notes before sharing.
              </span>
            </div>
            <fieldset className="rg-grid" disabled={job.busy}>
              <DiagramPreview
                style={style}
                scope={scope}
                diagram={diagram}
                preview={() => open("print")}
                png={() => open("png")}
                download={() =>
                  job.download("-" + layoutMode + ".svg", diagram.text, "image/svg+xml")
                }
              />
              <PresentationControls value={style} change={change} />
              <div className="rg-extras">
                <MermaidPanel files={files} edges={edges} job={job} />
                <Inventories graph={graph} edges={edges} job={job} />
              </div>
              <Downloads graph={graph} job={job} />
              <RedactedReport graph={graph} />
            </fieldset>
          </div>
          <div className="rg-export-status">
            {job.error ? (
              <Notification as="p" role="alert">
                {job.error}
              </Notification>
            ) : (
              <Notification as="span" role="status">
                {job.busy && <GraphLoader />}
                {job.status || "Generated locally in this browser."}
              </Notification>
            )}
            {job.busy && <Button onClick={job.cancel}>Cancel export</Button>}
          </div>
        </div>
      </Dialog>
    </div>
  );
}
