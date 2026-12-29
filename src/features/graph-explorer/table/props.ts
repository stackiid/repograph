import type { FileNode, RelationshipEdge } from "@/core/contracts/types";

export interface GraphTableProps {
  pocket: boolean;
  selectedEdgeId: string | null;
  marks: Map<string, string>;
  openLink: (id: string) => void;
  pinned: Set<string>;
  path: Map<string, number>;
  visibleNodes: FileNode[];
  visibleEdges: RelationshipEdge[];
  onSelectNode: (nodeId: string | null) => void;
  selectedNodeId: string | null;
}
