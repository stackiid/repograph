import type { FileNode, RelationshipEdge } from "../contracts/types";

/**
 * Computes fan-in (Ca), fan-out (Ce), Robert C. Martin Instability I = Ce / (Ca + Ce),
 * BFS dependency depth from detected entry points, degree/impact centrality,
 * static orphan candidates, and related test file associations.
 */
export function enrichGraphMetrics(
  nodes: FileNode[],
  edges: RelationshipEdge[],
  cycleNodeIds: Set<string>,
): FileNode[] {
  const incoming = new Map<string, Set<string>>();
  const outgoing = new Map<string, Set<string>>();

  for (const n of nodes) {
    incoming.set(n.id, new Set());
    outgoing.set(n.id, new Set());
  }

  for (const e of edges) {
    if (e.source === e.target) continue;
    outgoing.get(e.source)?.add(e.target);
    incoming.get(e.target)?.add(e.source);
  }

  // Identify entry points: files explicitly categorized as entry/route OR files with fanIn === 0 & fanOut > 0 (excluding tests)
  const entryIds: string[] = [];
  for (const n of nodes) {
    const ca = incoming.get(n.id)?.size ?? 0;
    const ce = outgoing.get(n.id)?.size ?? 0;
    const isExplicitEntry =
      n.category === "entry" ||
      n.category === "route" ||
      /^(main|index|app|server|cli|manage)\.(tsx|ts|jsx|js|py)$/i.test(n.name);

    if (isExplicitEntry || (ca === 0 && ce > 0 && n.category !== "test")) {
      entryIds.push(n.id);
    }
  }

  // Multi-source BFS for minimum depth from entry modules
  const depthMap = new Map<string, number>();
  const queue: string[] = [];
  for (const id of entryIds) {
    depthMap.set(id, 0);
    queue.push(id);
  }

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const currDepth = depthMap.get(curr) ?? 0;
    for (const next of outgoing.get(curr) ?? []) {
      if (!depthMap.has(next)) {
        depthMap.set(next, currDepth + 1);
        queue.push(next);
      }
    }
  }

  // Test association index
  const testNodes = nodes.filter((n) => n.category === "test");
  const maxDegree = Math.max(
    1,
    ...nodes.map((n) => (incoming.get(n.id)?.size ?? 0) + (outgoing.get(n.id)?.size ?? 0)),
  );

  return nodes.map((node) => {
    const inSet = incoming.get(node.id) ?? new Set<string>();
    const outSet = outgoing.get(node.id) ?? new Set<string>();
    const fanIn = inSet.size;
    const fanOut = outSet.size;
    const totalDegree = fanIn + fanOut;
    const instability = totalDegree === 0 ? 0 : Number((fanOut / totalDegree).toFixed(2));
    // Weight incoming dependents slightly higher than outgoing imports for architectural impact centrality
    const rawCentrality = (fanIn * 1.35 + fanOut * 0.65) / (maxDegree * 1.35);
    const centralityScore = Number(Math.min(1, rawCentrality).toFixed(3));

    const isEntryCandidate =
      node.category === "entry" ||
      node.category === "route" ||
      /^(main|app|server|cli|manage)\.(tsx|ts|jsx|js|py)$/i.test(node.name);

    const codeCategories = new Set(["component", "hook", "module", "python"]);
    const isOrphanCandidate =
      node.analysisStatus === "analyzed" &&
      fanIn === 0 &&
      fanOut === 0 &&
      !isEntryCandidate &&
      codeCategories.has(node.category) &&
      !node.name.endsWith(".d.ts");

    // Related test candidates: tests that directly import this module OR match its stem name
    const stem = node.name.replace(/\.[^.]+$/, "").toLowerCase();
    const relatedTestIds = testNodes
      .filter((t) => {
        if (t.id === node.id) return false;
        if (outgoing.get(t.id)?.has(node.id)) return true;
        const testStem = t.name
          .toLowerCase()
          .replace(/\.(test|spec)\.[^.]+$/, "")
          .replace(/^test_/, "")
          .replace(/_test\.py$/, "");
        return stem.length > 2 && testStem === stem;
      })
      .map((t) => t.id);

    return {
      ...node,
      metrics: {
        fanIn,
        fanOut,
        instability,
        depthFromEntry: depthMap.has(node.id) ? depthMap.get(node.id)! : null,
        centralityScore,
        isEntryCandidate,
        isOrphanCandidate,
        inCycle: cycleNodeIds.has(node.id),
        relatedTestIds,
      },
    };
  });
}
