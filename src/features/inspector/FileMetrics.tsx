import { Button } from "@/shared/ui/controls/Button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faVial } from "@fortawesome/free-solid-svg-icons";
import type { FileNode } from "@/core/contracts/types";
import type { RelationshipEdge } from "@/core/contracts/types";
import type { UnresolvedImportRecord } from "@/core/contracts/types";

interface FileMetricsProps {
  selectedNode: FileNode;
  nodeConnections: {
    outgoingEdges: RelationshipEdge[];
    incomingEdges: RelationshipEdge[];
    fileUnresolved: UnresolvedImportRecord[];
    blastRadiusCount: number;
  };
  onSelectNode: (nodeId: string | null) => void;
}

export function FileMetrics({ selectedNode, nodeConnections, onSelectNode }: FileMetricsProps) {
  return (
    <div className="p-4 space-y-2.5">
      <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
        Coupling & Static Change Impact
      </div>
      <div className="grid grid-cols-2 gap-2 font-mono text-xs">
        <div className="rounded-md bg-[var(--bg-raised)]/70 border border-[var(--border-subtle)] p-2">
          <div className="text-[10px] text-[var(--text-muted)]">Dependents (Ca)</div>
          <div className="text-sm font-semibold text-[var(--accent-secondary)]">
            {selectedNode.metrics.fanIn}
          </div>
        </div>
        <div className="rounded-md bg-[var(--bg-raised)]/70 border border-[var(--border-subtle)] p-2">
          <div className="text-[10px] text-[var(--text-muted)]">Imports (Ce)</div>
          <div className="text-sm font-semibold text-[var(--accent-primary)]">
            {selectedNode.metrics.fanOut}
          </div>
        </div>
        <div className="rounded-md bg-[var(--bg-raised)]/70 border border-[var(--border-subtle)] p-2">
          <div className="text-[10px] text-[var(--text-muted)]">Instability</div>
          <div className="text-sm font-semibold text-[var(--text-primary)]">
            {selectedNode.metrics.instability}
          </div>
        </div>
        <div className="rounded-md bg-[var(--bg-raised)]/70 border border-[var(--border-subtle)] p-2">
          <div className="text-[10px] text-[var(--text-muted)]">Blast Radius</div>
          <div className="text-sm font-semibold text-[var(--text-primary)]">
            {nodeConnections.blastRadiusCount} files · up to 8 hops
          </div>
        </div>
      </div>

      {/* Related Test Candidates */}
      <p className="text-xs text-[var(--text-secondary)]">
        Depth {selectedNode.metrics.depthFromEntry ?? "unreachable"} · Centrality{" "}
        {selectedNode.metrics.centralityScore}
      </p>
      <p className="text-xs text-[var(--text-secondary)]">
        {selectedNode.branches
          ? selectedNode.branches.decisions +
            " decisions · Nesting " +
            selectedNode.branches.nesting
          : "Branch metrics unavailable"}
      </p>
      {selectedNode.metrics.relatedTestIds.length > 0 && (
        <div className="pt-1 space-y-1">
          <div className="font-mono text-[10px] text-[var(--status-warning)] flex items-center gap-1.5">
            <FontAwesomeIcon icon={faVial} />
            Related Test Candidates
          </div>
          {selectedNode.metrics.relatedTestIds.map((tid) => (
            <Button
              key={tid}
              type="button"
              onClick={() => onSelectNode(tid)}
              className="block w-full text-left font-mono text-[11px] text-[var(--text-secondary)] hover:text-[var(--accent-primary)] truncate cursor-pointer"
            >
              {tid}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
