import type { ProjectGraph } from "../contracts/types";

// Every key is constant. Never group by an imported string or spread a project object.
export function coverageTotals(graph: ProjectGraph) {
  const totals = {
    files: graph.nodes.length,
    links: graph.edges.length,
    analyzed: 0,
    metadata: 0,
    partial: 0,
    confirmed: 0,
    inferred: 0,
    unknown: 0,
    type: 0,
    value: 0,
    lazy: 0,
    mixed: 0,
    external: 0,
    missing: 0,
    unsupported: 0,
    ambiguous: 0,
    computed: 0,
  };
  for (const node of graph.nodes) {
    if (node.analysisStatus === "analyzed") totals.analyzed++;
    else if (node.analysisStatus === "parse-error") totals.partial++;
    else totals.metadata++;
  }
  for (const edge of graph.edges) {
    for (const item of edge.evidence) {
      if (item.confidence === "confirmed") totals.confirmed++;
      else totals.inferred++;
      switch (item.role) {
        case "type":
        case "value":
        case "lazy":
        case "mixed":
          totals[item.role]++;
          break;
        default:
          totals.unknown++;
      }
    }
  }
  for (const item of graph.unresolvedImports) {
    switch (item.reason) {
      case "external-package":
        totals.external++;
        break;
      case "dynamic-expression":
        totals.computed++;
        break;
      case "missing-local-target":
        totals.missing++;
        break;
      case "ambiguous-target":
        totals.ambiguous++;
        break;
      default:
        totals.unsupported++;
    }
  }
  return totals;
}
export function redactedReport(graph: ProjectGraph, aliases = false) {
  const totals = coverageTotals(graph);
  if (!aliases) return JSON.stringify({ version: 1, totals }, null, 2);
  const ids = graph.nodes.map((n) => n.id);
  const order = crypto.getRandomValues(new Uint16Array(ids.length));
  for (let i = ids.length - 1; i > 0; i--) {
    const j = order[i] % (i + 1);
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  const labels = new Map(ids.map((id, i) => [id, "F" + (i + 1)]));
  const routes = graph.edges
    .map((e) => [labels.get(e.source)!, labels.get(e.target)!])
    .sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
  return JSON.stringify({ version: 1, totals, routes }, null, 2);
}
