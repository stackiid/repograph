import type { FileNode, RelationshipEdge } from "../../contracts/types";
import type { ComputedLayout } from "../../graph/layoutEngine";
import type { Presentation, Palette } from "../presentation";
import { languageProfile } from "../../languages/catalog";
import { clip } from "../limits";
import { xml } from "./xml";
import { w, h } from "./geometry";
export function label(
  s: string,
  x: number,
  y: number,
  size: number,
  color: string,
  maxWidth: number,
  bold = false,
) {
  const len = Math.min(maxWidth, Math.ceil(Array.from(s).length * size * 0.61));
  return `<text x="${x}" y="${y}" font-weight="${bold ? 700 : 400}" font-size="${size}" fill="${color}"${len ? ' textLength="' + len + '" lengthAdjust="spacingAndGlyphs"' : ""}>${xml(s)}</text>`;
}
export function card(n: FileNode, layout: ComputedLayout, p: Presentation, c: Palette) {
  const { x, y } = layout.positions[n.id],
    m = n.metrics;
  const color = m.inCycle ? c.cycle : m.isEntryCandidate ? c.entry : c.border;
  const badge = languageProfile(n.language)?.badge;
  const title = p.labels === "paths" ? n.path : n.name;
  const tag = [m.isEntryCandidate ? "Entry" : "", m.inCycle ? "Cycle" : ""]
    .filter(Boolean)
    .join(" · ");
  const sub = p.labels === "details" ? clip(n.directory, 32) : tag;
  const baseline = sub ? 26 : 43;
  const description =
    p.labels === "details"
      ? [
          tag,
          m.isEntryCandidate && n.category === "entry" ? "" : n.category,
          "in " + m.fanIn + " / out " + m.fanOut,
        ]
          .filter(Boolean)
          .join(" · ")
      : "";
  return `<g transform="translate(${x} ${y})"><title>${xml(n.path)}</title>
 <rect width="${w}" height="${h}" rx="9" fill="${c.card}" stroke="${color}" stroke-width="2"/>
 ${badge ? `<rect x="12" y="${baseline - 14}" width="30" height="18" rx="4" fill="${c.ink}"/>${label(badge, 27 - badge.length * 3, baseline - 2, 10, c.card, 26, true)}` : ""}
 ${label(clip(title, p.labels === "paths" ? 50 : 27), badge ? 47 : 13, baseline, 13, c.ink, badge ? 175 : 208, true)}
 ${label(sub, 13, description ? 44 : 54, 11, c.muted, 208)}
 ${label(description, 13, 64, 11, m.inCycle ? c.cycle : c.entry, 208)}</g>`;
}
export function link(
  e: RelationshipEdge,
  layout: ComputedLayout,
  c: Palette,
  path: string,
  dense = false,
) {
  const a = layout.positions[e.source],
    b = layout.positions[e.target];
  if (!a || !b) throw new Error("An export link has no visible endpoint. Reset the graph filters.");
  const color = e.inCycle ? c.cycle : c.line;
  const dashed = e.primaryKind === "dynamic-import" || e.primaryKind === "re-export";
  const stroke = e.inCycle
    ? 'stroke-width="2.7"'
    : dense
      ? 'stroke-width="1.55" stroke-opacity=".65"'
      : 'stroke-width="2"';
  return `<path d="${path}" fill="none" stroke="${color}" ${stroke}${dashed ? ' stroke-dasharray="7 4"' : ""} marker-end="url(#${e.inCycle ? "cycle" : "link"})"><title>${xml(e.primaryKind)} · ${xml(e.confidence)}</title></path>`;
}
export function marker(id: string, color: string) {
  return `<marker id="${id}" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="${color}"/></marker>`;
}
