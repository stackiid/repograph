import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrashAlt } from "@fortawesome/free-solid-svg-icons";
import { type SavedWorkspaceRecord } from "@/core/contracts/types";
import { formatBytes } from "@/shared/ui/IconMeta";

interface SavedProjectsProps {
  savedWorkspaces: SavedWorkspaceRecord[];
  onOpenSavedWorkspace: (record: SavedWorkspaceRecord) => void;
  onDeleteSavedWorkspace: (id: string) => void;
}

export function SavedProjects({
  savedWorkspaces,
  onOpenSavedWorkspace,
  onDeleteSavedWorkspace,
}: SavedProjectsProps) {
  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
          Saved Local Workspaces ({savedWorkspaces.length})
        </h3>
        <span className="text-[11px] font-mono text-[var(--text-muted)]">
          Stored in browser IndexedDB
        </span>
      </div>
      <div className="divide-y divide-[var(--border-subtle)]">
        {savedWorkspaces.map((item) => (
          <div
            key={item.id}
            className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-medium text-[var(--text-primary)] truncate">
                  {item.name}
                </span>
                {item.isDemo && (
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[var(--status-warning-soft)] text-[var(--status-warning)] border border-[var(--status-warning)]/30">
                    DEMO
                  </span>
                )}
              </div>
              <p className="text-[11px] font-mono text-[var(--text-muted)]">
                {item.nodeCount} files, {item.edgeCount} edges, {formatBytes(item.estimatedBytes)}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onOpenSavedWorkspace(item)}
                className="px-2.5 py-1 rounded text-xs font-medium bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-primary)] cursor-pointer"
              >
                Open
              </button>
              <button
                type="button"
                onClick={() => onDeleteSavedWorkspace(item.id)}
                aria-label={`Delete saved workspace ${item.name}`}
                title="Delete from local storage"
                className="w-7 h-7 rounded bg-[var(--bg-raised)] hover:bg-[var(--status-error-soft)] border border-[var(--border-default)] text-[var(--text-muted)] hover:text-[var(--status-error)] flex items-center justify-center cursor-pointer"
              >
                <FontAwesomeIcon icon={faTrashAlt} className="text-[11px]" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
