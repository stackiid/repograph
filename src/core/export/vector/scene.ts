import type { FileNode, LayoutMode, RelationshipEdge } from "../../contracts/types";
import { computeGraphLayout, type ComputedLayout } from "../../graph/layoutEngine";
import { palettes, type Presentation } from "../presentation";
import { clip, svgLimits } from "../limits";
import { pipes, pipeRoute } from "../../graph/routing/pipelines";
import { reserveLanes } from "../../graph/layouts/wiring";
import { bounds, w, h } from "./geometry";
import { printCard } from "./printCard";
import { card, label, link } from "./primitives";

export function diagramScene(
  nodes: FileNode[],
  edges: RelationshipEdge[],
  layoutMode: LayoutMode,
  p: Presentation,
  options: {
    print?: boolean;
    packed?: boolean;
    arrange?: (layout: ComputedLayout) => void;
    dense?: boolean;
  } = {},
) {
  if (nodes.length > svgLimits.files || edges.length > svgLimits.edges)
    throw new Error(
      "Diagram limit is 2,500 files or 9,000 links. Filter the graph to export a smaller selection.",
    );
  if (!nodes.length) {
    if (edges.length) throw new Error("Cannot draw links without files.");
    return null;
  }
  const c = palettes[p.theme],
    layout = computeGraphLayout(nodes, edges, layoutMode, p.spacing);
  options.arrange?.(layout);
  if (!options.packed) reserveLanes(layout, layoutMode, p.spacing);
  const parts: string[] = [];
  for (const b of layout.clusters)
    parts.push(
      `<rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" fill="${c.group}" stroke="${c.border}" stroke-dasharray="5 4" rx="10"/>`,
      label(clip(b.directory, 50), b.x + 16, b.y + 28, 14, c.muted, b.width - 32, true),
    );
  const routes = pipes(
    nodes.map((n) => ({ id: n.id, ...layout.positions[n.id], width: w, height: h })),
    edges,
  );
  if (routes.length !== edges.length)
    throw new Error("An export link has no visible endpoint. Reset the graph filters.");
  const byId = new Map(edges.map((e) => [e.id, e]));
  for (const pipe of routes) {
    const e = byId.get(pipe.id)!;
    const line = pipeRoute(pipe);
    if (line.stem)
      parts.push(`<path d="${line.stem}" fill="none" stroke="${c.line}" stroke-width="2.4"/>`);
    if (line.junction)
      parts.push(
        `<circle cx="${line.junction.x}" cy="${line.junction.y}" r="3.7" fill="${e.inCycle ? c.cycle : c.line}"/>`,
      );
    parts.push(link(e, layout, c, line.d, options.dense));
  }
  for (const file of nodes) parts.push((options.print ? printCard : card)(file, layout, p, c));
  return { ...bounds(layout, nodes), content: parts.join("\n") };
}
