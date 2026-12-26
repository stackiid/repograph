import type { GraphFilterState, ProjectGraph } from "@/core/contracts/types";
import type { Appearance } from "../settings/appearance";
// See docs/testing/PERFORMANCE_BENCHMARKS.md for the repeatable renderer samples.
export function renderPolicy(n: number, e: number, a: Appearance) {
  const large = n >= 100 || e >= 160;
  return {
    compact: a.density === "compact" || a.detail === "compact" || (a.detail === "auto" && large),
    labels: a.labels === "all" || (a.labels === "auto" && e <= 40 && a.detail !== "compact"),
    cull: large,
    overview: (n >= 400 || e >= 760) && a.detail === "auto",
  };
}
export function automaticFolders(
  graph: ProjectGraph,
  f: GraphFilterState,
  appearance: Appearance,
  trace: boolean,
) {
  if (
    !f.autoGroup ||
    graph.nodes.length >= 700 ||
    trace ||
    f.focusNodeId ||
    f.searchQuery ||
    f.selectedExtensions.length ||
    f.selectedDirectories.length ||
    f.onlyCycles ||
    f.onlyOrphans ||
    f.hideIsolated ||
    f.collapsedDirectories.length ||
    !renderPolicy(graph.nodes.length, graph.edges.length, appearance).overview
  )
    return f;
  const paths = new Set(graph.nodes.map((n) => n.directory));
  if (paths.size <= 1) return f;
  // Stop at the first level with useful branches instead of collapsing a shared src/ root.
  const dirs = [...paths].map((p) => p.split("/"));
  for (let level = 0; level < Math.max(...dirs.map((d) => d.length)); level++) {
    const keys = [...new Set(dirs.map((d) => d.slice(0, level + 1).join("/")))];
    if (keys.length === 1) continue;
    const parents = new Set<string>();
    for (const key of keys) {
      const parts = key.split("/");
      for (let i = 1; i < parts.length; i++) parents.add(parts.slice(0, i).join("/"));
    }
    const collapsedDirectories = keys.filter((k) => k !== "." && !parents.has(k));
    if (collapsedDirectories.length)
      return { ...f, groupBy: "folder" as const, collapsedDirectories };
  }
  return f;
}
