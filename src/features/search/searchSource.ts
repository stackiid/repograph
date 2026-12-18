import { sample } from "@/core/performance/session";
import { useEffect, useState, useRef } from "react";
import type { ProjectGraph } from "@/core/contracts/types";
import { projectSearch, type ScanResult, type SearchMode } from "@/core/search/projectSearch";
interface State {
  status: "idle" | "searching" | "cancelled" | "complete" | "error";
  scanned?: number;
  result?: ScanResult;
  error?: string;
}
export function useSourceSearch(
  graph: ProjectGraph,
  query: string,
  mode: SearchMode,
  matchCase: boolean,
) {
  const pending = useRef<AbortController | null>(null);
  const [state, set] = useState<State>({ status: "idle" });
  const [run, restart] = useState(0);
  useEffect(() => {
    if (!query) {
      set({ status: "idle" });
      return;
    }
    const task = new AbortController();
    pending.current = task;
    set({ status: "searching", scanned: 0 });
    const timer = setTimeout(() => {
      const started = performance.now();
      projectSearch(graph, {
        query,
        mode,
        matchCase,
        signal: task.signal,
        progress: (scanned) => {
          if (!task.signal.aborted) set({ status: "searching", scanned });
        },
      })
        .then((result) => {
          if (!task.signal.aborted) {
            sample(graph.summary.timings, "searchMs", performance.now() - started);
            set({ status: "complete", result });
          }
        })
        .catch((error: unknown) => {
          if (!task.signal.aborted)
            set({
              status: "error",
              error: error instanceof Error ? error.message : "Search failed. Try a simpler query.",
            });
        });
    }, 180);
    return () => {
      clearTimeout(timer);
      task.abort();
    };
  }, [graph, query, mode, matchCase, run]);
  return {
    state,
    runAgain: () => restart((n) => n + 1),
    cancel: () => {
      pending.current?.abort();
      set({ status: "cancelled" });
    },
  };
}
