import { inspectSyntax } from "../components/inspectSyntax";
import type { FileNode, ProjectGraph, SymbolReference } from "../contracts/types";
import { maskText } from "../security/secretScanner";
export function propReader(graph: ProjectGraph) {
  const files = new Map(graph.nodes.map((n) => [n.id, n]));
  const cache = new Map<string, Pick<ReturnType<typeof inspectSyntax>, "props" | "note">>();
  function inspect(file: FileNode) {
    const saved = cache.get(file.id);
    if (saved) return saved;
    const { props, note } = inspectSyntax(graph, file);
    const first = cache.keys().next();
    if (cache.size >= 8 && !first.done) cache.delete(first.value);
    cache.set(file.id, { props, note });
    return { props, note };
  }
  return (r: SymbolReference) => {
    const file = files.get(r.fileId);
    if (!file || r.kind !== "jsx") return "Prop evidence unavailable.";
    const { props, note } = inspect(file);
    if (note) return note;
    const text = props.get(r.line + ":" + r.column);
    return text === undefined
      ? "No matching JSX site in available source."
      : maskText(text.trim() || "No explicit named props at this site.");
  };
}
