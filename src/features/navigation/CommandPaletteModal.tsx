import { layouts } from "@/core/graph/layoutEngine";
import { useDialogFocus } from "@/shared/hooks/useDialogFocus";
import React, { useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";
import type { FileNode, LayoutMode } from "../../core/contracts/types";

/* ============================================================================
 * 1. KEYBOARD COMMAND PALETTE (Ctrl+K / Cmd+K)
 * ========================================================================== */
interface CommandPaletteModalProps {
  commands: { id: string; label: string; run: () => void }[];
  open: boolean;
  onClose: () => void;
  nodes: FileNode[];
  onSelectFile: (fileId: string) => void;
  onSetLayout: (mode: LayoutMode) => void;
  onToggleTheme: () => void;
  onOpenExport: () => void;
  onResetFilters: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  open,
  commands,
  onClose,
  nodes,
  onSelectFile,
  onSetLayout,
  onToggleTheme,
  onOpenExport,
  onResetFilters,
}) => {
  const dialogRef = useDialogFocus(open, onClose);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const actions = useMemo(
    () => [
      ...commands,
      ...(Object.keys(layouts) as LayoutMode[]).map((k) => ({
        id: "layout-" + k,
        label: "Switch layout to " + layouts[k],
        run: () => onSetLayout(k),
      })),
      {
        id: "act-theme",
        label: "Toggle Dark / Light Color Theme",
        run: onToggleTheme,
      },
      {
        id: "act-export",
        label: "Export Graph (JSON, SVG, Mermaid, CSV, Markdown)",
        run: onOpenExport,
      },
      {
        id: "act-reset",
        label: "Reset Active Graph Filters & Focus",
        run: onResetFilters,
      },
    ],
    [commands, onSetLayout, onToggleTheme, onOpenExport, onResetFilters],
  );

  const filteredActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) => a.label.toLowerCase().includes(q));
  }, [actions, query]);

  const filteredFiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? nodes.filter(
          (n) =>
            n.path.toLowerCase().includes(q) ||
            n.symbols.some((s) => s.name.toLowerCase().includes(q)),
        )
      : nodes;
    return list.slice(0, 25);
  }, [nodes, query]);

  if (!open) return null;

  return (
    <div
      ref={dialogRef}
      onKeyDown={(event) => {
        if (
          event.nativeEvent.isComposing ||
          event.ctrlKey ||
          event.altKey ||
          event.metaKey ||
          event.shiftKey
        )
          return;
        const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("input,button"));
        const i = items.indexOf(event.target as HTMLElement);
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          items[(i + (event.key === "ArrowUp" ? -1 : 1) + items.length) % items.length]?.focus();
        }
        if (i === 0 && event.key === "Enter") {
          event.preventDefault();
          items[1]?.click();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center pt-16 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-3.5 py-2.5 border-b border-[var(--border-default)] flex items-center gap-2.5">
          <FontAwesomeIcon icon={faSearch} className="text-[var(--accent-primary)] text-xs" />
          <input
            type="text"
            data-initial-focus
            maxLength={256}
            aria-label="Search commands and files"
            aria-describedby="palette-help"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to file, symbol, or run workspace command..."
            className="min-w-0 flex-1 bg-transparent text-xs font-mono text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-raised)] text-[var(--text-muted)]">
            ESC
          </span>
        </div>

        <p id="palette-help" className="px-3 py-2 text-xs text-[var(--text-secondary)]">
          Up and Down choose. Enter runs the first match or focused result. Escape closes. Up to 25
          files.
        </p>
        {!filteredActions.length && !filteredFiles.length && (
          <p role="status" className="p-3">
            No matches. Try a file path or command.
          </p>
        )}
        <div className="max-h-[min(24rem,55dvh)] overflow-y-auto divide-y divide-[var(--border-subtle)] text-xs">
          {filteredActions.length > 0 && (
            <div className="p-2 space-y-0.5">
              <div className="px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Workspace Actions
              </div>
              {filteredActions.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => {
                    act.run();
                    onClose();
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded hover:bg-[var(--accent-primary-soft)] hover:text-[var(--accent-primary)] text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  {act.label}
                </button>
              ))}
            </div>
          )}

          <div className="p-2 space-y-0.5">
            <div className="px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              Files ({filteredFiles.length})
            </div>
            {filteredFiles.map((file) => (
              <button
                key={file.id}
                type="button"
                onClick={() => {
                  onSelectFile(file.id);
                  onClose();
                }}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded hover:bg-[var(--bg-hover)] text-left cursor-pointer"
              >
                <span className="font-mono text-[11px] text-[var(--text-primary)] truncate">
                  {file.path}
                </span>
                <span className="font-mono text-[10px] text-[var(--text-muted)] shrink-0 ml-2">
                  in:{file.metrics.fanIn} out:{file.metrics.fanOut}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. MULTI-FORMAT EXPORT & SNAPSHOT DIALOG
 * ========================================================================== */
