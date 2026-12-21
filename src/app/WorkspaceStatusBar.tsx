import { Button } from "@/shared/ui/controls/Button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSyncAlt } from "@fortawesome/free-solid-svg-icons";
import { type GraphFilterState, type LayoutMode, type ProjectGraph } from "@/core/contracts/types";
import { type LeftSidebarTab } from "@/features/graph-explorer/LeftSidebar";
import type { FileNode } from "@/core/contracts/types";
import type { RelationshipEdge } from "@/core/contracts/types";

interface WorkspaceStatusBarProps {
  filteredView: { nodes: FileNode[]; edges: RelationshipEdge[] };
  activeGraph: ProjectGraph;
  layoutMode: LayoutMode;
  filter: GraphFilterState;
  setLeftTab: React.Dispatch<React.SetStateAction<LeftSidebarTab>>;
  setLeftPanelOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export function WorkspaceStatusBar({
  filteredView,
  activeGraph,
  layoutMode,
  filter,
  setLeftTab,
  setLeftPanelOpen,
}: WorkspaceStatusBarProps) {
  return (
    <footer className="h-7 shrink-0 border-t border-[var(--border-default)] bg-[var(--bg-surface)] px-3 flex items-center justify-between gap-3 font-mono text-[11px] text-[var(--text-secondary)] overflow-x-auto">
      <div className="flex items-center gap-3 shrink-0">
        <span>
          Nodes: <strong className="text-[var(--text-primary)]">{filteredView.nodes.length}</strong>
          /{activeGraph.nodes.length}
        </span>
        <span>
          Edges: <strong className="text-[var(--text-primary)]">{filteredView.edges.length}</strong>
          /{activeGraph.edges.length}
        </span>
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
            onClick={() => {
              setLeftTab("health");
              setLeftPanelOpen(true);
            }}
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
            onClick={() => {
              setLeftTab("health");
              setLeftPanelOpen(true);
            }}
            className="text-[var(--status-error)] hover:underline cursor-pointer"
          >
            {activeGraph.summary.unresolvedLocalCount} unresolved
          </Button>
        )}

        <span className="text-[var(--text-muted)] hidden md:inline">
          {activeGraph.summary.excludedEntries} excluded | Client-Side AST
        </span>
      </div>
    </footer>
  );
}
