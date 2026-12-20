import { brandMark } from "../../contracts/brand";
import type { ProjectGraph } from "../../contracts/types";
import type { Palette } from "../presentation";
import { xml } from "../vector/xml";
import { label } from "../vector/primitives";

export function stamp(value: string) {
  const d = new Date(value);
  if (!Number.isFinite(d.getTime())) return "Unavailable";
  const iso = d.toISOString();
  const month = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[d.getUTCMonth()];
  return (
    iso.slice(8, 10) + " " + month + " " + d.getUTCFullYear() + "   " + iso.slice(11, 19) + " UTC"
  );
}
export function wordmark(c: Palette) {
  const { points, ink, paper, stroke, links } = brandMark;
  return `<g transform="translate(40 23)">
  <g transform="scale(1.58333)" fill="${ink}">
  <rect width="24" height="24" rx="6" fill="${paper}"/>
  <path d="${links}" stroke="${ink}" stroke-width="${stroke}" stroke-linecap="round" fill="none"/>
  ${points.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>
  <text x="50" y="27" font-size="24" font-weight="700" letter-spacing="-0.8" fill="${c.ink}">RepoGraph</text>
  <path d="M204 7v24" stroke="${c.border}"/>
  <text x="225" y="24" font-size="13" font-weight="700" letter-spacing="2" fill="${c.entry}">DEPENDENCY MAP</text></g>`;
}
export function stat(x: number, value: string, caption: string, c: Palette) {
  return `<g transform="translate(${x} 106)">
    <path d="M0 0v55" stroke="${c.border}" opacity=".55"/>
    <text x="22" y="25" font-weight="700" font-size="${value.length > 8 ? 21 : 27}" fill="${c.ink}">${xml(value)}</text>
    <text x="22" y="49" font-size="13" fill="${c.muted}">${xml(caption)}</text>
  </g>`;
}
export function projectSummary(graph: ProjectGraph, y: number, c: Palette) {
  const langs = Object.entries(graph.summary.languageBreakdown)
    .filter(([, count]) => count > 0)
    .sort(([a, x], [b, z]) => z - x || (a < b ? -1 : a > b ? 1 : 0));
  const names = langs
    .slice(0, 4)
    .map(([language, n]) => language.toUpperCase().slice(0, 20) + " " + n);
  if (langs.length > 4) names.push("+" + (langs.length - 4) + " more");
  const { analyzedFiles, metadataOnlyFiles, totalEvidenceCount, unresolvedLocalCount } =
    graph.summary;
  const metrics = [
    analyzedFiles + " analyzed",
    metadataOnlyFiles + " metadata only",
    totalEvidenceCount + " evidence sites",
    unresolvedLocalCount + " unresolved local",
  ].join("   /   ");
  return `<g transform="translate(40 ${y})">
    <path d="M0 0H1200" stroke="${c.border}" opacity=".65"/>
    <text y="33" font-size="12" letter-spacing="1.5" font-weight="700" fill="${c.entry}">PROJECT</text>
    <text x="100" y="33" font-size="15" fill="${c.ink}">${xml(metrics)}</text>
    <g font-family="monospace">${label(names.join("   ·   ") || "No file types", 100, 60, 13, c.muted, 760)}</g>
    <g text-anchor="end"><text x="1200" y="33" font-size="12" font-weight="700" letter-spacing="1.5" fill="${c.entry}">ANALYZED</text>
    <text x="1200" y="60" font-size="14" fill="${c.muted}">${stamp(graph.analyzedAt)}</text></g></g>`;
}
export function legend(y: number, c: Palette, clusters: boolean) {
  const box = (x: number, color: string, caption: string, folder = false) =>
    `<rect x="${x}" y="-13" width="20" height="16" rx="4" fill="${folder ? c.group : c.card}" stroke="${color}" stroke-width="2" ${folder ? 'stroke-dasharray="4 3"' : ""}/>
    <text x="${x + 31}">${caption}</text>`;
  const arrow = (x: number, dashed: boolean, caption: string) =>
    `<path d="M${x} -5h38" stroke="${c.line}" stroke-width="2" ${dashed ? 'stroke-dasharray="6 4"' : ""} marker-end="url(#link)"/><text x="${x + 49}">${caption}</text>`;
  return `<g transform="translate(40 ${y})" font-size="15" fill="${c.ink}">
   <text font-size="12" letter-spacing="1.5" font-weight="700" fill="${c.entry}">LEGEND</text>
   ${box(100, c.border, "File")}
   ${box(209, c.entry, "Entry candidate")}
   ${box(395, c.cycle, "Cycle member")}
   ${arrow(575, false, "Uses dependency")}
   ${arrow(793, true, "Dynamic / re-export")}
   ${clusters ? box(1049, c.border, "Folder", true) : '<text x="1200" text-anchor="end" fill="' + c.muted + '">Static analysis</text>'}
  </g>`;
}
