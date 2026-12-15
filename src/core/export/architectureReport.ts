import type { ProjectGraph } from "../contracts/types";
import { dashboard } from "../architecture/dashboard";
import { riskMap } from "../architecture/risk";
import { cohesion } from "../architecture/coupling";
import { functionSizes } from "../architecture/complexity";
export function architectureReport(graph: ProjectGraph, plain: (s: string) => string) {
  const d = dashboard(graph),
    r = riskMap(d),
    p = d.policy;
  const lines = [
    "## 8. Architecture metrics and review signals",
    "",
    "All retained files before filtering. Depth counts shortest resolved hops from any entry to a dependency. Unreachable files have no depth.",
    "Degree centrality = (in + out) / (2 × (files - 1)). Instability = out / (in + out). Distinct neighbors per direction, excluding self. Both use zero for an empty denominator.",
    "Entries (" +
      (graph.rules.entries ? "explicit" : "automatic") +
      ") · " +
      ([...p.entries].map(plain).join(", ") || "none"),
    "Hub threshold " +
      r.threshold +
      " directed neighbors. Complexity threshold 10 decisions or 4 nesting levels. These signals are prompts for review.",
    "",
    "| File | In | Out | Depth | Instability | Centrality | Bytes | Longest indexed function (lines) | Decisions | Nesting |",
    "|---|---|---|---|---|---|---|---|---|---|",
  ];
  for (const { node: n } of r.rows) {
    const m = n.metrics,
      b = n.branches,
      s = functionSizes(n)[0];
    lines.push(
      "| " +
        [
          plain(n.id),
          m.fanIn,
          m.fanOut,
          m.depthFromEntry ?? "unreachable",
          m.instability,
          m.centralityScore,
          n.sizeBytes,
          s?.length ?? "N/A",
          b?.decisions ?? "N/A",
          b?.nesting ?? "N/A",
        ].join(" | ") +
        " |",
    );
  }
  lines.push(
    "",
    "### Folder cohesion",
    "",
    "Internal directed edges divided by internal plus crossing edges in the exact directory. N/A indicates no non-self edge.",
  );
  for (const [path, f] of d.links.folders)
    lines.push(
      "- " +
        plain(path) +
        " · " +
        f.internal.length +
        " internal, " +
        f.crossing.length +
        " crossing · " +
        (cohesion(f)?.toFixed(3) ?? "N/A"),
    );
  lines.push("", "### Review signals", "");
  for (const { node, reasons } of r.rows)
    for (const [key, why] of reasons) lines.push("- " + plain(node.id) + " · " + key + " · " + why);
  if (!r.rows.some((row) => row.reasons.size)) lines.push("No measured signals.");
  lines.push(
    "",
    "### Unused candidates",
    "",
    "Dynamic use and external consumers may be invisible.",
  );
  if (!graph.references || !graph.optionsUsed.includeSymbolEdges)
    lines.push("Export checks unavailable without reference indexing.");
  for (const c of d.candidates)
    lines.push("- " + plain(c.file) + ":" + c.line + " · " + plain(c.name) + " · " + c.reason);
  if (!d.candidates.length) lines.push("No candidates from available evidence.");
  lines.push(
    "",
    "### Dependency policy",
    "",
    p.layerChecks +
      " layer checks, " +
      p.boundaryChecks +
      " boundary checks, " +
      p.excludedEdges +
      " excluded edges, " +
      p.exceptedEdges +
      " exceptions applied. " +
      p.violations.length +
      " findings.",
  );
  if (!p.layerChecks && !p.boundaryChecks) lines.push("No rules evaluated.");
  for (const w of p.warnings) lines.push("- " + plain(w));
  for (const v of p.violations) {
    const e = v.edge;
    lines.push(
      "- " +
        v.kind +
        " · " +
        plain(v.reason) +
        " " +
        plain(e.source) +
        ":" +
        e.evidence[0].line +
        " to " +
        plain(e.target) +
        " (" +
        e.confidence +
        ").",
    );
  }
  return lines;
}
