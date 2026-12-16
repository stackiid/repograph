import type { ProjectGraph, FileNode } from "../contracts/types";
import { definitionCatalog } from "../symbols/catalog";
import { inspectSyntax, type Finding } from "./inspectSyntax";
import { routeIndex } from "../frameworks/routeIndex";
export function componentMap(graph: ProjectGraph, file: FileNode) {
  const { rows, props, note } = inspectSyntax(graph, file);
  const defs = definitionCatalog(graph.nodes).byId;
  const incoming: Finding[] = [],
    outgoing: Finding[] = [];
  for (const r of graph.references ?? []) {
    const target = r.targetId ? defs.get(r.targetId) : undefined;
    if (r.fileId !== file.id && target?.file.id !== file.id) continue;
    const hook =
      r.kind === "call" &&
      (target?.symbol.kind === "hook" || /^use[A-Z]/.test(target?.symbol.name ?? r.name));
    const store =
      target &&
      target.file.frameworks?.some((x) => x.role === "store" && x.label === target.symbol.name);
    if (!hook && !store && r.kind !== "jsx") continue;
    const owner = r.ownerId ? defs.get(r.ownerId)?.symbol.name : undefined;
    const relation = store ? "Store use" : hook ? "Hook call" : "Composition";
    const tag = (r.qualifier ? r.qualifier + "." : "") + r.name;
    const syntax =
      r.fileId === file.id && r.kind === "jsx" ? props.get(r.line + ":" + r.column) : "";
    const finding: Finding = {
      kind: relation,
      file: r.fileId,
      line: r.line,
      column: r.column,
      label: (owner ?? "Module") + " uses " + tag,
      confidence: hook && target && target.symbol.kind !== "hook" ? "inferred" : r.confidence,
      reason: r.explanation + (syntax ?? "") + (hook ? " Hook names are a convention." : ""),
      target: target
        ? { id: target.file.id, line: target.symbol.line, column: target.symbol.column }
        : undefined,
    };
    if (r.fileId === file.id) outgoing.push(finding);
    else incoming.push(finding);
  }
  for (const x of file.frameworks ?? [])
    rows.push({
      kind: x.role,
      label: x.framework + " · " + x.label,
      file: file.id,
      line: x.line,
      column: x.column,
      reason: x.explanation,
      confidence: x.confidence,
    });
  const routes = routeIndex(graph).routes.filter((r) => r.id === file.id && !r.line);
  return { outgoing, incoming, rows, note, routes };
}
