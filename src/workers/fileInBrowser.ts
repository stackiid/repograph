import FileWorker from "./file.worker?worker&inline";
import {
  processFile,
  readFileReply,
  type FileTask,
  type FileResult,
  type Message,
} from "./fileProtocol";
export function fileInBrowser(
  task: FileTask,
  signal: AbortSignal,
  onFallback: () => void,
): Promise<FileResult> {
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
        if (!finished) processFile(message, signal).then(resolve, reject).finally(stop);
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
          resolve(readFileReply(task, data));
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
