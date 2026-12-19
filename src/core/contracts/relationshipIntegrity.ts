import { relationshipKinds, type RelationshipEdge } from "./relationships";

// One edge per ordered endpoint pair. Evidence, rather than imported labels,
// determines the aggregate kind and confidence shown in the inspector.
export function consistentRelationships(edges: RelationshipEdge[]): boolean {
  const pairs = new Set<string>();
  const statements = new Set<string>();
  for (const edge of edges) {
    // Canonical file paths cannot contain a null byte.
    const pair = edge.source + "\0" + edge.target;
    if (pairs.has(pair)) return false;
    pairs.add(pair);
    const kinds = new Set<RelationshipEdge["primaryKind"]>();
    let confirmed = false;
    for (const item of edge.evidence) {
      if (statements.has(item.statementId)) return false;
      statements.add(item.statementId);
      if (item.confidence === "confirmed") confirmed = true;
      else if (item.confidence !== "inferred") return false;
      kinds.add(item.kind);
    }
    if (
      edge.confidence !== (confirmed ? "confirmed" : "inferred") ||
      edge.primaryKind !== relationshipKinds.find((kind) => kinds.has(kind)) ||
      edge.kinds.length !== kinds.size ||
      new Set(edge.kinds).size !== kinds.size ||
      edge.kinds.some((kind) => !kinds.has(kind))
    )
      return false;
  }
  return true;
}
