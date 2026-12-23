import { Button } from "@/shared/ui/controls/Button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSyncAlt } from "@fortawesome/free-solid-svg-icons";
import { type GraphFilterState, type LayoutMode, type ProjectGraph } from "@/core/contracts/types";
import { coverage } from "@/features/inspector/AnalysisCoverage";
import { useMemo } from "react";
import type { FileNode } from "@/core/contracts/types";
import type { RelationshipEdge } from "@/core/contracts/types";

interface WorkspaceStatusBarProps {
  filteredView: { nodes: FileNode[]; edges: RelationshipEdge[] };
  activeGraph: ProjectGraph;
  layoutMode: LayoutMode;
  filter: GraphFilterState;
  saving: boolean;
  openHealth: () => void;
}

export function WorkspaceStatusBar({
  filteredView,
  activeGraph,
  layoutMode,
  filter,
  openHealth,
  saving,
}: WorkspaceStatusBarProps) {
  const { partial, summary } = useMemo(() => coverage(activeGraph), [activeGraph]);
  return (
    <footer className="editor-status">
      <div className="flex items-center gap-3 shrink-0">
        <span>
          Nodes: <strong className="text-[var(--text-primary)]">{filteredView.nodes.length}</strong>
          /{activeGraph.nodes.length}
        </span>
        <span>
          Edges: <strong className="text-[var(--text-primary)]">{filteredView.edges.length}</strong>
          /{activeGraph.edges.length}
        </span>
        <span className="source-state">{saving ? "Saving locally" : summary}</span>
        {partial > 0 && (
          <Button className="status-action" onClick={openHealth}>
            Partial analysis
          </Button>
        )}
        <span className="hidden sm:inline text-[var(--text-muted)]">Layout: {layoutMode}</span>
        {filter.focusNodeId && (
          <span className="text-[var(--accent-primary)]">
            Focus: {filter.focusNodeId} ({filter.focusDirection}, {filter.focusDepth} hops)
          </span>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {activeGraph.summary.cycleCount > 0 && (
          <Button
            type="button"
            onClick={openHealth}
            className="text-[var(--status-warning)] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <FontAwesomeIcon icon={faSyncAlt} className="text-[9px]" />
            {activeGraph.summary.cycleCount}{" "}
            {activeGraph.summary.cycleCount === 1 ? "cycle" : "cycles"}
          </Button>
        )}

        {activeGraph.summary.unresolvedLocalCount > 0 && (
          <Button
            type="button"
            onClick={openHealth}
            className="text-[var(--status-error)] hover:underline cursor-pointer"
          >
            {activeGraph.summary.unresolvedLocalCount} unresolved
          </Button>
        )}

        <span className="text-[var(--text-muted)] hidden md:inline">
          {activeGraph.summary.excludedEntries} excluded
        </span>
      </div>
    </footer>
  );
}
