import Engine from "./comparison.worker?worker&inline";
import type { Review, Plan } from "@/core/review/model";
import { review } from "@/core/review/review";
import { record } from "@/core/contracts/guards";
export async function reviewInBrowser(plan: Plan, signal: AbortSignal) {
  signal.throwIfAborted();
  return new Promise<Review>((resolve, reject) => {
    let worker: Worker | undefined,
      finished = false;
    function stop() {
      worker?.terminate();
      signal.removeEventListener("abort", abort);
      finished = true;
    }
    function abort() {
      stop();
      reject(new DOMException("Cancelled", "AbortError"));
    }
    function fallback() {
      if (finished) return;
      stop();
      review(plan)
        .then((r) => {
          signal.throwIfAborted();
          resolve(r);
        })
        .catch(reject);
    }
    signal.addEventListener("abort", abort, { once: true });
    try {
      worker = new Engine();
      worker.onerror = worker.onmessageerror = fallback;
      worker.onmessage = ({ data }: MessageEvent<unknown>) => {
        if (finished) return;
        stop();
        if (!record(data) || data.version !== 3)
          return reject(new Error("Unrecognized review reply."));
        if (typeof data.error === "string") return reject(new Error(data.error));
        const v = data.review;
        if (
          !record(v) ||
          !Array.isArray(v.rows) ||
          v.rows.length > 7500 ||
          !Array.isArray(v.limits) ||
          !Array.isArray(v.patchPaths) ||
          typeof v.key !== "string" ||
          typeof v.baseKey !== "string" ||
          typeof v.mode !== "string" ||
          !v.rows.every(
            (r) =>
              record(r) &&
              typeof r.title === "string" &&
              typeof r.file === "string" &&
              typeof r.detail === "string" &&
              Number.isSafeInteger(r.line),
          )
        )
          return reject(new Error("Invalid review result."));
        resolve(v as unknown as Review);
      };
      worker.postMessage({ version: 3, plan });
    } catch {
      fallback();
    }
  });
}
