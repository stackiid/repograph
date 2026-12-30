import { displayGraph } from "../core/security/sessionSource";
import { timings } from "../core/performance/session";
import { ParserSession } from "../core/analysis/incremental/parserSession";
import { runAnalysis } from "./runAnalysis";
import {
  archiveReadFailure,
  workerCannotRead,
  isAnalysisRequest,
  type AnalysisReply,
} from "./analysisProtocol";
import { OperationError } from "../core/diagnostics/operationError";

let active: ParserSession | undefined;
const send = (reply: AnalysisReply) => self.postMessage(reply);
self.onmessage = async (event: MessageEvent<unknown>) => {
  try {
    if (!isAnalysisRequest(event.data))
      throw new OperationError(
        "worker",
        "Invalid analysis request.",
        "Retry with a supported repository ZIP.",
      );
    const { archive, meta, options } = event.data;
    if (!event.data.incremental) active = undefined;
    if (meta.sourceKind === "zip-upload" || meta.sourceKind === "local-folder")
      active ??= new ParserSession();
    const graph = await runAnalysis(
      archive,
      meta,
      options,
      (progress) => send({ version: 1, kind: "progress", event: progress }),
      undefined,
      active,
    );
    const display = displayGraph(graph);
    send({
      version: 1,
      kind: "complete",
      graph: display,
      masked: display !== graph,
      constructionMs: timings(graph.summary.timings).constructionMs,
      reuse: active?.stats,
    });
  } catch (err) {
    active = undefined;
    if (
      !(err instanceof OperationError) &&
      isAnalysisRequest(event.data) &&
      (await workerCannotRead(event.data.archive))
    ) {
      send({
        version: 1,
        kind: "error",
        stage: "worker",
        message: archiveReadFailure,
        recovery: "Continue with local archive reading.",
      });
      return;
    }
    send({
      version: 1,
      kind: "error",
      stage: err instanceof OperationError ? err.stage : "analysis",
      message:
        err instanceof OperationError
          ? err.message
          : "Analysis failed. No raw parser text is shown.",
      recovery: err instanceof OperationError ? err.recovery : "Review the repository and retry.",
    });
  }
};
