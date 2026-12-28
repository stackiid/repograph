import { inventory } from "../../technologies/inventory";
import type { ProjectGraph } from "../../contracts/types";
import { ordered } from "../../graph/cycleDetector";
import { routeIndex } from "../../frameworks/routeIndex";
export function overview(graph: ProjectGraph, plain: (s: string) => string) {
  const { entries, routes } = routeIndex(graph);
  const kinds = new Map<string, number>();
  for (const e of graph.edges)
    for (const v of e.evidence) kinds.set(v.kind, (kinds.get(v.kind) ?? 0) + 1);
  const lines = ["### Languages and retained files", "", "| Language | Files |", "|---|---:|"];
  for (const [lang, count] of Object.entries(graph.summary.languageBreakdown).sort(([a], [b]) =>
    ordered(a, b),
  ))
    lines.push("| " + plain(lang) + " | " + count + " |");
  const groups = inventory(graph.nodes);
  if (groups.length) {
    lines.push(
      "",
      "### Python technologies",
      "",
      "Direct declarations, static references and lock-only records are listed separately by scope.",
      "",
    );
    for (const g of groups)
      lines.push(
        "- " +
          g.profile.name +
          " · " +
          plain(g.scope || "Repository root") +
          " · " +
          [...g.levels].join(", ") +
          " · " +
          g.files.size +
          " files " +
          plain([...g.versions].join(", ")),
      );
  }
  if (!graph.nodes.length) lines.push("| No files | 0 |");
  lines.push(
    "",
    "### Entry points and routes",
    "",
    "Entry roots reflect the active rules. Paths match declarations and can be relative. Custom routes may be missing.",
    "",
  );
  for (const entry of entries)
    lines.push(
      "- Entry · " + plain(entry.id) + " · " + entry.confidence + " · " + plain(entry.method),
    );
  if (!entries.length) lines.push("- No recognized entry points.");
  for (const r of routes)
    lines.push(
      "- Route · " +
        plain(r.label) +
        " · " +
        plain(r.id) +
        (r.line ? ":" + r.line + ":" + r.column : "") +
        " · " +
        r.confidence +
        " · " +
        plain(r.method),
    );
  lines.push(
    "",
    "### Dependency overview",
    "",
    "Directed links run from a consumer to its dependency. The following counts include each recorded evidence site.",
    "",
  );
  for (const [kind, count] of [...kinds].sort(([a], [b]) => ordered(a, b)))
    lines.push("- " + plain(kind) + " · " + count);
  if (!kinds.size) lines.push("- No resolved dependency evidence.");
  lines.push(
    "",
    "### Analysis findings",
    "",
    graph.summary.secretCandidateCount +
      " secret pattern matches. Values, previews, raw diagnostics and source bodies are excluded. Names and paths may still be sensitive.",
    "",
  );
  for (const f of graph.secretFindings)
    lines.push("- Pattern candidate · " + plain(f.filePath) + ":" + f.line);
  for (const n of graph.nodes)
    if (n.analysisStatus === "parse-error" || n.analysisStatus === "skipped-limit")
      lines.push("- " + plain(n.id) + " · " + n.analysisStatus);
  return lines;
}
