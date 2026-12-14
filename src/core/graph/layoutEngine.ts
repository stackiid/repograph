import type { FileNode, LayoutMode, RelationshipEdge } from "../contracts/types";

export interface NodePosition {
  x: number;
  y: number;
}

export interface DirectoryClusterBox {
  directory: string;
  x: number;
  y: number;
  width: number;
  height: number;
  nodeCount: number;
}

export interface ComputedLayout {
  positions: Record<string, NodePosition>;
  clusters: DirectoryClusterBox[];
}

const NODE_WIDTH = 236;
const NODE_HEIGHT = 76;

export function computeGraphLayout(
  nodes: FileNode[],
  edges: RelationshipEdge[],
  mode: LayoutMode
): ComputedLayout {
  if (nodes.length === 0) {
    return { positions: {}, clusters: [] };
  }

  switch (mode) {
    case "directory":
      return computeDirectoryClusterLayout(nodes);
    case "radial":
      return computeRadialCentralityLayout(nodes, edges);
    case "hierarchical":
    default:
      return computeHierarchicalLayout(nodes, edges);
  }
}

/**
 * Layered left-to-right Sugiyama-style dependency layout with cycle breaking
 * and 4-pass barycenter crossing reduction.
 */
function computeHierarchicalLayout(
  nodes: FileNode[],
  edges: RelationshipEdge[]
): ComputedLayout {
  const nodeIds = new Set(nodes.map((n) => n.id));
  const outgoing = new Map<string, string[]>();
  const incoming = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  for (const n of nodes) {
    outgoing.set(n.id, []);
    incoming.set(n.id, []);
    inDegree.set(n.id, 0);
  }

  for (const e of edges) {
    if (e.source === e.target) continue;
    if (!nodeIds.has(e.source) || !nodeIds.has(e.target)) continue;
    outgoing.get(e.source)!.push(e.target);
    incoming.get(e.target)!.push(e.source);
    inDegree.set(e.target, (inDegree.get(e.target) ?? 0) + 1);
  }

  // Greedy cycle-breaking topological rank assignment
  const rank = new Map<string, number>();
  const remaining = new Set(nodes.map((n) => n.id));
  const tempInDeg = new Map(inDegree);

  while (remaining.size > 0) {
    const zeroLayer = Array.from(remaining)
      .filter((id) => (tempInDeg.get(id) ?? 0) <= 0)
      .sort();

    let batch = zeroLayer;
    if (batch.length === 0) {
      // Break cycle by picking remaining node with highest outDegree - inDegree
      let bestId = "";
      let bestScore = -Infinity;
      for (const id of remaining) {
        const score = (outgoing.get(id)?.length ?? 0) - (tempInDeg.get(id) ?? 0);
        if (score > bestScore) {
          bestScore = score;
          bestId = id;
        }
      }
      batch = [bestId];
    }

    for (const id of batch) {
      remaining.delete(id);
      let maxPredRank = -1;
      for (const pred of incoming.get(id) ?? []) {
        if (rank.has(pred)) {
          maxPredRank = Math.max(maxPredRank, rank.get(pred)!);
        }
      }
      rank.set(id, maxPredRank + 1);
    }

    for (const id of batch) {
      for (const next of outgoing.get(id) ?? []) {
        if (remaining.has(next)) {
          tempInDeg.set(next, (tempInDeg.get(next) ?? 1) - 1);
        }
      }
    }
  }

  // Separate isolated nodes (degree 0) into a clean bottom/right shelf so they do not clutter rank 0
  const layers = new Map<number, FileNode[]>();
  const isolated: FileNode[] = [];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  for (const n of nodes) {
    const deg = (incoming.get(n.id)?.length ?? 0) + (outgoing.get(n.id)?.length ?? 0);
    if (deg === 0 && nodes.length > 6) {
      isolated.push(n);
      continue;
    }
    const r = rank.get(n.id) ?? 0;
    const arr = layers.get(r) ?? [];
    arr.push(n);
    layers.set(r, arr);
  }

  const sortedRanks = Array.from(layers.keys()).sort((a, b) => a - b);

  // Initial sort within each rank by directory then name
  for (const r of sortedRanks) {
    layers.get(r)!.sort((a, b) =>
      a.directory === b.directory
        ? a.name.localeCompare(b.name)
        : a.directory.localeCompare(b.directory)
    );
  }

  // Barycenter crossing reduction passes
  const orderIndex = new Map<string, number>();
  const refreshIndices = () => {
    for (const r of sortedRanks) {
      const list = layers.get(r)!;
      list.forEach((n, idx) => orderIndex.set(n.id, idx));
    }
  };
  refreshIndices();

  for (let pass = 0; pass < 4; pass++) {
    for (let i = 1; i < sortedRanks.length; i++) {
      const list = layers.get(sortedRanks[i])!;
      list.sort((a, b) => {
        const aPreds = incoming.get(a.id) ?? [];
        const bPreds = incoming.get(b.id) ?? [];
        const aBary =
          aPreds.length > 0
            ? aPreds.reduce((s, p) => s + (orderIndex.get(p) ?? 0), 0) / aPreds.length
            : orderIndex.get(a.id) ?? 0;
        const bBary =
          bPreds.length > 0
            ? bPreds.reduce((s, p) => s + (orderIndex.get(p) ?? 0), 0) / bPreds.length
            : orderIndex.get(b.id) ?? 0;
        return aBary - bBary;
      });
      refreshIndices();
    }
  }

  const X_GAP = 308;
  const Y_GAP = 108;
  const MAX_COL_ROWS = 14;
  const positions: Record<string, NodePosition> = {};

  let currentX = 40;
  let maxGraphY = 0;

  for (const r of sortedRanks) {
    const list = layers.get(r)!;
    const subColumns = Math.ceil(list.length / MAX_COL_ROWS);

    for (let sub = 0; sub < subColumns; sub++) {
      const slice = list.slice(sub * MAX_COL_ROWS, (sub + 1) * MAX_COL_ROWS);
      const colHeight = slice.length * Y_GAP;
      const startY = -colHeight / 2;

      slice.forEach((node, idx) => {
        const y = Math.round(startY + idx * Y_GAP);
        positions[node.id] = { x: currentX, y };
        maxGraphY = Math.max(maxGraphY, y + NODE_HEIGHT);
      });

      currentX += X_GAP;
    }
  }

  // Place isolated files neatly in a multi-column grid below connected components
  if (isolated.length > 0) {
    isolated.sort((a, b) => a.path.localeCompare(b.path));
    const cols = Math.max(3, Math.min(6, Math.ceil(Math.sqrt(isolated.length))));
    const baseY = maxGraphY + 120;
    isolated.forEach((node, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      positions[node.id] = {
        x: 40 + col * X_GAP,
        y: baseY + row * Y_GAP,
      };
    });
  }

  // Fallback safety for any unpositioned node
  nodeMap.forEach((n) => {
    if (!positions[n.id]) {
      positions[n.id] = { x: 0, y: 0 };
    }
  });

  return { positions, clusters: [] };
}

/**
 * Groups files by directory into crisp architectural swimlane cards.
 */
function computeDirectoryClusterLayout(nodes: FileNode[]): ComputedLayout {
  const byDir = new Map<string, FileNode[]>();
  for (const n of nodes) {
    const dir = n.directory === "." ? "(root)" : n.directory;
    const list = byDir.get(dir) ?? [];
    list.push(n);
    byDir.set(dir, list);
  }

  const dirs = Array.from(byDir.keys()).sort((a, b) => {
    if (a === "(root)") return -1;
    if (b === "(root)") return 1;
    return a.localeCompare(b);
  });

  const positions: Record<string, NodePosition> = {};
  const clusters: DirectoryClusterBox[] = [];

  const COLS = Math.max(2, Math.min(4, Math.ceil(Math.sqrt(dirs.length))));
  const CLUSTER_PAD_X = 28;
  const CLUSTER_PAD_TOP = 54;
  const CLUSTER_PAD_BOTTOM = 24;
  const INNER_COLS_MAX = 2;
  const INNER_X_GAP = 264;
  const INNER_Y_GAP = 96;
  const OUTER_GAP_X = 64;
  const OUTER_GAP_Y = 58;

  const colWidths: number[] = new Array(COLS).fill(0);
  const gridMeta = dirs.map((dir, index) => {
    const items = byDir.get(dir)!.sort((a, b) => a.name.localeCompare(b.name));
    const innerCols = items.length > 4 ? INNER_COLS_MAX : 1;
    const innerRows = Math.ceil(items.length / innerCols);
    const width =
      CLUSTER_PAD_X * 2 +
      innerCols * NODE_WIDTH +
      (innerCols - 1) * (INNER_X_GAP - NODE_WIDTH);
    const height = CLUSTER_PAD_TOP + innerRows * INNER_Y_GAP + CLUSTER_PAD_BOTTOM;
    const gridCol = index % COLS;
    const gridRow = Math.floor(index / COLS);
    colWidths[gridCol] = Math.max(colWidths[gridCol], width);
    return { dir, items, innerCols, width, height, gridCol, gridRow };
  });

  const rowHeights = new Map<number, number>();
  for (const meta of gridMeta) {
    rowHeights.set(meta.gridRow, Math.max(rowHeights.get(meta.gridRow) ?? 0, meta.height));
  }

  const colX: number[] = [40];
  for (let c = 1; c < COLS; c++) {
    colX[c] = colX[c - 1] + colWidths[c - 1] + OUTER_GAP_X;
  }

  const maxRow = Math.max(0, ...Array.from(rowHeights.keys()));
  const rowY: number[] = [40];
  for (let r = 1; r <= maxRow; r++) {
    rowY[r] = rowY[r - 1] + (rowHeights.get(r - 1) ?? 200) + OUTER_GAP_Y;
  }

  for (const meta of gridMeta) {
    const boxX = colX[meta.gridCol];
    const boxY = rowY[meta.gridRow];

    clusters.push({
      directory: meta.dir,
      x: boxX,
      y: boxY,
      width: meta.width,
      height: meta.height,
      nodeCount: meta.items.length,
    });

    meta.items.forEach((node, idx) => {
      const ic = idx % meta.innerCols;
      const ir = Math.floor(idx / meta.innerCols);
      positions[node.id] = {
        x: boxX + CLUSTER_PAD_X + ic * INNER_X_GAP,
        y: boxY + CLUSTER_PAD_TOP + ir * INNER_Y_GAP,
      };
    });
  }

  return { positions, clusters };
}

/**
 * Places highest-impact core modules in inner concentric rings and peripheral/leaf modules outward,
 * grouped angularly by directory to minimize long cross-diagram edges.
 */
function computeRadialCentralityLayout(
  nodes: FileNode[],
  _edges: RelationshipEdge[]
): ComputedLayout {
  const sorted = [...nodes].sort((a, b) => {
    if (b.metrics.centralityScore !== a.metrics.centralityScore) {
      return b.metrics.centralityScore - a.metrics.centralityScore;
    }
    return a.directory.localeCompare(b.directory);
  });

  const positions: Record<string, NodePosition> = {};
  if (sorted.length === 1) {
    positions[sorted[0].id] = { x: 0, y: 0 };
    return { positions, clusters: [] };
  }

  // Assign nodes into concentric rings with growing capacity (1, 6, 12, 18, 24...)
  const rings: FileNode[][] = [];
  let cursor = 0;
  let ringIndex = 0;

  while (cursor < sorted.length) {
    const capacity = ringIndex === 0 ? 1 : ringIndex * 7;
    rings.push(sorted.slice(cursor, cursor + capacity));
    cursor += capacity;
    ringIndex += 1;
  }

  const RING_RADIUS_STEP = 310;

  rings.forEach((ringNodes, rIdx) => {
    if (rIdx === 0) {
      positions[ringNodes[0].id] = { x: 0, y: 0 };
      return;
    }
    // Sort within ring by directory so related modules sit adjacent on the arc
    ringNodes.sort((a, b) => a.directory.localeCompare(b.directory));
    const radius = rIdx * RING_RADIUS_STEP;
    const count = ringNodes.length;
    const angleOffset = (rIdx % 2) * (Math.PI / count);

    ringNodes.forEach((node, idx) => {
      const theta = (2 * Math.PI * idx) / count + angleOffset;
      positions[node.id] = {
        x: Math.round(Math.cos(theta) * radius * 1.22),
        y: Math.round(Math.sin(theta) * radius * 0.92),
      };
    });
  });

  return { positions, clusters: [] };
}
