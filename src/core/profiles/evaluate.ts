import { readProfile, type Profile } from "./schema";
import type { ProjectGraph } from "../contracts/types";
export interface ReviewRow {
  id: string;
  line?: number;
  reason: string;
}
export function evaluateProfile(graph: ProjectGraph, profile: Profile) {
  const p = readProfile(profile),
    jsx = new Map<string, number>();
  const counted = graph.optionsUsed.includeSymbolEdges && !!graph.references;
  if (counted)
    for (const ref of graph.references ?? [])
      if (ref.kind === "jsx") jsx.set(ref.fileId, (jsx.get(ref.fileId) ?? 0) + 1);
  const rows: ReviewRow[] = [];
  let files = 0,
    branches = 0;
  for (const f of graph.nodes) {
    if (!f.path.startsWith(p.folder)) continue;
    files++;
    function excess(kind: string, value: number, max: number) {
      if (value > max) rows.push({ id: f.id, reason: kind + " " + value + " exceeds " + max });
    }
    if (counted) excess("Indexed JSX uses", jsx.get(f.id) ?? 0, p.maxJsx);
    excess("Outgoing file links", f.metrics.fanOut, p.maxFanOut);
    if (p.cycles && f.metrics.inCycle) rows.push({ id: f.id, reason: "Participates in a cycle" });
    excess("Lines", f.lineCount, p.maxLines);
    if (f.branches) {
      branches++;
      excess("Branch decisions", f.branches.decisions, p.maxBranches);
    }
  }
  if (graph.optionsUsed.scanSecretPatterns)
    for (const f of graph.secretFindings) {
      if (p.rules.includes(f.ruleName) && f.filePath.startsWith(p.folder))
        rows.push({ id: f.filePath, line: f.line, reason: "Pattern candidate · " + f.ruleName });
    }
  rows.sort((a, b) =>
    a.id !== b.id
      ? a.id < b.id
        ? -1
        : 1
      : (a.line ?? 0) - (b.line ?? 0) || (a.reason === b.reason ? 0 : a.reason < b.reason ? -1 : 1),
  );
  return { rows, files, branches, counted };
}
