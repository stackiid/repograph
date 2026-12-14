import { evidenceSearch } from "../analysis/evidence";
import {
  type FileNode,
  type GraphFilterState,
  type ProjectGraph,
  type RelationshipEdge,
} from "../contracts/types";
import { getParentDirectory } from "../archive/pathUtils";
import { computeNeighborhood } from "../graph/pathFinder";

/**
 * Pure non-mutating view filter for canonical ProjectGraph data.
 */
export function filterProjectGraphView(
  graph: ProjectGraph,
  filter: GraphFilterState,
): { nodes: FileNode[]; edges: RelationshipEdge[] } {
  const enabledKinds = new Set(filter.enabledRelationshipKinds);
  const activeEdgesByKind = graph.edges
    .map((edge): RelationshipEdge | null => {
      const matchingEvidence = edge.evidence.filter((ev) => enabledKinds.has(ev.kind));
      if (matchingEvidence.length === 0) return null;
      const matchingKinds = edge.kinds.filter((k) => enabledKinds.has(k));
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
      "both",
    );
    focusSet = hood.nodeIds;
  }

  const query = filter.searchQuery.trim().toLowerCase();
  const stateMatches = evidenceSearch(graph, query);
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

    if (stateMatches && !stateMatches.has(node.id)) return false;
    if (query && !stateMatches) {
      const matchPath = node.path.toLowerCase().includes(query);
      const matchSymbol = node.symbols.some((s) => s.name.toLowerCase().includes(query));
      const matchRoute = node.routesDetected.some((r) => r.toLowerCase().includes(query));
      if (!matchPath && !matchSymbol && !matchRoute) return false;
    }

    return true;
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

  // Handle collapsed directories cleanly by folding child files into a synthetic directory representative
  if (filter.collapsedDirectories.length > 0) {
    const collapsedSorted = [...filter.collapsedDirectories].sort((a, b) => a.length - b.length);
    const nodeToGroupMap = new Map<string, string>();
    const groupedMembers = new Map<string, FileNode[]>();
    const keptNodes: FileNode[] = [];

    for (const n of candidateNodes) {
      const matchedDir = collapsedSorted.find(
        (d) => n.directory === d || n.directory.startsWith(`${d}/`),
      );
      if (!matchedDir) {
        keptNodes.push(n);
      } else {
        const groupId = `[dir]:${matchedDir}`;
        nodeToGroupMap.set(n.id, groupId);
        const list = groupedMembers.get(groupId) ?? [];
        list.push(n);
        groupedMembers.set(groupId, list);
      }
    }

    for (const [groupId, members] of groupedMembers.entries()) {
      const dirPath = groupId.slice("[dir]:".length);
      const fanIn = members.reduce((s, m) => s + m.metrics.fanIn, 0);
      const fanOut = members.reduce((s, m) => s + m.metrics.fanOut, 0);
      keptNodes.push({
        id: groupId,
        path: `${dirPath}/ (${members.length} files collapsed)`,
        name: `${dirPath.split("/").pop() ?? dirPath}/ [${members.length}]`,
        extension: "folder",
        directory: getParentDirectory(dirPath),
        language: "other",
        category: "module",
        sizeBytes: members.reduce((s, m) => s + m.sizeBytes, 0),
        lineCount: members.reduce((s, m) => s + m.lineCount, 0),
        analysisStatus: "analyzed",
        symbols: [],
        routesDetected: [],
        metrics: {
          fanIn,
          fanOut,
          instability: fanIn + fanOut ? Number((fanOut / (fanIn + fanOut)).toFixed(2)) : 0,
          depthFromEntry: null,
          centralityScore: Math.max(...members.map((m) => m.metrics.centralityScore)),
          isEntryCandidate: members.some((m) => m.metrics.isEntryCandidate),
          isOrphanCandidate: false,
          inCycle: members.some((m) => m.metrics.inCycle),
          relatedTestIds: [],
        },
      });
    }

    const foldedEdgesMap = new Map<string, RelationshipEdge>();
    for (const e of visibleEdges) {
      const src = nodeToGroupMap.get(e.source) ?? e.source;
      const tgt = nodeToGroupMap.get(e.target) ?? e.target;
      if (src === tgt && nodeToGroupMap.has(e.source)) continue;
      const key = JSON.stringify([src, tgt]);
      const existing = foldedEdgesMap.get(key);
      if (!existing) {
        foldedEdgesMap.set(key, {
          ...e,
          id: e.id, // The first contributing edge provides a real source location when expanded.
          source: src,
          target: tgt,
        });
      } else {
        foldedEdgesMap.set(key, {
          ...existing,
          confidence:
            existing.confidence === "confirmed" || e.confidence === "confirmed"
              ? "confirmed"
              : "inferred",
          inCycle: existing.inCycle || e.inCycle,
          kinds: Array.from(new Set([...existing.kinds, ...e.kinds])),
          evidence: [...existing.evidence, ...e.evidence],
        });
      }
    }

    return {
      nodes: keptNodes,
      edges: Array.from(foldedEdgesMap.values()),
    };
  }

  return {
    nodes: candidateNodes,
    edges: visibleEdges,
  };
}
