import { Button } from "@/shared/ui/controls/Button";
import type { ProjectGraph } from "@/core/contracts/types";
import type { FileNode } from "@/core/contracts/types";

interface ProjectOverviewProps {
  graph: ProjectGraph;
  entryNodes: FileNode[];
  onSelectNode: (nodeId: string | null) => void;
}

export function ProjectOverview({ graph, entryNodes, onSelectNode }: ProjectOverviewProps) {
  return (
    <aside
      aria-label="Project overview inspector"
      className="h-full flex flex-col bg-[var(--bg-surface)] border-l border-[var(--border-default)] overflow-y-auto divide-y divide-[var(--border-subtle)]"
    >
      <div className="p-4 space-y-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent-primary)]">
          Workspace Overview
        </span>
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Select any file or edge to inspect
        </h2>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          Click a file card to trace its imports, dependents, blast radius, and symbol definitions.
          Click an arrow edge to inspect exact source line evidence.
        </p>
      </div>

      <div className="p-4 space-y-2.5 text-xs">
        <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          Local analysis summary
        </div>
        <div className="space-y-1.5 font-mono text-[11px]">
          <div className="flex justify-between">
            <span className="text-[var(--text-secondary)]">Analyzed code files</span>
            <span className="text-[var(--text-primary)]">{graph.summary.analyzedFiles}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--text-secondary)]">Resolved local edges</span>
            <span className="text-[var(--accent-primary)]">{graph.summary.resolvedEdgeCount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--text-secondary)]">Relationship statements</span>
            <span className="text-[var(--text-primary)]">{graph.summary.totalEvidenceCount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--text-secondary)]">External package refs</span>
            <span className="text-[var(--text-muted)]">{graph.summary.externalImportCount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--text-secondary)]">Analysis time</span>
            <span className="text-[var(--text-muted)]">{graph.summary.timings.totalMs} ms</span>
          </div>
        </div>

        {graph.tsConfig && (
          <div className="mt-2 rounded-md bg-[var(--bg-raised)] border border-[var(--border-subtle)] p-2 font-mono text-[10px] text-[var(--text-secondary)]">
            Active alias config: <strong>{graph.tsConfig.configPath}</strong> (
            {Object.keys(graph.tsConfig.paths).join(", ") || graph.tsConfig.baseUrl})
          </div>
        )}
      </div>

      {entryNodes.length > 0 && (
        <div className="p-4 space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Suggested Entry Points
          </div>
          <div className="space-y-1">
            {entryNodes.map((n) => (
              <Button
                key={n.id}
                type="button"
                onClick={() => onSelectNode(n.id)}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded bg-[var(--bg-raised)]/60 hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] text-left cursor-pointer"
              >
                <span className="font-mono text-[11px] text-[var(--text-primary)] truncate">
                  {n.path}
                </span>
                <span className="font-mono text-[10px] text-[var(--accent-primary)] shrink-0 ml-2">
                  out:{n.metrics.fanOut}
                </span>
              </Button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
