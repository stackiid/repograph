import { analyzeZipProject } from "../core/analysis/analyzeProject";
import { isAnalysisRequest, type AnalysisReply } from "./analysisProtocol";
import { OperationError } from "../core/diagnostics/operationError";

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
    const graph = await analyzeZipProject(archive, meta, options, (progress) =>
      send({ version: 1, kind: "progress", event: progress }),
    );
    send({ version: 1, kind: "complete", graph });
  } catch (err) {
    send({
      version: 1,
      kind: "error",
      stage: err instanceof OperationError ? err.stage : "analysis",
      message: err instanceof Error ? err.message : "Analysis failed.",
      recovery: err instanceof OperationError ? err.recovery : "Review the repository and retry.",
    });
  }
};
