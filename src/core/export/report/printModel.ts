import { inventory } from "../../technologies/inventory";
import type { ProjectGraph } from "../../contracts/types";
import { dashboard } from "../../architecture/dashboard";
import { riskMap } from "../../architecture/risk";
import { clip } from "../limits";
export interface Row {
  heading: string;
  detail: string;
}
export interface Page {
  heading: string;
  description: string;
  rows: Row[];
}
export const pageSize = 6,
  sectionLimit = 24;
export function printModel(graph: ProjectGraph) {
  const d = dashboard(graph),
    risk = riskMap(d);
  const pages: Page[] = [];
  function add<T>(
    heading: string,
    description: string,
    items: readonly T[],
    render: (v: T) => Row,
  ) {
    const rows = items.slice(0, sectionLimit).map(render);
    const omitted = items.length - rows.length;
    for (let i = 0; i < Math.max(1, rows.length); i += pageSize) {
      pages.push({
        heading,
        description:
          description +
          " " +
          items.length +
          " total." +
          (omitted ? " " + omitted + " omitted from print. See the architecture document." : ""),
        rows: rows
          .slice(i, i + pageSize)
          .map((r) => ({ heading: clip(r.heading, 88), detail: clip(r.detail, 136) })),
      });
    }
  }
  add(
    "Dependency metrics",
    "Ranked by directed degree centrality. Depth starts at the nearest entry.",
    d.ranked,
    (n) => ({
      heading: n.path,
      detail: `${n.language} · ${n.metrics.fanIn} in / ${n.metrics.fanOut} out · Depth ${n.metrics.depthFromEntry ?? "unreachable"} · Centrality ${n.metrics.centralityScore} · Instability ${n.metrics.instability}`,
    }),
  );
  const signals = risk.rows.filter((r) => r.reasons.size);
  add(
    "Review findings",
    "Static review signals. A flagged file may be intentional.",
    signals,
    (r) => ({
      heading: r.node.id,
      detail: [...r.reasons.keys()].join(" / ") + " · " + [...r.reasons.values()][0],
    }),
  );
  if (graph.cycles.length)
    add(
      "Dependency cycles",
      "One closed path per strongly connected group.",
      graph.cycles,
      (c) => ({
        heading: c.id + " · " + c.nodeIds.length + " files",
        detail: c.cyclePath.slice(0, 10).join(" → ") + (c.cyclePath.length > 10 ? " …" : ""),
      }),
    );
  if (d.policy.violations.length)
    add(
      "Rule findings",
      "Review each link against the configured policy.",
      d.policy.violations,
      (v) => ({
        heading: v.kind + " · " + v.edge.source + " L" + v.edge.evidence[0].line,
        detail: v.edge.target + " · " + v.reason,
      }),
    );
  if (d.local.length)
    add(
      "Unresolved imports",
      "Local and dynamic targets that could not be linked.",
      d.local,
      (u) => ({
        heading: u.sourceFileId + " L" + u.line + ":" + u.column,
        detail: u.kind + " · " + u.reason + " · " + u.confidence,
      }),
    );
  add(
    "Relationship evidence",
    "First recorded site per resolved file pair. Files may have more than one use.",
    graph.edges,
    (e) => {
      const v = e.evidence[0];
      return {
        heading: "L" + v.line + ":" + v.column + " · " + e.source,
        detail: v.kind + " · " + v.confidence + " · " + v.resolutionMethod + " → " + e.target,
      };
    },
  );
  const groups = inventory(graph.nodes);
  if (groups.length)
    add("Python technologies", "Evidence grouped by package and project.", groups, (g) => ({
      heading: g.profile.name + " · " + (g.scope || "Repository root"),
      detail:
        [...g.levels].join(", ") + " · " + g.files.size + " files · " + [...g.versions].join(", "),
    }));
  return {
    pages,
    languages: d.languages.map(([lang, n]) => lang + " " + n).join(" · ") || "No files",
    entries: d.policy.entries.size,
    overview: graph.summary,
  };
}
