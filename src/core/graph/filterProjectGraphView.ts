import { compileSearch } from "./search";
import {
  type GraphFilterState,
  type ProjectGraph,
  type RelationshipEdge,
} from "../contracts/types";
import { foldView } from "./grouping";
import { computeNeighborhood } from "../graph/pathFinder";

/**
 * Pure non-mutating view filter for canonical ProjectGraph data.
 */
export type LinkScope = {
  confidence: "confirmed" | "inferred" | "all";
  role: "value" | "type" | "all";
};
export const allLinks: LinkScope = { confidence: "all", role: "all" };
export function filterProjectGraphView(
  graph: ProjectGraph,
  filter: GraphFilterState,
  valuesOnly = false,
  scope = allLinks,
) {
  const enabledKinds = new Set(filter.enabledRelationshipKinds);
  const activeEdgesByKind = graph.edges
    .map((edge): RelationshipEdge | null => {
      const matchingEvidence = edge.evidence.filter(
        (ev) =>
          enabledKinds.has(ev.kind) &&
          (scope.confidence === "all" || ev.confidence === scope.confidence) &&
          (scope.role === "all" ||
            ev.role === scope.role ||
            ev.role === "mixed" ||
            (scope.role === "value" && ev.role === "lazy")) &&
          (!valuesOnly || ev.role === "value" || ev.role === "mixed" || ev.role === "lazy"),
      );
      if (matchingEvidence.length === 0) return null;
      const matchingKinds = edge.kinds.filter((k) => matchingEvidence.some((v) => v.kind === k));
      return {
        ...edge,
        confidence: matchingEvidence.some((item) => item.confidence === "confirmed")
          ? "confirmed"
          : "inferred",
        primaryKind: matchingKinds[0] ?? matchingEvidence[0].kind,
        kinds: matchingKinds,
        evidence: matchingEvidence,
      };
    })
    .filter((e): e is RelationshipEdge => e !== null);

  let focusSet: Set<string> | null = null;
  if (filter.focusNodeId) {
    const hood = computeNeighborhood(
      filter.focusNodeId,
      activeEdgesByKind,
      filter.focusDepth,
      filter.focusDirection,
    );
    focusSet = hood.nodeIds;
  }

  const search = compileSearch(graph, filter.searchQuery);
  const extSet = new Set(filter.selectedExtensions);
  const dirSet = new Set(filter.selectedDirectories);

  let candidateNodes = graph.nodes.filter((node) => {
    if (focusSet && !focusSet.has(node.id)) return false;
    if (extSet.size > 0 && !extSet.has(node.extension || "(none)")) return false;
    if (
      dirSet.size > 0 &&
      !Array.from(dirSet).some((d) => node.directory === d || node.directory.startsWith(`${d}/`))
    ) {
      return false;
    }
    if (filter.onlyCycles && !node.metrics.inCycle) return false;
    if (filter.onlyOrphans && !node.metrics.isOrphanCandidate) return false;

    return search.matches(node);
  });

  const candidateIdSet = new Set(candidateNodes.map((n) => n.id));
  let visibleEdges = activeEdgesByKind.filter(
    (e) => candidateIdSet.has(e.source) && candidateIdSet.has(e.target),
  );

  if (filter.hideIsolated) {
    const connectedIds = new Set<string>();
    for (const e of visibleEdges) {
      connectedIds.add(e.source);
      connectedIds.add(e.target);
    }
    candidateNodes = candidateNodes.filter((n) => connectedIds.has(n.id));
  }

  return foldView(candidateNodes, visibleEdges, filter, graph.nodes);
}
