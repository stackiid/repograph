import { memo } from "react";
import type { NodeProps } from "@xyflow/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFolder } from "@fortawesome/free-solid-svg-icons";

export interface DirectoryClusterNodeData extends Record<string, unknown> {
  directory: string;
  width: number;
  height: number;
  nodeCount: number;
}

export const DirectoryClusterNode = memo(({ data }: NodeProps) => {
  const { directory, width, height, nodeCount } =
    data as unknown as DirectoryClusterNodeData;

  return (
    <div
      style={{ width: `${width}px`, height: `${height}px` }}
      className="rounded-xl border border-dashed border-[var(--border-strong)]/70 bg-[var(--bg-surface)]/35 pointer-events-none select-none px-4 py-3"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[var(--text-secondary)]">
          <FontAwesomeIcon icon={faFolder} className="text-[var(--accent-primary)] text-[11px]" />
          {directory}
        </span>
        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[var(--bg-raised)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
          {nodeCount} {nodeCount === 1 ? "file" : "files"}
        </span>
      </div>
    </div>
  );
});

DirectoryClusterNode.displayName = "DirectoryClusterNode";
