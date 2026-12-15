import type { FileNode } from "../../contracts/types";
import {
  NODE_WIDTH,
  type NodePosition,
  type ComputedLayout,
  type DirectoryClusterBox,
} from "./geometry";
export function computeDirectoryClusterLayout(nodes: FileNode[]): ComputedLayout {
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
    return a < b ? -1 : a > b ? 1 : 0;
  });

  const positions: Record<string, NodePosition> = Object.create(null);
  const clusters: DirectoryClusterBox[] = [];

  const COLS = Math.max(2, Math.min(4, Math.ceil(Math.sqrt(dirs.length))));
  const CLUSTER_PAD_X = 28;
  const CLUSTER_PAD_TOP = 54;
  const CLUSTER_PAD_BOTTOM = 24;
  const INNER_COLS_MAX = 2;
  const INNER_X_GAP = 264;
  const INNER_Y_GAP = 132;
  const OUTER_GAP_X = 64;
  const OUTER_GAP_Y = 58;

  const colWidths: number[] = new Array(COLS).fill(0);
  const gridMeta = dirs.map((dir, index) => {
    const items = byDir.get(dir)!.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    const innerCols = items.length > 4 ? INNER_COLS_MAX : 1;
    const innerRows = Math.ceil(items.length / innerCols);
    const width =
      CLUSTER_PAD_X * 2 + innerCols * NODE_WIDTH + (innerCols - 1) * (INNER_X_GAP - NODE_WIDTH);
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
