import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCode,
  faCrosshairs,
  faFilter,
  faRoute,
  faTimes,
} from "@fortawesome/free-solid-svg-icons";
import type { GraphFilterState } from "@/core/contracts/types";
import { formatBytes } from "@/shared/ui/IconMeta";
import type { CategoryVisualMeta } from "@/shared/ui/IconMeta";
import type { FileNode } from "@/core/contracts/types";

interface FileActionsProps {
  catMeta: CategoryVisualMeta;
  selectedNode: FileNode;
  onSelectNode: (nodeId: string | null) => void;
  hasSource: boolean;
  onOpenSourceAtLine: (fileId: string, line?: number | undefined) => void;
  onCenterSelectedNode: () => void;
  onUpdateFilter: (updater: (prev: GraphFilterState) => GraphFilterState) => void;
  isFocusedHere: boolean;
  onSetPathEndpoint: (role: "start" | "end", fileId: string) => void;
  filter: GraphFilterState;
}

export function FileActions({
  catMeta,
  selectedNode,
  onSelectNode,
  hasSource,
  onOpenSourceAtLine,
  onCenterSelectedNode,
  onUpdateFilter,
  isFocusedHere,
  onSetPathEndpoint,
  filter,
}: FileActionsProps) {
  return (
    <div className="p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-raised)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
              <FontAwesomeIcon
                icon={catMeta.icon}
                style={{ color: catMeta.accentColorVar }}
                className="text-[9px]"
              />
              {catMeta.label}
            </span>
            {selectedNode.metrics.inCycle && (
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--status-warning-soft)] text-[var(--status-warning)]">
                CYCLE
              </span>
            )}
          </div>
          <h2 className="font-mono text-sm font-semibold text-[var(--text-primary)] break-all">
            {selectedNode.name}
          </h2>
          <p className="font-mono text-[11px] text-[var(--text-muted)] break-all">
            {selectedNode.path}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectNode(null)}
          aria-label="Clear selected node"
          className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
        >
          <FontAwesomeIcon icon={faTimes} />
        </button>
      </div>

      <div className="flex flex-wrap gap-2 font-mono text-[11px] text-[var(--text-secondary)]">
        <span>{formatBytes(selectedNode.sizeBytes)}</span>
        <span>|</span>
        <span>{selectedNode.lineCount} lines</span>
        <span>|</span>
        <span>{selectedNode.language}</span>
      </div>

      {/* Interactive Action Bar */}
      <div className="grid grid-cols-2 gap-1.5 pt-1">
        <button
          type="button"
          disabled={!hasSource}
          onClick={() => onOpenSourceAtLine(selectedNode.id, 1)}
          className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--on-accent)] flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
        >
          <FontAwesomeIcon icon={faCode} />
          <span>Source Preview</span>
        </button>

        <button
          type="button"
          onClick={onCenterSelectedNode}
          className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-primary)] flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <FontAwesomeIcon icon={faCrosshairs} />
          <span>Center Node</span>
        </button>

        <button
          type="button"
          onClick={() =>
            onUpdateFilter((prev) => ({
              ...prev,
              focusDirection: isFocusedHere ? "both" : prev.focusDirection,
              focusDepth: isFocusedHere ? 1 : prev.focusDepth,
              focusNodeId: isFocusedHere ? null : selectedNode.id,
            }))
          }
          className={`px-2.5 py-1.5 rounded-md text-xs font-mono border flex items-center justify-center gap-1.5 cursor-pointer ${
            isFocusedHere
              ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] border-[var(--accent-primary)]"
              : "bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)]"
          }`}
        >
          <FontAwesomeIcon icon={faFilter} />
          <span>{isFocusedHere ? "Exit Focus" : "Focus Neighbors"}</span>
        </button>

        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => onSetPathEndpoint("start", selectedNode.id)}
            title="Use as Path Finder start file (A)"
            className="flex-1 px-2 py-1.5 rounded-md text-[11px] font-mono bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] cursor-pointer"
          >
            <FontAwesomeIcon icon={faRoute} className="mr-1 text-[10px]" />A
          </button>
          <button
            type="button"
            onClick={() => onSetPathEndpoint("end", selectedNode.id)}
            title="Use as Path Finder target file (B)"
            className="flex-1 px-2 py-1.5 rounded-md text-[11px] font-mono bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] cursor-pointer"
          >
            <FontAwesomeIcon icon={faRoute} className="mr-1 text-[10px]" />B
          </button>
        </div>
      </div>

      {isFocusedHere && (
        <div className="flex items-center justify-between pt-1 text-[11px] font-mono text-[var(--text-secondary)]">
          <label>
            Direction
            <select
              className="block bg-[var(--bg-raised)] p-1"
              value={filter.focusDirection}
              onChange={(e) => {
                const focusDirection = e.target.value as GraphFilterState["focusDirection"];
                onUpdateFilter((prev) => ({ ...prev, focusDirection }));
              }}
            >
              <option value="both">Both</option>
              <option value="incoming">Incoming</option>
              <option value="outgoing">Outgoing</option>
            </select>
          </label>
          <span>Hops</span>
          <div className="flex gap-1">
            {[1, 2, 3].map((d) => (
              <button
                key={d}
                aria-pressed={filter.focusDepth === d}
                aria-label={d + " hops"}
                type="button"
                onClick={() => onUpdateFilter((prev) => ({ ...prev, focusDepth: d }))}
                className={`px-2 py-0.5 rounded border cursor-pointer ${
                  filter.focusDepth === d
                    ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] border-[var(--accent-primary)]"
                    : "bg-[var(--bg-raised)] border-[var(--border-subtle)]"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
