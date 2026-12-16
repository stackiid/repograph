import CompareWorker from "./comparison.worker?worker&inline";
import {
  compareRequest,
  validResult,
  type ComparisonRequest,
  type ComparisonResult,
} from "../core/comparison/job";
import { record } from "../core/contracts/guards";
export function compareInBrowser(
  request: ComparisonRequest,
  signal: AbortSignal,
  fallback: () => void,
) {
  return new Promise<ComparisonResult>((resolve, reject) => {
    let worker: Worker | undefined,
      stopped = false;
    const cancel = () => {
      stopped = true;
      worker?.terminate();
      reject(new DOMException("Comparison cancelled", "AbortError"));
    };
    if (signal.aborted) {
      cancel();
      return;
    }
    signal.addEventListener("abort", cancel, { once: true });
    function finish() {
      stopped = true;
      worker?.terminate();
      signal.removeEventListener("abort", cancel);
    }
    function local() {
      if (stopped) return;
      stopped = true;
      worker?.terminate();
      fallback();
      setTimeout(() => {
        if (!signal.aborted) compareRequest(request).then(resolve, reject).finally(finish);
      }, 0);
    }
    try {
      worker = new CompareWorker();
      worker.onerror = worker.onmessageerror = local;
      worker.onmessage = ({ data }: MessageEvent<unknown>) => {
        if (stopped) return;
        if (!record(data) || data.version !== 1) {
          local();
          return;
        }
        if (typeof data.error === "string") {
          finish();
          reject(new Error(data.error));
          return;
        }
        if (!validResult(data.result)) {
          local();
          return;
        }
        finish();
        resolve(data.result);
      };
      worker.postMessage(request);
    } catch {
      local();
    }
  });
}
