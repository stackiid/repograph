import type { ProjectGraph } from "../contracts/types";
import { fields, record, text, count, list } from "../contracts/guards";
import type { Extension, Facts, Badge } from "./contracts";
export function facts(graph: ProjectGraph): Facts {
  return Object.freeze(
    graph.nodes.map(({ id, metrics, lineCount }) =>
      Object.freeze({
        id,
        fanIn: metrics.fanIn,
        fanOut: metrics.fanOut,
        cycle: metrics.inCycle,
        lines: lineCount,
      }),
    ),
  );
}
export type Result =
  | { kind: "text"; message: string }
  | { kind: "marks"; badges: Badge[] }
  | { kind: "json"; content: string }
  | { kind: "error"; message: string };
export function execute(ext: Extension, input: Facts): Result {
  try {
    if (ext.kind === "parser")
      return { kind: "text", message: ext.adapter.supportedLanguages.join(", ") };
    const value: unknown = ext.run(input);
    if (ext.kind === "analyzer" && text(value) && value.trim() && value.length <= 1024)
      return { kind: "text", message: value };
    if (ext.kind === "overlay") {
      const ids = new Set(input.map((f) => f.id));
      if (
        list(fields<Badge>({ id: text, label: text }), input.length)(value) &&
        value.every((b) => b.label.trim() && b.label.length <= 80 && ids.delete(b.id))
      )
        return { kind: "marks", badges: value };
    }
    if (ext.kind === "exporter" && record(value)) {
      const pairs = Object.entries(value);
      if (
        pairs.length &&
        pairs.length <= 64 &&
        pairs.every(([k, v]) => /^[a-zA-Z][a-zA-Z0-9_]{0,47}$/.test(k) && count(v))
      )
        return { kind: "json", content: JSON.stringify(Object.fromEntries(pairs), null, 2) };
    }
  } catch {
    return { kind: "error", message: "Extension failed. Other tools are available." };
  }
  return { kind: "error", message: "Extension returned unsupported output." };
}
