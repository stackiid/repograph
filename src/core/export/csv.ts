import { type RelationshipEdge } from "../contracts/types";

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value);
  // Mitigate spreadsheet formula injection (`=`, `+`, `-`, `@`)
  const safeStr = /^(?:[\t\r\n]|\s*[=+\-@])/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safeStr)) {
    return `"${safeStr.replace(/"/g, '""')}"`;
  }
  return safeStr;
}

export function generateEdgesCsv(edges: RelationshipEdge[]): string {
  const header = [
    "edge_id",
    "source_file",
    "target_file",
    "primary_relationship",
    "all_kinds",
    "confidence",
    "in_cycle",
    "evidence_count",
    "first_line",
    "resolution_method",
  ].join(",");

  const rows = edges.map((e) => {
    const firstEv = e.evidence[0];
    return [
      escapeCsvCell(e.id),
      escapeCsvCell(e.source),
      escapeCsvCell(e.target),
      escapeCsvCell(e.primaryKind),
      escapeCsvCell(e.kinds.join("|")),
      escapeCsvCell(e.confidence),
      escapeCsvCell(e.inCycle),
      escapeCsvCell(e.evidence.length),
      escapeCsvCell(firstEv?.line ?? ""),
      escapeCsvCell(firstEv?.resolutionMethod ?? "unknown"),
    ].join(",");
  });

  return [header, ...rows].join("\n");
}
