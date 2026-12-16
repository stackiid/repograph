import type { FileNode, LayoutMode, RelationshipEdge } from "../contracts/types";
import { computeGraphLayout } from "../graph/layoutEngine";
import { presentation, palettes, type Presentation } from "./presentation";
import { boundedText, clip, svgLimits } from "./limits";
import { bounds } from "./vector/geometry";
import { card, label, link, marker } from "./vector/primitives";
import { xml } from "./vector/xml";
export function generateStandaloneSvg(
  projectName: string,
  nodes: FileNode[],
  edges: RelationshipEdge[],
  layoutMode: LayoutMode,
  options: Partial<Presentation> = {},
): string {
  if (nodes.length > svgLimits.files || edges.length > svgLimits.edges)
    throw new Error(
      "Diagram limit is 1,200 files or 3,600 links. Filter the graph to export a smaller selection.",
    );
  const p = presentation(options),
    c = palettes[p.theme],
    { width, height } = p;
  const title = p.title.trim() || clip(projectName, 80) || "RepoGraph";
  const summary = nodes.length + " files · " + edges.length + " directed links · " + layoutMode;
  const top = p.notes.trim() ? 106 : 78,
    foot = p.legend ? 52 : 16;
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc" font-family="monospace">
 <title id="title">${xml(title)}</title><desc id="desc">${xml(summary + " " + p.notes)}</desc>
 <defs>${marker("link", c.line)}${marker("cycle", c.cycle)}</defs>`,
    p.background === "solid" ? `<rect width="100%" height="100%" fill="${c.canvas}"/>` : "",
    label(title, 24, 34, 22, c.ink, width - 48, true),
    label(summary, 24, 58, 13, c.entry, width - 48),
    label(p.notes.trim(), 24, 83, 13, c.muted, width - 48),
  ];
  if (!nodes.length) {
    if (edges.length) throw new Error("Cannot draw links without files.");
    parts.push(label("Empty graph selection", 24, top + 42, 18, c.muted, width - 48));
  } else {
    const layout = computeGraphLayout(nodes, edges, layoutMode, p.spacing);
    parts.push(
      `<svg x="16" y="${top}" width="${width - 32}" height="${height - top - foot}" viewBox="${bounds(layout, nodes)}" preserveAspectRatio="xMidYMid meet">`,
    );
    for (const b of layout.clusters)
      parts.push(
        `<rect x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" fill="${c.group}" stroke="${c.border}" stroke-dasharray="5 4" rx="10"/>`,
        label(clip(b.directory, 50), b.x + 16, b.y + 28, 14, c.muted, b.width - 32, true),
      );
    for (const e of edges) parts.push(link(e, layout, c));
    for (const file of nodes) parts.push(card(file, layout, p, c));
    parts.push("</svg>");
  }
  if (p.legend)
    parts.push(
      `<path d="M24 ${height - 47} H${width - 24}" stroke="${c.border}"/>`,
      label("Entry", 24, height - 18, 13, c.entry, 50, true),
      label("Cycle", 93, height - 18, 13, c.cycle, 52, true),
      label(
        "Arrow = uses dependency · Dashed = dynamic or re-export",
        163,
        height - 18,
        13,
        c.ink,
        width - 188,
      ),
    );
  return boundedText([...parts, "</svg>"].join("\n"), svgLimits.bytes, "SVG");
}
