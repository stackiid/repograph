import type { RelationshipEdge } from "../contracts/types";
import { boundedText, MiB } from "./limits";
export const csvColumns = [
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
] as const;
export function escapeCsvCell(value: string | number | boolean) {
  const text = String(value);
  // Some spreadsheets ignore leading whitespace, invisible formatting and control characters.
  const unsafe = /^[\s\p{Cc}\p{Cf}]*[=+\-@＝＋－＠]|^[\s\p{Cc}\p{Cf}]*[\t\r\n]/u.test(text);
  const safe = unsafe ? "'" + text : text;
  return /[",\n\r]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
}
export function generateEdgesCsv(edges: RelationshipEdge[]): string {
  const lines = [csvColumns.join(",")];
  let length = lines[0].length;
  for (const e of edges) {
    const first = e.evidence[0];
    const row = [
      e.id,
      e.source,
      e.target,
      e.primaryKind,
      e.kinds.join("|"),
      e.confidence,
      e.inCycle,
      e.evidence.length,
      first?.line ?? "",
      first?.resolutionMethod ?? "unknown",
    ]
      .map(escapeCsvCell)
      .join(",");
    length += row.length + 2;
    if (length > 32 * MiB) throw new Error("CSV exceeds 32 MiB. Filter to a smaller selection.");
    lines.push(row);
  }
  return boundedText(lines.join("\r\n"), 32 * MiB, "CSV");
}
