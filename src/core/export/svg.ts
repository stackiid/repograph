import { wordmark, stamp } from "./png/annotations";
import type { FileNode, LayoutMode, RelationshipEdge } from "../contracts/types";
import { presentation, palettes, type Presentation } from "./presentation";
import { boundedText, clip, svgLimits } from "./limits";
import { diagramScene } from "./vector/scene";
import { label, marker } from "./vector/primitives";
import { xml } from "./vector/xml";
export function generateStandaloneSvg(
  projectName: string,
  nodes: FileNode[],
  edges: RelationshipEdge[],
  layoutMode: LayoutMode,
  options: Partial<Presentation> = {},
  report?: { created: string; demo: boolean },
): string {
  const p = presentation(options),
    c = palettes[p.theme],
    { width, height } = p;
  const scene = diagramScene(nodes, edges, layoutMode, p);
  const title = p.title.trim() || clip(projectName, 80) || "RepoGraph";
  const summary = nodes.length + " files · " + edges.length + " directed links · " + layoutMode;
  const offset = report ? 70 : 0;
  const top = offset + (p.notes.trim() ? 106 : 78),
    foot = p.legend ? 52 : 16;
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc" font-family="monospace">
 <title id="title">${xml(title)}</title><desc id="desc">${xml(summary + " " + p.notes)}</desc>
 <defs>${marker("link", c.line)}${marker("cycle", c.cycle)}</defs>`,
    p.background === "solid" ? `<rect width="100%" height="100%" fill="${c.canvas}"/>` : "",
    ...(report
      ? [
          '<g transform="translate(-4 0) scale(.68)">' + wordmark(c) + "</g>",
          label("Created " + stamp(report.created), width - 310, 31, 12, c.muted, 286),
          label(
            (report.demo ? "Demo · " : "") + projectName + " · Filtered diagram",
            24,
            65,
            13,
            c.muted,
            width - 48,
          ),
        ]
      : []),
    label(title, 24, offset + 34, 22, c.ink, width - 48, true),
    label(summary, 24, offset + 58, 13, c.entry, width - 48),
    label(p.notes.trim(), 24, offset + 83, 13, c.muted, width - 48),
  ];
  if (!scene) {
    parts.push(label("Empty graph selection", 24, top + 42, 18, c.muted, width - 48));
  } else {
    parts.push(
      `<svg x="16" y="${top}" width="${width - 32}" height="${height - top - foot}" viewBox="${scene.viewBox}" preserveAspectRatio="xMidYMid meet">`,
      scene.content,
      "</svg>",
    );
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
