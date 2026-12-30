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
  keepCamera?: boolean;
  positions: Record<string, NodePosition>;
  clusters: DirectoryClusterBox[];
}

export const NODE_WIDTH = 236;
