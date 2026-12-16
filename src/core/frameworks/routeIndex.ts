import type { ProjectGraph } from "../contracts/types";
export interface RouteRecord {
  id: string;
  label: string;
  confidence: string;
  method: string;
  reason: string;
  line?: number;
  column?: number;
}
function nextPath(path: string) {
  const app = /^(?:src\/)?app\/(.*\/)?page\.[jt]sx?$/.exec(path);
  if (app) {
    const parts = (app[1] ?? "").split("/").filter(Boolean);
    if (parts.some((p) => /^[@_]|\(\./.test(p))) return;
    return "/" + parts.filter((p) => !/^\([^)]+\)$/.test(p)).join("/");
  }
  const page = /^(?:src\/)?pages\/(.+)\.[jt]sx?$/.exec(path);
  if (!page || /^(?:_|api\/)/.test(page[1])) return;
  return "/" + page[1].replace(/(^|\/)index$/, "");
}
export function routeIndex(graph: ProjectGraph) {
  const routes: RouteRecord[] = [],
    entries: RouteRecord[] = [],
    unknown: RouteRecord[] = [];
  const hasNext =
    graph.nodes.some(
      (n) =>
        /^next\.config\.[cm]?[jt]s$/.test(n.path) ||
        n.frameworks?.some((f) => f.framework === "Next.js"),
    ) ||
    graph.unresolvedImports.some((r) => r.specifier === "next" || r.specifier.startsWith("next/"));
  for (const f of graph.nodes) {
    const explicit = graph.rules.entries !== null;
    if (f.metrics.isEntryCandidate)
      entries.push({
        id: f.id,
        label: f.path,
        method: explicit
          ? "Entry override"
          : f.category === "entry"
            ? "Entry filename"
            : f.routesDetected.length
              ? "Route declaration"
              : "Language entry filename",
        confidence: explicit ? "configured" : "inferred",
        reason: explicit
          ? "Selected in this project's architecture rules."
          : "Automatic static root used for depth calculations. A name or route alone cannot prove execution.",
      });
    for (const x of f.frameworks ?? []) {
      if (x.role !== "route") continue;
      routes.push({
        id: f.id,
        label: x.label,
        method: x.framework + " · " + x.method,
        confidence: x.confidence,
        reason: x.explanation,
        line: x.line,
        column: x.column,
      });
    }
    const inferred =
      hasNext && f.analysisStatus === "analyzed" && f.symbols.some((s) => s.isDefaultExport)
        ? nextPath(f.path)
        : undefined;
    if (inferred)
      routes.push({
        id: f.id,
        label: inferred,
        method: "Next.js · filesystem",
        confidence: "inferred",
        reason:
          "A Next.js project signal, a default export and the path convention suggest a page. No literal route location is assumed.",
      });
  }
  const files = new Map(graph.nodes.map((n) => [n.id, n]));
  for (const d of graph.diagnostics)
    if (
      d.stage === "parser" &&
      d.id.startsWith("dynamic-route:") &&
      d.filePath &&
      d.line &&
      d.line <= (files.get(d.filePath)?.lineCount ?? 0)
    )
      unknown.push({
        id: d.filePath,
        label: "Route configuration",
        confidence: "unresolved",
        method: "router syntax",
        reason: d.message,
        line: d.line,
      });
  return { routes, entries, unknown };
}
