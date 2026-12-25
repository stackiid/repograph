import type { FileNode, LayoutMode, RelationshipEdge } from "../../contracts/types";
import { computeGraphLayout, type ComputedLayout } from "../../graph/layoutEngine";
import { palettes, type Presentation } from "../presentation";
import { clip, svgLimits } from "../limits";
import { makeRouter } from "../../graph/routing/route";
import { bounds, w, h } from "./geometry";
import { card, label, link } from "./primitives";

export function diagramScene(
  nodes: FileNode[],
  edges: RelationshipEdge[],
  layoutMode: LayoutMode,
  p: Presentation,
  options: { arrange?: (layout: ComputedLayout) => void; dense?: boolean } = {},
) {
  if (nodes.length > svgLimits.files || edges.length > svgLimits.edges)
    throw new Error(
      "Diagram limit is 1,200 files or 3,600 links. Filter the graph to export a smaller selection.",
    );
  if (!nodes.length) {
    if (edges.length) throw new Error("Cannot draw links without files.");
    return null;
  }
  const c = palettes[p.theme],
    layout = computeGraphLayout(nodes, edges, layoutMode, p.spacing);
  options.arrange?.(layout);
  const parts: string[] = [];
  for (const b of layout.clusters)
    parts.push(
      `<rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" fill="${c.group}" stroke="${c.border}" stroke-dasharray="5 4" rx="10"/>`,
      label(clip(b.directory, 50), b.x + 16, b.y + 28, 14, c.muted, b.width - 32, true),
    );
  const route = makeRouter(
    nodes.map((n) => ({ id: n.id, ...layout.positions[n.id], width: w, height: h })),
  );
  for (const e of edges) {
    const line = route(e.id, e.source, e.target);
    if (!line) throw new Error("An export link has no visible endpoint. Reset the graph filters.");
    parts.push(link(e, layout, c, line.d, options.dense));
  }
  for (const file of nodes) parts.push(card(file, layout, p, c));
  return { ...bounds(layout, nodes), content: parts.join("\n") };
}
