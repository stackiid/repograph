import type { FileNode, LayoutMode, RelationshipEdge } from "../contracts/types";
import { computeDirectoryClusterLayout } from "./layouts/directory";
import { topology } from "./layouts/topology";
import { layered } from "./layouts/layered";
import { tree } from "./layouts/tree";
import { radial } from "./layouts/radial";
import { circular } from "./layouts/circular";
import type { ComputedLayout } from "./layouts/geometry";
export type { ComputedLayout, DirectoryClusterBox, NodePosition } from "./layouts/geometry";
export const layouts: Record<LayoutMode, string> = {
  hierarchical: "Layered flow",
  directory: "Folder clusters",
  radial: "Radial hubs",
  circular: "Circular",
  tree: "Dependency tree",
};
export function computeGraphLayout(
  nodes: FileNode[],
  edges: RelationshipEdge[],
  mode: LayoutMode,
  spacing = 1,
): ComputedLayout {
  if (!nodes.length) return { positions: {}, clusters: [] };
  const layout: ComputedLayout =
    mode === "directory"
      ? computeDirectoryClusterLayout(nodes)
      : mode === "radial"
        ? radial(nodes)
        : mode === "circular"
          ? circular(nodes.map((n) => n.id).sort())
          : mode === "tree"
            ? tree(topology(nodes, edges))
            : layered(topology(nodes, edges));
  const scale = Number.isFinite(spacing) ? Math.min(1.6, Math.max(1, spacing)) : 1;
  for (const p of Object.values(layout.positions)) {
    p.x *= scale;
    p.y *= scale;
  }
  for (const box of layout.clusters) {
    box.x *= scale;
    box.y *= scale;
    box.width *= scale;
    box.height *= scale;
  }
  return layout;
}
