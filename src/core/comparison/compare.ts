import type { ProjectGraph, FileNode, RelationshipEdge } from "../contracts/types";
import { readSource } from "../source/document";
import { spanChanges } from "./spanChanges";
import { findMoves } from "./renames";
export interface Changes {
  added: string[];
  removed: string[];
  changed: string[];
}
function empty(): Changes {
  return { added: [], removed: [], changed: [] };
}
function compareMaps<T>(
  a: Map<string, T>,
  b: Map<string, T>,
  label: (v: T) => string,
  difference: (v: T, w: T) => string,
) {
  const changes = empty();
  for (const [k, v] of a) {
    const w = b.get(k);
    if (!w) changes.removed.push(label(v));
    else {
      const reason = difference(v, w);
      if (reason) changes.changed.push(label(v) + " · " + reason);
    }
  }
  for (const [k, v] of b) if (!a.has(k)) changes.added.push(label(v));
  for (const list of Object.values(changes)) list.sort();
  return changes;
}
function symbols(n: FileNode, edits?: ReturnType<typeof spanChanges>) {
  const groups = new Map<string, { label: string; signatures: string[]; edited: boolean }>();
  for (const s of n.symbols) {
    const key = JSON.stringify([s.scope ?? "", s.name]),
      item = groups.get(key) ?? {
        label: n.path + " · " + [s.scope, s.name].filter(Boolean).join("."),
        signatures: [] as string[],
        edited: false,
      };
    if (edits?.has(s)) item.edited = true;
    item.signatures.push(
      JSON.stringify([
        s.kind,
        s.exported,
        !!s.isDefaultExport,
        s.parameters,
        s.aliases,
        !!s.async,
        !!s.decorated,
        s.line,
        s.column,
        s.endLine,
        s.endColumn,
      ]),
    );
    groups.set(key, item);
  }
  return groups;
}
function shape(e: RelationshipEdge) {
  return JSON.stringify([
    e.confidence,
    e.primaryKind,
    [...e.kinds].sort(),
    e.evidence
      .map((r) =>
        JSON.stringify([
          r.kind,
          r.symbolName,
          r.specifier,
          r.line,
          r.column,
          r.confidence,
          r.resolutionMethod,
        ]),
      )
      .sort(),
  ]);
}
function edges(g: ProjectGraph) {
  return new Map(g.edges.map((e) => [JSON.stringify([e.source, e.target]), e]));
}
export function compareGraphs(a: ProjectGraph, b: ProjectGraph) {
  if (a.schemaVersion !== b.schemaVersion)
    throw new Error("Incompatible graph schemas. Import a validated snapshot.");
  const left = new Map(a.nodes.map((n) => [n.id, n])),
    right = new Map(b.nodes.map((n) => [n.id, n]));
  const declarations = empty(),
    affected = new Set<string>();
  for (const id of new Set([...left.keys(), ...right.keys()])) {
    const before = left.get(id),
      after = right.get(id);
    const change = compareMaps(
      before
        ? symbols(
            before,
            after ? spanChanges(before, readSource(a, id), readSource(b, id)) : undefined,
          )
        : new Map<never, never>(),
      after ? symbols(after) : new Map<never, never>(),
      (s) => s.label,
      (x, y) =>
        JSON.stringify(x.signatures.sort()) === JSON.stringify(y.signatures.sort())
          ? x.edited
            ? "declaration text changed"
            : ""
          : "signature, span or overloads changed",
    );
    for (const key of ["added", "removed", "changed"] as const)
      for (const row of change[key]) {
        affected.add(id);
        declarations[key].push(row);
      }
  }
  const unknown: string[] = [];
  const files = compareMaps(
    left,
    right,
    (n) => n.path,
    (x, y) => {
      const src = readSource(a, x.id),
        dst = readSource(b, y.id),
        reasons: string[] = [];
      if (src === undefined || dst === undefined) unknown.push(x.path);
      else if (src !== dst) reasons.push("source");
      if (x.sizeBytes !== y.sizeBytes || x.lineCount !== y.lineCount) reasons.push("size or lines");
      if (
        x.language !== y.language ||
        x.category !== y.category ||
        x.analysisStatus !== y.analysisStatus ||
        JSON.stringify(x.routesDetected) !== JSON.stringify(y.routesDetected)
      )
        reasons.push("classification or routes");
      if (affected.has(x.id)) reasons.push("symbols");
      return reasons.join(", ");
    },
  );
  const relationships = compareMaps(
    edges(a),
    edges(b),
    (e) => e.source + " to " + e.target,
    (x, y) =>
      shape(x) === shape(y)
        ? ""
        : x.kinds.join(", ") + " to " + y.kinds.join(", ") + " · evidence or kind changed",
  );
  const moves = findMoves(a, b, new Set(files.removed), new Set(files.added));
  return { files, symbols: declarations, relationships, unknown: unknown.sort(), ...moves };
}
