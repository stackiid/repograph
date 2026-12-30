import { useEffect, useRef, useState } from "react";
import {
  inspectFolder,
  readFolder,
  verifyRead,
  folderScope,
  type Directory,
  type FolderSource,
  type Inventory,
  type ScopeRules,
} from "@/core/archive/folder";
import { revisionManifest, bodies } from "@/core/analysis/incremental/manifest";
import { updateGraph } from "@/core/analysis/incremental/update";
import type { AnalysisSettings } from "@/core/security/exclusions";
import type { ProjectGraph } from "@/core/contracts/types";
import { OperationError } from "@/core/diagnostics/operationError";
import { analyzeInBrowser } from "@/workers/analyzeInBrowser";
import type { ReuseStats } from "@/core/analysis/incremental/parserSession";
import { useFollow } from "./useFollow";

type WindowPicker = Window & {
  showDirectoryPicker?: (options: { mode: "read" }) => Promise<Directory>;
};
type Snapshot = {
  id: string;
  root: string;
  handle?: Directory;
  rules: ScopeRules;
  generation: number;
  settings: string;
  contents: ReturnType<typeof bodies>;
};
type Review = { source: FolderSource; inventory: Inventory; updating: boolean };
type Options = {
  graph: ProjectGraph | null;
  options: AnalysisSettings;
  active: boolean;
  load: (g: ProjectGraph) => void;
  replace: (g: ProjectGraph) => void;
};
export type FolderFlow = ReturnType<typeof useFolders>;

export function useFolders({ graph, options, load, replace, active }: Options) {
  const [current, connect] = useState<Snapshot>();
  const [preview, review] = useState<Review>();
  const [following, follow] = useState(false),
    [stale, setStale] = useState(false);
  const [busy, report] = useState(""),
    [error, warn] = useState(""),
    [status, say] = useState("");
  const [details, show] = useState(false);
  const [last, save] = useState<{
    diff: ReturnType<typeof revisionManifest>;
    stats: ReuseStats;
    time: number;
    previous?: ProjectGraph;
    excluded: number;
    oldExcluded: number;
    beforeLinks: number;
    afterLinks: number;
    generation: number;
  }>();
  const input = useRef<HTMLInputElement>(null),
    reselect = useRef(false);
  const sequence = useRef(0),
    job = useRef<AbortController | null>(null);
  const fresh = useRef({ graph, replace, load, active, options });
  fresh.current = { graph, replace, load, active, options };
  const connected = !!graph && current?.id === graph.id;
  const handle = connected ? current?.handle : undefined;
  const available =
    typeof window !== "undefined" &&
    typeof (window as WindowPicker).showDirectoryPicker === "function" &&
    window.isSecureContext;
  const canList =
    typeof document !== "undefined" && "webkitdirectory" in document.createElement("input");
  function halt() {
    ++sequence.current;
    job.current?.abort();
    job.current = null;
    report("");
  }
  function close() {
    halt();
    review(undefined);
    show(false);
    warn("");
  }
  function release() {
    setStale(false);
    close();
    follow(false);
    connect(undefined);
    save(undefined);
    say("");
  }
  useEffect(
    () => () => {
      ++sequence.current;
      job.current?.abort();
    },
    [],
  );
  useEffect(() => {
    if (current && !connected) release();
  }, [graph?.id]);
  useEffect(() => {
    if (!active) {
      follow(false);
      halt();
      show(false);
      review(undefined);
      warn("");
    }
  }, [active]);
  function stop() {
    setStale(true);
    follow(false);
    if (job.current) {
      halt();
      say("Paused. Previous analysis retained. Refresh to check for edits.");
    } else say("Following paused. Refresh to check for edits.");
  }
  async function task(label: string, op: (signal: AbortSignal, gen: number) => Promise<boolean>) {
    halt();
    const id = sequence.current,
      controller = new AbortController();
    job.current = controller;
    warn("");
    report(label);
    const timeout = window.setTimeout(() => {
      if (sequence.current === id) {
        halt();
        setStale(true);
        follow(false);
        warn("Read timed out. Retry with a smaller scope.");
      }
    }, 180000);
    try {
      return await op(controller.signal, id);
    } catch (e) {
      if (id === sequence.current) {
        follow(false);
        if (e instanceof DOMException && e.name === "AbortError")
          say("Selection canceled. The current map is unchanged.");
        else {
          setStale(true);
          warn(
            e instanceof OperationError
              ? e.message
              : "Access expired or a file changed while reading. Choose the folder again.",
          );
        }
      }
      return false;
    } finally {
      clearTimeout(timeout);
      if (id === sequence.current) {
        job.current = null;
        report("");
      }
    }
  }
  async function stage(source: FolderSource, updating: boolean, signal: AbortSignal) {
    const inventory = await inspectFolder(
      source,
      signal,
      (n) => {
        if (!signal.aborted) report("Checking entries · " + n);
      },
      options,
    );
    signal.throwIfAborted();
    if (updating && current && inventory.root !== current.root)
      throw new OperationError("inventory", "Different root. Open it as a new project.", "");
    if (
      updating &&
      handle &&
      "handle" in source &&
      handle.isSameEntry &&
      !(await handle.isSameEntry(source.handle))
    )
      throw new OperationError(
        "inventory",
        "This is a different directory. Open it as a new project.",
        "",
      );
    signal.throwIfAborted();
    review({ inventory, source, updating });
    return false;
  }
  function pick(updating = false, list = false) {
    follow(false);
    close();
    if (available && !list) {
      void task("Waiting for a folder selection…", async (signal) => {
        const picked = await (window as WindowPicker).showDirectoryPicker!({ mode: "read" });
        signal.throwIfAborted();
        report("Checking folder scope…");
        return stage({ handle: picked }, updating, signal);
      });
    } else {
      reselect.current = updating;
      if (canList) input.current?.click();
      else warn("Directory selection is unavailable. Choose a ZIP instead.");
    }
  }
  function selected(files: FileList | null) {
    if (!files?.length) return;
    if (files.length > 20000) {
      warn("More than 20,000 files. Choose a smaller root.");
      return;
    }
    void task("Checking selected files…", (signal) =>
      stage({ files: Array.from(files) }, reselect.current, signal),
    );
  }
  async function analyze(
    source: FolderSource,
    updating: boolean,
    rules: ScopeRules,
    signal: AbortSignal,
    generation: number,
    initial?: Inventory,
    auto = false,
  ) {
    const start = performance.now();
    const inventory = initial ?? (await inspectFolder(source, signal, undefined, options));
    const inspected = performance.now();
    const plan = folderScope(inventory, options, rules);
    if (updating && plan.omitted && !initial)
      throw new OperationError(
        "inventory",
        "The updated folder is over budget. Review scope before continuing.",
        "",
      );
    const planned = performance.now();
    let last = planned;
    const raw = await readFolder(plan, signal, (n) => {
      if (n !== plan.sources && performance.now() - last < 140) return;
      last = performance.now();
      if (!signal.aborted) report("Reading " + n + " / " + plan.sources);
    });
    signal.throwIfAborted();
    const loaded = performance.now();
    const contents = Object.fromEntries(raw.files.map((f) => [f.path, f.content]));
    const sizes = new Map(graph?.nodes.map((n) => [n.id, n.sizeBytes]));
    const delta = revisionManifest(updating && current ? current.contents : {}, contents);
    if (
      auto &&
      !delta.changed.length &&
      !delta.added.length &&
      !delta.removed.length &&
      graph &&
      JSON.stringify(raw.excludedEntries) === JSON.stringify(graph.excludedEntries) &&
      current?.settings === JSON.stringify(options) &&
      raw.files.every((f) => sizes.get(f.path) === f.sizeBytes)
    ) {
      await verifyRead(source, inventory, plan, signal, options, contents);
      signal.throwIfAborted();
      setStale(false);
      say("Verified · No file changes");
      return false;
    }
    let stats: ReuseStats = { parsed: 0, reused: 0, reason: "New session" };
    const workerStart = performance.now();
    const result = await analyzeInBrowser(
      { inventory: raw, readingMs: performance.now() - start },
      { name: inventory.root, sourceKind: "local-folder", sourceOriginLabel: "Local folder" },
      options,
      (event) => {
        if (!signal.aborted) report(event.message);
      },
      signal,
      updating
        ? (s) => {
            stats = s;
          }
        : undefined,
    );
    signal.throwIfAborted();
    const workerEnd = performance.now();
    report("Verifying the revision…");
    await verifyRead(source, inventory, plan, signal, options, contents);
    const phases = [start, inspected, planned, loaded, workerStart, workerEnd, performance.now()];
    if (typeof performance.measure === "function")
      ["inspect", "plan", "read", "manifest", "worker-roundtrip", "verify"].forEach((stage, i) => {
        try {
          performance.clearMeasures("folder." + stage);
          performance.measure("folder." + stage, { start: phases[i], end: phases[i + 1] });
        } catch {
          /* Optional local timing. */
        }
      });
    signal.throwIfAborted();
    if (generation !== sequence.current) return false;
    const previous = fresh.current.graph;
    if (updating && (!previous || previous.id !== graph?.id || !fresh.current.active)) return false;
    if (JSON.stringify(options) !== JSON.stringify(fresh.current.options))
      throw new OperationError(
        "inventory",
        "Analysis settings changed. Retry with the new settings.",
        "",
      );
    const next = updating && previous ? updateGraph(previous, result) : result;
    if (updating && previous) {
      const within =
        previous.nodes.reduce((n, f) => n + f.sizeBytes, 0) <= 24 * 1024 ** 2 &&
        previous.edges.length <= 25000;
      save({
        diff: delta,
        stats,
        time: Math.round(performance.now() - start),
        previous: within ? previous : undefined,
        beforeLinks: previous.edges.length,
        afterLinks: next.edges.length,
        excluded: next.excludedEntries.length,
        oldExcluded: previous.excludedEntries.length,
        generation,
      });
      fresh.current.replace(next);
      say(
        "+" +
          delta.added.length +
          " added · " +
          delta.changed.length +
          " edited · " +
          delta.removed.length +
          " removed · " +
          stats.reused +
          " reused",
      );
    } else {
      save(undefined);
      fresh.current.load(next);
      say("Folder ready · " + next.nodes.length + " files");
    }
    setStale(false);
    connect({
      id: next.id,
      root: inventory.root,
      handle: "handle" in source ? source.handle : undefined,
      contents,
      rules,
      generation,
      settings: JSON.stringify(options),
    });
    review(undefined);
    show(false);
    return true;
  }
  function refresh(auto = false) {
    if (!auto) show(false);
    if (!handle || !current) {
      if (!auto) pick(true, true);
      return Promise.resolve(false);
    }
    if (
      auto &&
      (job.current || document.hidden || document.querySelector('[role="dialog"],dialog[open]'))
    )
      return Promise.resolve(false);
    return task("Reading folder…", (signal, id) =>
      analyze({ handle }, true, current.rules, signal, id, undefined, auto),
    );
  }
  function scope() {
    follow(false);
    show(false);
    if (!handle) return pick(true, true);
    void task("Reviewing folder…", (signal) => stage({ handle }, true, signal));
  }
  const monitoring = useFollow(handle, active && following, () => refresh(true), stop);
  return {
    stale,
    input,
    available,
    canList,
    current,
    connected,
    handle,
    follow,
    following,
    monitoring,
    stop,
    selected,
    pick,
    refresh,
    scope,
    busy,
    error,
    status,
    preview,
    details,
    show,
    last,
    close,
    release,
    options,
    submit: (rules: ScopeRules) => {
      if (preview)
        void task("Reading folder…", (signal, id) =>
          analyze(preview.source, preview.updating, rules, signal, id, preview.inventory),
        );
    },
  };
}
