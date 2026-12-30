import { authorizedSource, displaySaved, rememberSource } from "../core/security/sessionSource";
import { openSnapshotFile } from "../core/export/bundle/open";
import FileWorker from "./file.worker?worker&inline";
import {
  processFile,
  readFileReply,
  type FileTask,
  type FileResult,
  type Message,
} from "./fileProtocol";
export async function fileInBrowser(
  task: FileTask,
  signal: AbortSignal,
  onFallback: () => void,
): Promise<FileResult> {
  if ((task.kind === "json" || task.kind === "bundle") && task.includeSource)
    task = { ...task, graph: await authorizedSource(task.graph, signal) };
  const message: Message = { version: 1, task };
  return new Promise((resolve, reject) => {
    let worker: Worker | undefined,
      finished = false,
      local = false;
    function stop() {
      finished = true;
      worker?.terminate();
      signal.removeEventListener("abort", cancel);
    }
    function cancel() {
      stop();
      reject(new DOMException("File operation cancelled", "AbortError"));
    }
    function fallback() {
      if (finished || local) return;
      local = true;
      worker?.terminate();
      onFallback();
      setTimeout(() => {
        if (!finished)
          processFile(message, signal)
            .then((v) => resolve(v instanceof Blob ? v : displaySaved(v)), reject)
            .finally(stop);
      }, 0);
    }
    if (signal.aborted) {
      cancel();
      return;
    }
    signal.addEventListener("abort", cancel, { once: true });
    try {
      worker = new FileWorker();
      worker.onerror = worker.onmessageerror = fallback;
      worker.onmessage = ({ data }: MessageEvent<unknown>) => {
        if (finished || local) return;
        stop();
        try {
          const result = readFileReply(task, data);
          if (task.kind === "open" && !(result instanceof Blob)) {
            const file = task.file;
            rememberSource(
              result,
              async (abort) => (await openSnapshotFile(file, abort)).graph.sourceContents,
            );
          }
          resolve(result);
        } catch (err) {
          reject(err);
        }
      };
      worker.postMessage(message);
    } catch {
      fallback();
    }
  });
}
