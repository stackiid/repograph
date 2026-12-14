/// <reference types="vite/client" />
import AnalysisWorker from "./analysis.worker?worker&inline";
import { analyzeZipProject } from "../core/analysis/analyzeProject";
import { validateGraph } from "../core/contracts/validateGraph";
import { checkCancellation, OperationError } from "../core/diagnostics/operationError";
import type { AnalysisOptions, AnalysisProgressEvent, ProjectGraph } from "../core/contracts/types";
import {
  readReply,
  type AnalysisRequest,
  type ArchiveData,
  type ArchiveMetadata,
} from "./analysisProtocol";

class WorkerUnavailable extends Error {}
function runWorker(
  job: AnalysisRequest,
  update: (event: AnalysisProgressEvent) => void,
  signal: AbortSignal,
): Promise<ProjectGraph> {
  return new Promise((resolve, reject) => {
    let worker: Worker;
    try {
      worker = new AnalysisWorker();
    } catch {
      reject(new WorkerUnavailable());
      return;
    }
    const close = () => {
      worker.terminate();
      signal.removeEventListener("abort", abort);
    };
    const abort = () => {
      close();
      reject(new DOMException("Import cancelled.", "AbortError"));
    };
    signal.addEventListener("abort", abort, { once: true });
    if (signal.aborted) {
      abort();
      return;
    }
    worker.onerror = worker.onmessageerror = () => {
      close();
      reject(new WorkerUnavailable());
    };
    worker.onmessage = ({ data }: MessageEvent<unknown>) => {
      try {
        const reply = readReply(data);
        if (reply.kind === "progress") {
          update(reply.event);
          return;
        }
        close();
        if (reply.kind === "complete") resolve(reply.graph);
        else reject(new OperationError(reply.stage, reply.message, reply.recovery));
      } catch (err) {
        close();
        reject(err);
      }
    };
    try {
      worker.postMessage(job);
    } catch {
      close();
      reject(new WorkerUnavailable());
    }
  });
}

export async function analyzeInBrowser(
  archive: ArchiveData,
  meta: ArchiveMetadata,
  options: AnalysisOptions,
  update: (e: AnalysisProgressEvent) => void,
  signal: AbortSignal,
) {
  checkCancellation(signal);
  try {
    return await runWorker({ version: 1, archive, meta, options }, update, signal);
  } catch (err) {
    if (!(err instanceof WorkerUnavailable)) throw err;
    checkCancellation(signal);
    update({ stage: "reading-archive", message: "Worker unavailable. Continuing in this tab." });
    const graph = await analyzeZipProject(archive, meta, options, update, signal);
    graph.diagnostics.push({
      id: "worker-fallback",
      severity: "warning",
      stage: "worker",
      message: "Analysis ran on the main thread because the worker was unavailable.",
    });
    return validateGraph(graph);
  }
}
