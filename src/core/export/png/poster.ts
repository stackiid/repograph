import { techSummary } from "../../technologies/inventory";
import { printLayout } from "./printLayout";
import { printSize } from "../vector/printCard";
import { fitLayers } from "./fitLayers";
import type { FileNode, LayoutMode, ProjectGraph, RelationshipEdge } from "../../contracts/types";
import { layouts } from "../../graph/layoutEngine";
import { boundedText, clip, svgLimits } from "../limits";
import { palettes, presentation, type Presentation } from "../presentation";
import { label, marker } from "../vector/primitives";
import { diagramScene } from "../vector/scene";
import { xml } from "../vector/xml";
import { legend, projectSummary, stamp, stat, wordmark } from "./annotations";
import type { Size } from "./resolution";

const sources = {
  "local-folder": "Local folder",
  "zip-upload": "Local ZIP",
  "github-archive": "GitHub archive",
  "snapshot-import": "Snapshot",
  "demo-fixture": "Demo",
};
export interface PosterInput {
  scope?: "Entire project" | "Selected part" | `Detail ${number} of ${number}`;
  graph: ProjectGraph;
  files: FileNode[];
  edges: RelationshipEdge[];
  layout: LayoutMode;
  style: Presentation;
}
export function planPoster({ graph, files, edges, layout, style, scope }: PosterInput, fit = true) {
  const p = presentation(style),
    c = palettes[p.theme],
    packed =
      fit && layout === "hierarchical" && (files.length >= 36 || !!scope?.startsWith("Detail ")),
    scene = diagramScene(files, edges, layout, p, {
      print: true,
      packed,
      dense: edges.length >= 240,
      arrange: packed
        ? (positions) => printLayout(positions, files, edges, p.spacing)
        : fit && layout === "hierarchical"
          ? (positions) => fitLayers(positions, edges, p.spacing)
          : undefined,
    });
  const project = clip(graph.name.trim(), 80) || "Untitled project";
  const title = p.title.trim() || project;
  // Keep long headings inside the fixed title column.
  const titleWidth = Array.from(title).reduce(
    (total, char) =>
      total + (/[ilI. ,:!]/.test(char) ? 0.32 : /[MW@%]|[^ -~]/.test(char) ? 1 : 0.75),
    0,
  );
  const caption = [
    ...(p.title.trim() ? [project] : []),
    graph.isDemo ? "Demo" : sources[graph.sourceKind],
    layouts[layout],
    scope ??
      (files.length === graph.nodes.length && edges.length === graph.edges.length
        ? "Entire project"
        : "Selected part"),
  ].join("   /   ");
  const notes = p.notes.trim();
  const tech = techSummary(files);
  const top = (notes ? 218 : 188) + (tech ? 30 : 0);
  const panelHeight = fit
    ? Math.min(
        1560,
        Math.max(320, scene ? Math.ceil((scene.height * 1168) / scene.width) + 32 : 320),
      )
    : Math.round((1200 * p.height) / p.width);
  const scale = scene ? Math.min(1168 / scene.width, (panelHeight - 32) / scene.height, 1.65) : 1;
  const summaryY = top + panelHeight + (p.legend ? 74 : 24);
  const size = { width: 1280, height: summaryY + 92 };
  const transparent = p.background === "transparent";
  const ratio = (shown: number, total: number) =>
    shown === total ? String(total) : shown + " / " + total;
  const drawing = scene
    ? `<svg x="${640 - (scene.width * scale) / 2}" y="${top + (panelHeight - scene.height * scale) / 2}" width="${scene.width * scale}" height="${scene.height * scale}" viewBox="${scene.viewBox}" font-family="monospace">${scene.content}</svg>`
    : `<text x="640" y="${top + panelHeight / 2}" text-anchor="middle" font-size="22" fill="${c.muted}">Empty graph selection</text>`;
  const body = `<defs>
    ${marker("link", c.line)}${marker("cycle", c.cycle)}
    <pattern id="grid" patternUnits="userSpaceOnUse" width="20" height="20"><circle cx="10" cy="10" r="1" fill="${c.border}" opacity=".23"/></pattern>
    </defs>
    ${transparent ? "" : `<rect width="1280" height="${size.height}" fill="${c.card}"/>`}
    ${wordmark(c)}
    <path d="M40 82H1240" stroke="${c.border}" opacity=".65"/>
    <text x="40" y="132" font-weight="700" font-size="${titleWidth > 28 ? 25 : 34}" fill="${c.ink}" ${titleWidth > 19 ? 'textLength="670" lengthAdjust="spacingAndGlyphs"' : ""}>${xml(title)}</text>
    <g font-family="monospace">
    ${label(caption, 40, 159, 14, c.muted, 680)}
    ${notes ? label(notes, 40, 193, 14, c.ink, 1200) : ""}
    ${tech ? label("Technologies · " + tech, 40, top - 24, 14, c.ink, 1200) : ""}
    </g>
    ${stat(750, ratio(files.length, graph.nodes.length), "Files shown", c)}
    ${stat(918, ratio(edges.length, graph.edges.length), "Links shown", c)}
    ${stat(1086, String(graph.cycles.length), "Project cycle groups", c)}
    <rect x="40" y="${top}" width="1200" height="${panelHeight}" rx="14" fill="${transparent ? "none" : c.canvas}" stroke="${c.border}" stroke-opacity=".62"/>
    ${transparent ? "" : `<rect x="40" y="${top}" width="1200" height="${panelHeight}" rx="14" fill="url(#grid)"/>`}
    ${drawing}
    ${p.legend ? legend(top + panelHeight + 42, c, !!scene && layout === "directory") : ""}
    ${projectSummary(graph, summaryY, c)}`;
  return {
    size,
    labelHeight: scene ? scale * printSize : null,
    svg(created: string, pixels: Size = size) {
      return boundedText(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${pixels.width}" height="${pixels.height}" viewBox="0 0 1280 ${size.height}" preserveAspectRatio="none" font-family="Arial, sans-serif" xml:space="preserve">
        ${body}
        <text x="945" y="48" font-size="12" letter-spacing="1.5" font-weight="700" fill="${c.entry}">CREATED</text>
        <text x="1240" y="48" font-size="15" text-anchor="end" fill="${c.ink}">${stamp(created)}</text>
      </svg>`,
        svgLimits.bytes,
        "PNG artwork",
      );
    },
  };
}
