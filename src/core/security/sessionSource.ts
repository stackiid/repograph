import type { ProjectGraph } from "../contracts/types";
import { maskText } from "./secretScanner";
import { validateRetainedSource } from "../export/sourceValidation";

type Contents = ProjectGraph["sourceContents"];
type Restore = (signal?: AbortSignal) => Promise<Contents>;
let originals = new WeakMap<Contents, Restore>();
export function forgetOriginals() {
  originals = new WeakMap();
}
export function rememberSource(graph: ProjectGraph, restore: Restore) {
  originals.set(graph.sourceContents, restore);
  return graph;
}
// Analysis workers send safe text to the display. Keep an original File only in
// this tab when a one-time, deliberate source request may need to read it again.
export function displayGraph(graph: ProjectGraph) {
  const contents: Contents = Object.create(null);
  let changed = false;
  for (const [file, source] of Object.entries(graph.sourceContents)) {
    contents[file] = maskText(source);
    changed ||= contents[file] !== source;
  }
  // Imported snippets might be fragments from a multiline block without its
  // opening delimiter. Only analysis can generate trusted preview fragments.
  const safe = changed ? { ...graph, sourceContents: contents } : graph;
  if (graph.sourceKind !== "snapshot-import") return safe;
  return {
    ...safe,
    edges: safe.edges.map((e) => ({
      ...e,
      evidence: e.evidence.map((v) => ({ ...v, codeSnippet: "" })),
    })),
    unresolvedImports: safe.unresolvedImports.map((v) => ({ ...v, codeSnippet: "" })),
  };
}
export function displaySaved(graph: ProjectGraph) {
  const display = displayGraph(graph);
  return display === graph ? graph : rememberSource(display, async () => graph.sourceContents);
}
export async function authorizedSource(graph: ProjectGraph, signal?: AbortSignal) {
  const restore = originals.get(graph.sourceContents);
  if (!restore) return graph;
  signal?.throwIfAborted();
  const sourceContents = await restore(signal);
  signal?.throwIfAborted();
  if (
    restore !== originals.get(graph.sourceContents) ||
    Object.keys(sourceContents).length !== Object.keys(graph.sourceContents).length ||
    Object.entries(sourceContents).some(
      ([path, text]) => maskText(text) !== graph.sourceContents[path],
    )
  ) {
    throw Error("Original source no longer matches this map. Reimport before saving with source.");
  }
  const restored = { ...graph, sourceContents };
  validateRetainedSource(restored);
  return restored;
}
