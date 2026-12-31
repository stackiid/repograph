import { CloseButton } from "@/shared/ui/controls/CloseButton";
import { useConfirmation } from "@/shared/ui/overlays/Confirmation";
import { reviewZip } from "./reviewZip";
import { GraphLoader } from "@/shared/ui/feedback/GraphLoader";
import { Button } from "@/shared/ui/controls/Button";
import { Dialog } from "@/shared/ui/overlays/Dialog";
import { Input } from "@/shared/ui/controls/Input";
import { Notification } from "@/shared/ui/feedback/Notification";
import { recordFailure } from "@/core/diagnostics/issues";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { analyzeInBrowser } from "@/workers/analyzeInBrowser";
import { updateGraph } from "@/core/analysis/incremental/update";
import type { AnalysisOptions, ProjectGraph } from "@/core/contracts/types";
import type { ReuseStats } from "@/core/analysis/incremental/parserSession";
import { describeFailure } from "@/core/diagnostics/operationError";
import { useDialogFocus } from "@/shared/hooks/useDialogFocus";

interface Props {
  graph: ProjectGraph;
  options: AnalysisOptions;
  replace: (next: ProjectGraph) => void;
}
export function UpdateZip({ graph, options, replace }: Props) {
  const [open, show] = useState(false),
    [progress, report] = useState(""),
    [error, warn] = useState(""),
    [summary, say] = useState("");
  const ask = useConfirmation();
  const job = useRef<AbortController | null>(null);
  function close() {
    show(false);
  }
  const { ref, dismiss } = useDialogFocus(open, close, undefined, () => job.current?.abort());
  useEffect(() => () => job.current?.abort(), []);
  async function update(file: File) {
    const current = new AbortController();
    job.current = current;
    report("Reading ZIP...");
    warn("");
    say("");
    let stats: ReuseStats = { reused: 0, parsed: 0, reason: "No parser cache" };
    try {
      if (!(await reviewZip(file, options, current.signal, ask))) {
        say("Update cancelled. The previous analysis is still open.");
        return;
      }
      const next = await analyzeInBrowser(
        file,
        {
          name: graph.name,
          sourceKind: "zip-upload",
          sourceOriginLabel: "Local ZIP (" + file.name + ")",
        },
        options,
        (event) => {
          if (!current.signal.aborted) report(event.message);
        },
        current.signal,
        (info) => {
          stats = info;
        },
      );
      current.signal.throwIfAborted();
      replace(updateGraph(graph, next));
      say(
        (stats.reason ? "Full analysis · " + stats.reason + ". " : "") +
          "Reused " +
          stats.reused +
          (stats.reused === 1 ? " parser result · Parsed " : " parser results · Parsed ") +
          stats.parsed +
          (stats.parsed === 1 ? " file. " : " files. ") +
          "Rebuilt all links. Choose Save to keep the update.",
      );
    } catch (e) {
      if (!current.signal.aborted) recordFailure(graph.summary.timings, e, "archive");
      if (!current.signal.aborted)
        warn(describeFailure(e) + " The previous analysis is still open.");
    } finally {
      if (job.current === current) {
        report("");
        job.current = null;
      }
    }
  }
  if (graph.isDemo) return null;
  return (
    <>
      <Button
        onClick={() => {
          show(true);
          warn("");
          say("");
        }}
      >
        Update ZIP
      </Button>
      {open &&
        createPortal(
          <div className="explore-shade">
            <Dialog
              className="ws-ui ws-box"
              style={{ width: "min(480px,94vw)", maxHeight: "90dvh", overflow: "auto" }}
              role="dialog"
              aria-modal="true"
              aria-label="Update ZIP"
              ref={ref}
            >
              <div className="ws-row dialog-title">
                <h3>Update {graph.name}</h3>
                <CloseButton data-initial-focus onClick={dismiss} />
              </div>
              <p>
                Select a new ZIP of this project. A successful analysis replaces the open graph and
                keeps its rules and views. Choose Save to replace the local graph.
              </p>
              <p>
                Unchanged parser results can be reused in this tab. After reopening a project, the
                first update runs a full analysis.
              </p>
              <label>
                Revision ZIP
                <Input
                  type="file"
                  accept=".zip"
                  disabled={!!progress}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) void update(file);
                  }}
                />
              </label>
              {error ? (
                <Notification as="p" role="alert">
                  {error}
                </Notification>
              ) : (
                <Notification as="p" role="status">
                  {progress && <GraphLoader />}
                  {progress || summary}
                </Notification>
              )}
              {progress && (
                <Button
                  onClick={() => {
                    job.current?.abort();
                    say("Update cancelled. The previous analysis is still open.");
                  }}
                >
                  Cancel update
                </Button>
              )}
            </Dialog>
          </div>,
          document.body,
        )}
    </>
  );
}
