import type { FileNode, RelationshipEdge } from "../../contracts/types";

export const sheetSize = 64;

// Require both endpoints in the chosen scope. Only file paths and structural
// link identifiers enter the index, never source text or evidence snippets.
export function detailPlan(files: FileNode[], edges: RelationshipEdge[]) {
  const sorted = [...files].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  const pageOf = new Map(sorted.map((f, i) => [f.id, 1 + Math.floor(i / sheetSize)]));
  const pages = Array.from({ length: Math.ceil(sorted.length / sheetSize) }, (_, i) => ({
    number: i + 1,
    files: sorted.slice(i * sheetSize, (i + 1) * sheetSize),
    edges: [] as RelationshipEdge[],
  }));
  const paths = new Map(sorted.map((f) => [f.id, f.path]));
  const links = edges.map((e) => {
    const fromPage = pageOf.get(e.source),
      toPage = pageOf.get(e.target);
    if (!fromPage || !toPage) throw new Error("Select both endpoints of every link.");
    if (fromPage === toPage) pages[fromPage - 1].edges.push(e);
    return {
      fromPage,
      from: paths.get(e.source),
      toPage,
      to: paths.get(e.target),
      kind: e.primaryKind,
    };
  });
  const index = { files: sorted.map((f) => ({ page: pageOf.get(f.id), path: f.path })), links };
  return { pages, index };
}
