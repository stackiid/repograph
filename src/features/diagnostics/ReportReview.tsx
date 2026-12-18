import { useRef, useState } from "react";
import type { ProjectGraph } from "@/core/contracts/types";
import type { OperationStage } from "@/core/diagnostics/operationError";
import { diagnosticReport } from "@/core/diagnostics/report";
import { triggerBrowserDownload } from "@/core/export/download";
import "./review.css";

export function ReportReview({
  graph,
  lastFailure,
}: {
  graph?: ProjectGraph;
  lastFailure?: OperationStage;
}) {
  const [preview, show] = useState<string | null>(null),
    [approved, check] = useState(false);
  const [status, say] = useState(""),
    [error, warn] = useState("");
  const start = useRef<HTMLButtonElement>(null),
    box = useRef<HTMLPreElement>(null);
  function reset() {
    check(false);
    say("");
    warn("");
  }
  function review() {
    reset();
    try {
      show(diagnosticReport(graph, lastFailure));
      requestAnimationFrame(() => box.current?.focus());
    } catch {
      warn("Could not prepare the local report. Reopen diagnostics and try again.");
    }
  }
  function cancel() {
    reset();
    show(null);
    requestAnimationFrame(() => start.current?.focus());
  }
  function download() {
    if (!preview || !approved) return;
    reset();
    try {
      triggerBrowserDownload("repograph-diagnostics.json", preview, "application/json");
      say("Download requested. Check your browser downloads.");
    } catch {
      warn("Download unavailable. Check browser permissions and confirm again.");
    }
  }
  return (
    <section className="ws-stack ws-ui rg-review" aria-label="Diagnostics export">
      <h3>Diagnostics export</h3>
      <p>
        Review a local JSON file with the app version, API availability
        {graph
          ? ", counts, timings and issue categories"
          : " and the last import failure category when available"}
        . No source, project names, paths, notes or raw error messages. Nothing is uploaded.
      </p>
      {preview === null ? (
        <button ref={start} onClick={review}>
          Review diagnostics
        </button>
      ) : (
        <>
          <pre aria-label="Diagnostics JSON preview" role="region" tabIndex={0} ref={box}>
            {preview}
          </pre>
          <label className="ws-inline">
            <input
              type="checkbox"
              checked={approved}
              onChange={(e) => {
                check(e.target.checked);
                say("");
                warn("");
              }}
            />
            I reviewed the JSON and approve this download
          </label>
          <div className="ws-actions">
            <button className="ws-accent" disabled={!approved} onClick={download}>
              Download diagnostics
            </button>
            <button onClick={cancel}>Cancel review</button>
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <span role="status">{status}</span>
    </section>
  );
}
