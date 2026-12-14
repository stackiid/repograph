import type { ProjectGraph } from "../contracts/types";
import { definitionCatalog } from "../symbols/catalog";

export function intelligenceReport(graph: ProjectGraph, escape: (s: string) => string) {
  const { byId } = definitionCatalog(graph.nodes);
  const definitions = ["## 6. Symbol definitions", ""];
  for (const { file, symbol: s } of byId.values()) {
    const location = file.path + ":" + s.line + (s.column ? ":" + s.column : "");
    definitions.push(
      "- " +
        escape(location) +
        " " +
        s.kind +
        " " +
        escape([s.scope, s.name].filter(Boolean).join(".")) +
        (s.exported ? " (exported)" : ""),
    );
  }
  const lines = ["", "## 7. Static calls and data flow", ""];
  if (!graph.references)
    return [...definitions, ...lines, "Reimport this legacy project to calculate references."];
  if (!graph.optionsUsed.includeSymbolEdges)
    return [...definitions, ...lines, "Reference indexing was disabled."];
  const flows = new Map<string, string[]>();
  for (const f of graph.flows ?? []) {
    const list = flows.get(f.callId) ?? [];
    list.push(
      "  - " +
        f.kind +
        " (" +
        f.confidence +
        ") " +
        escape(f.from) +
        " to " +
        escape(f.to) +
        ". " +
        escape(f.explanation),
    );
    flows.set(f.callId, list);
  }
  const display = (id: string) => {
    const d = byId.get(id);
    return d
      ? escape(
          d.file.path +
            "#" +
            [d.symbol.scope, d.symbol.name].filter(Boolean).join(".") +
            " L" +
            d.symbol.line,
        )
      : "unavailable";
  };
  for (const r of graph.references)
    if (r.kind === "call") {
      lines.push(
        "- " +
          escape(r.fileId) +
          ":" +
          r.line +
          ":" +
          r.column +
          " " +
          (r.ownerId ? display(r.ownerId) : "module or anonymous scope") +
          " calls " +
          (r.targetId
            ? display(r.targetId)
            : escape([r.qualifier, r.name].filter(Boolean).join("."))) +
          " (" +
          r.confidence +
          ", " +
          escape(r.method) +
          "). " +
          escape(r.explanation),
      );
      for (const label of flows.get(r.id) ?? []) lines.push(label);
    }
  if (lines.length === 3) lines.push("No call expressions were indexed.");
  return [
    ...definitions,
    ...lines,
    "",
    "These links represent static syntax only. Control flow, runtime execution and taint propagation are outside this analysis.",
  ];
}
