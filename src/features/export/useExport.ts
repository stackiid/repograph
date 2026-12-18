import { recordFailure } from "@/core/diagnostics/issues";
import { sample } from "@/core/performance/session";
import { useEffect, useRef, useState } from "react";
import type { FileTask, FileResult } from "@/workers/fileProtocol";
import { fileInBrowser } from "@/workers/fileInBrowser";
import { triggerBrowserDownload } from "@/core/export/download";
import { describeFailure } from "@/core/diagnostics/operationError";
export function useExport(name: string, key?: import("@/core/contracts/analysis").AnalysisTimings) {
  const pending = useRef<AbortController | null>(null);
  const [error, warn] = useState(""),
    [status, say] = useState(""),
    [busy, lock] = useState(false);
  const slug =
    name
      .replace(/[^A-Za-z0-9_-]+/g, "-")
      .slice(0, 70)
      .toLowerCase() || "project";
  useEffect(() => () => pending.current?.abort(), []);
  function save(filename: string, body: Blob | string, type: string) {
    triggerBrowserDownload(slug + filename, body, type);
    say("Download requested. Check your browser downloads.");
  }
  function download(filename: string, data: string, mime: string) {
    warn("");
    say("");
    try {
      save(filename, data, mime);
    } catch (err) {
      warn(describeFailure(err));
    }
  }
  function cancel() {
    pending.current?.abort();
    pending.current = null;
    lock(false);
    say("Export cancelled.");
  }
  function run(task: Exclude<FileTask, { kind: "open" }>, filename: string) {
    return prepare(filename, (signal, progress) =>
      fileInBrowser(task, signal, () =>
        progress("Worker unavailable. Preparing locally on the main thread..."),
      ),
    );
  }
  async function prepare(
    filename: string,
    create: (signal: AbortSignal, progress: (message: string) => void) => Promise<FileResult>,
  ) {
    if (pending.current) return;
    const started = performance.now();
    const controller = new AbortController();
    pending.current = controller;
    const { signal } = controller;
    lock(true);
    warn("");
    say("Preparing your file locally...");
    try {
      const result = await create(signal, (message) => {
        if (!signal.aborted) say(message);
      });
      if (signal.aborted) return;
      if (!(result instanceof Blob)) throw new Error("Unexpected export response.");
      save(filename, result, result.type);
      if (key) sample(key, "exportMs", performance.now() - started);
    } catch (e) {
      if (!signal.aborted) {
        say("");
        if (key) recordFailure(key, e, "export");
        warn(describeFailure(e));
      }
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        lock(false);
      }
    }
  }
  async function copy(text: string) {
    warn("");
    say("");
    try {
      if (!navigator.clipboard)
        throw new Error("Clipboard unavailable. Download the Mermaid file instead.");
      await navigator.clipboard.writeText(text);
      say("Mermaid copied.");
    } catch (e) {
      if (key) recordFailure(key, e, "export");
      warn(describeFailure(e));
    }
  }
  return { error, status, busy, cancel, download, run, prepare, copy };
}
