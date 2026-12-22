import { fetchPublicGitHubArchive, type ParsedGitHubRepo } from "@/core/archive/githubFetcher";
import type { AnalysisProgressEvent } from "@/core/contracts/types";

// Abort sibling requests as well as the failing request. Keep local analysis independent.
export async function downloadPublic(
  repo: ParsedGitHubRepo,
  limit: number,
  update: (event: AnalysisProgressEvent) => void,
  signal: AbortSignal,
) {
  const active = new AbortController();
  const stop = () => active.abort();
  let reason = "",
    timer: number | undefined;
  const fail = (message: string) => {
    if (!active.signal.aborted) {
      reason = message;
      stop();
    }
  };
  const lost = () =>
    fail("Connection lost during download. Reconnect and try again or import a local ZIP.");
  function report(message: string, completed?: number, total?: number) {
    if (active.signal.aborted) return;
    clearTimeout(timer);
    timer = window.setTimeout(
      () => fail("No response from GitHub for 60 seconds. Retry or use a local ZIP."),
      60000,
    );
    update({ stage: "reading-archive", message, completed, total });
  }
  signal.throwIfAborted();
  signal.addEventListener("abort", stop);
  window.addEventListener("offline", lost);
  try {
    const result = await fetchPublicGitHubArchive(repo, limit, report, active.signal);
    active.signal.throwIfAborted();
    return result;
  } catch (error) {
    if (reason) throw new Error(reason);
    throw error;
  } finally {
    window.removeEventListener("offline", lost);
    signal.removeEventListener("abort", stop);
    clearTimeout(timer);
    stop();
  }
}
