/// <reference types="vite/client" />
import { rememberSource, displaySaved } from "../core/security/sessionSource";
import { extractZipArchive } from "../core/archive/zipReader";
import { sample } from "../core/performance/session";
import type { ReuseStats } from "../core/analysis/incremental/parserSession";
import AnalysisWorker from "./analysis.worker?worker&inline";
import { runAnalysis } from "./runAnalysis";
import { validateGraph } from "../core/contracts/validateGraph";
import { checkCancellation, OperationError } from "../core/diagnostics/operationError";
import type { AnalysisOptions, AnalysisProgressEvent, ProjectGraph } from "../core/contracts/types";
import {
  archiveReadFailure,
  readReply,
  folderData,
  type AnalysisRequest,
  type ArchiveData,
  type ArchiveMetadata,
} from "./analysisProtocol";

class WorkerUnavailable extends Error {}
class WorkerArchiveUnavailable extends WorkerUnavailable {}
let session: Worker | undefined;
export function forgetAnalysis() {
  session?.terminate();
  session = undefined;
}
function runWorker(
  job: AnalysisRequest,
  update: (event: AnalysisProgressEvent) => void,
  signal: AbortSignal,
  summary?: (stats: ReuseStats) => void,
): Promise<ProjectGraph> {
  return new Promise((resolve, reject) => {
    let worker: Worker;
    try {
      if (!job.incremental) forgetAnalysis();
      worker = session ?? new AnalysisWorker();
      session = undefined;
    } catch {
      reject(new WorkerUnavailable());
      return;
    }
    const close = (keep = false) => {
      worker.onmessage = null;
      worker.onerror = null;
      worker.onmessageerror = null;
      if (keep) {
        forgetAnalysis();
        session = worker;
      } else worker.terminate();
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
        close(
          reply.kind === "complete" &&
            (job.meta.sourceKind === "zip-upload" || job.meta.sourceKind === "local-folder"),
        );
        if (reply.kind === "complete") {
          if (reply.constructionMs !== undefined)
            sample(reply.graph.summary.timings, "constructionMs", reply.constructionMs);
          if (reply.reuse) summary?.(reply.reuse);
          if (reply.masked) {
            const { archive, options } = job;
            const { scanExclusions: _private, ...limits } = options;
            rememberSource(reply.graph, async (abort) => {
              const { files } = folderData(archive)
                ? archive.inventory
                : await extractZipArchive(archive, limits, undefined, abort);
              return Object.fromEntries(
                files.flatMap((f) => (f.content === null ? [] : [[f.path, f.content]])),
              );
            });
          }
          resolve(reply.graph);
        } else if (reply.stage === "worker" && reply.message === archiveReadFailure)
          reject(new WorkerArchiveUnavailable());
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
  incremental?: (stats: ReuseStats) => void,
): Promise<ProjectGraph> {
  checkCancellation(signal);
  try {
    return await runWorker(
      { version: 1, archive, meta, options, incremental: !!incremental },
      update,
      signal,
      incremental,
    );
  } catch (err) {
    if (!(err instanceof WorkerUnavailable)) throw err;
    checkCancellation(signal);
    // Retry once with bounded bytes. A buffer cannot re-enter this branch.
    if (
      err instanceof WorkerArchiveUnavailable &&
      archive instanceof Blob &&
      archive.size <= Math.min(options.maxArchiveBytes, 8 * 1024 ** 2)
    ) {
      update({ stage: "reading-archive", message: "Reading the local archive for the worker." });
      const bytes = await archive.arrayBuffer();
      checkCancellation(signal);
      return analyzeInBrowser(bytes, meta, options, update, signal, incremental);
    }
    update({ stage: "reading-archive", message: "Worker unavailable. Continuing in this tab." });
    const graph = await runAnalysis(archive, meta, options, update, signal);
    incremental?.({
      reason: "Worker unavailable",
      reused: 0,
      parsed: graph.summary.analyzedFiles + graph.summary.parseErrorCount,
    });
    graph.diagnostics.push({
      id: "worker-fallback",
      severity: "warning",
      stage: "worker",
      message: "Analysis ran on the main thread because the worker was unavailable.",
    });
    return displaySaved(validateGraph(graph));
  }
}
