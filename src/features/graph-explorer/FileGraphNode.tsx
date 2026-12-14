import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSyncAlt } from "@fortawesome/free-solid-svg-icons";
import type { FileNode } from "../../core/contracts/types";
import { CATEGORY_VISUAL_META } from "../../shared/ui/IconMeta";

export interface FileGraphNodeData extends Record<string, unknown> {
  file: FileNode;
  isSelected: boolean;
  neighborRole: "incoming" | "outgoing" | "both" | null;
  pathStepIndex: number | null; // 1-based step index when shortest path is active
  isDimmed: boolean;
}

export const FileGraphNode = memo(({ data }: NodeProps) => {
  const { file, isSelected, neighborRole, pathStepIndex, isDimmed } =
    data as unknown as FileGraphNodeData;
  const catMeta = CATEGORY_VISUAL_META[file.category] ?? CATEGORY_VISUAL_META.module;

  let borderClass = "border-[var(--border-default)] hover:border-[var(--border-strong)]";
  let ringClass = "";

  if (isSelected) {
    borderClass = "border-[var(--accent-primary)]";
    ringClass = "ring-2 ring-[var(--accent-primary)]/40";
  } else if (pathStepIndex !== null) {
    borderClass = "border-[var(--accent-secondary)]";
    ringClass = "ring-2 ring-[var(--accent-secondary)]/35";
  } else if (neighborRole === "outgoing") {
    borderClass = "border-[var(--accent-primary)]/75";
  } else if (neighborRole === "incoming") {
    borderClass = "border-[var(--accent-secondary)]/75";
  } else if (neighborRole === "both") {
    borderClass = "border-[var(--status-warning)]";
  } else if (file.metrics.inCycle) {
    borderClass = "border-[var(--status-warning)]/65";
  } else if (file.metrics.isOrphanCandidate) {
    borderClass = "border-dashed border-[var(--border-strong)]";
  }

  const tooltip = `${file.path}\nType: ${catMeta.label}\nDependents (in): ${file.metrics.fanIn} | Imports (out): ${file.metrics.fanOut}`;

  return (
    <div
      title={tooltip}
      className={`w-[236px] rounded-lg bg-[var(--bg-surface)] border transition-opacity select-none px-3 py-2.5 shadow-sm ${borderClass} ${ringClass} ${
        isDimmed ? "opacity-30" : "opacity-100"
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-2 !h-2 !bg-[var(--border-strong)] !border-0"
      />

      {/* Row 1: Category Tag + Status Indicators */}
      <div className="flex items-center justify-between gap-1.5 mb-1">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium px-1.5 py-0.5 rounded bg-[var(--bg-raised)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
          <FontAwesomeIcon
            icon={catMeta.icon}
            style={{ color: catMeta.accentColorVar }}
            className="text-[9px]"
          />
          {catMeta.shortTag}
        </span>

        <div className="flex items-center gap-1">
          {pathStepIndex !== null && (
            <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)] border border-[var(--accent-secondary)]/40">
              #{pathStepIndex}
            </span>
          )}
          {file.metrics.inCycle && (
            <span
              className="inline-flex items-center gap-1 font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--status-warning-soft)] text-[var(--status-warning)] border border-[var(--status-warning)]/35"
              title="Participates in a circular dependency loop"
            >
              <FontAwesomeIcon icon={faSyncAlt} className="text-[8px]" />
              CYCLE
            </span>
          )}
          {!file.metrics.inCycle && file.metrics.isOrphanCandidate && (
            <span
              className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-[var(--bg-raised)] text-[var(--text-muted)] border border-[var(--border-subtle)]"
              title="Static orphan candidate (0 local connections)"
            >
              ORPHAN?
            </span>
          )}
        </div>
      </div>

      {/* Row 2: File Name & Relative Directory */}
      <div className="font-mono text-xs font-semibold text-[var(--text-primary)] truncate">
        {file.name}
      </div>
      <div className="font-mono text-[10px] text-[var(--text-muted)] truncate mb-1.5">
        {file.directory === "." ? "(repo root)" : file.directory}
      </div>

      {/* Row 3: Coupling Counters */}
      <div className="flex items-center justify-between pt-1.5 border-t border-[var(--border-subtle)] font-mono text-[10px] text-[var(--text-secondary)]">
        <div className="flex items-center gap-2">
          <span title="Incoming dependents (files importing this file)">
            in:<strong className="text-[var(--text-primary)] ml-0.5">{file.metrics.fanIn}</strong>
          </span>
          <span title="Outgoing dependencies (local files imported)">
            out:<strong className="text-[var(--text-primary)] ml-0.5">{file.metrics.fanOut}</strong>
          </span>
        </div>
        <span className="text-[var(--text-muted)]">
          {file.lineCount > 0 ? `${file.lineCount}L` : file.extension || "file"}
        </span>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!w-2 !h-2 !bg-[var(--border-strong)] !border-0"
      />
    </div>
  );
});

FileGraphNode.displayName = "FileGraphNode";
