import type { FileNode } from "../../contracts/types";
import type { ComputedLayout } from "../../graph/layoutEngine";
import { languageProfile } from "../../languages/catalog";
import type { Presentation, Palette } from "../presentation";
import { w, h } from "./geometry";
import { label } from "./primitives";
import { xml } from "./xml";

export const printSize = 19;
function middle(value: string, limit: number) {
  const chars = Array.from(value);
  if (chars.length <= limit) return value;
  const start = Math.floor(limit * 0.48);
  return chars.slice(0, start).join("") + "…" + chars.slice(start + 1 - limit).join("");
}

// Use the full card width for the filename. The upper row contains context
// instead of forcing a language badge into the filename's line.
export function printCard(n: FileNode, layout: ComputedLayout, p: Presentation, c: Palette) {
  const { x, y } = layout.positions[n.id],
    m = n.metrics;
  const color = m.inCycle ? c.cycle : m.isEntryCandidate ? c.entry : c.border;
  const kind = [m.isEntryCandidate ? "Entry" : "", m.inCycle ? "Cycle" : ""]
    .filter(Boolean)
    .join(" · ");
  const badge = languageProfile(n.language)?.badge || n.category;
  const details = p.labels === "details";
  const context = p.labels === "names" ? kind : middle(n.directory, 26);
  const chars = Array.from(middle(n.name, 40));
  const second = chars.length > 20;
  const cut = second ? Math.min(20, chars.length - 6) : chars.length;
  const title =
    label(
      chars.slice(0, cut).join(""),
      11,
      second ? 33 : details ? 46 : 50,
      printSize,
      c.ink,
      w - 22,
      true,
    ) + (second ? label(chars.slice(cut).join(""), 11, 52, printSize, c.ink, w - 22, true) : "");
  const metadata = [kind, "In " + m.fanIn, "Out " + m.fanOut].filter(Boolean).join("  ·  ");
  return `<g transform="translate(${x} ${y})"><title>${xml(n.path)}</title>
 <rect width="${w}" height="${h}" rx="9" fill="${c.card}" stroke="${color}" stroke-width="${kind ? 3 : 2}"/>
 ${label(badge, 11, 15, 13, m.inCycle ? c.cycle : c.entry, 32, true)}
 ${label(context, 49, 15, 13, c.muted, w - 59)}
 ${title}
 ${details ? label(metadata, 11, 69, 13, c.muted, w - 22) : ""}</g>`;
}
