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
  visibleNodes: files,
  visibleEdges: edges,
  layoutMode,
}: ExportModalProps) {
  const [style, change] = useState(standard),
    [report, show] = useState(false);
  const job = useExport(graph.name);
  const diagram = useDiagram(graph.name, files, edges, layoutMode, style);

  const previous = useRef<HTMLElement | null>(null);
  function back() {
    show(false);
    requestAnimationFrame(() => previous.current?.focus());
  }
  const ref = useDialogFocus(true, report ? back : onClose);
  const scope = files.length + " files · " + edges.length + " links · " + layoutMode;
  return (
    <div className="rg-export-layer" onClick={onClose}>
      <div
        role="dialog"
        ref={ref}
        aria-label={report ? "Print preview" : "Export graph artifacts"}
        aria-modal="true"
        className="rg-export-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        {report && (
          <PrintPreview
            graph={graph}
            scope={scope}
            dark={style.theme === "dark"}
            image={diagram.url}
            title={style.title}
            notes={style.notes}
            back={back}
          />
        )}
        <div className="rg-noprint rg-studio" hidden={report}>
          <div className="rg-bar">
            <div>
              <h2>Export project</h2>
              <p>{graph.name}</p>
            </div>
            <button data-initial-focus aria-label="Close export modal" onClick={onClose}>
              Close
            </button>
          </div>
          <div className="rg-export-scroll" tabIndex={0} role="region" aria-label="Export settings">
            <fieldset className="rg-grid" disabled={job.busy}>
              <DiagramPreview
                style={style}
                scope={scope}
                diagram={diagram}
                preview={() => {
                  previous.current =
                    document.activeElement instanceof HTMLElement ? document.activeElement : null;
                  show(true);
                }}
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
            </fieldset>
          </div>
          <div className="rg-export-status">
            {job.error ? (
              <p role="alert">{job.error}</p>
            ) : (
              <span role="status">{job.status || "Generated locally in this browser."}</span>
            )}
            {job.busy && <button onClick={job.cancel}>Cancel export</button>}
          </div>
        </div>
      </div>
    </div>
  );
}
