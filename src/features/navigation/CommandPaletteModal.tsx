import { indexedFiles } from "@/core/graph/indexedFiles";
import { Dialog } from "@/shared/ui/overlays/Dialog";
import { Input } from "@/shared/ui/controls/Input";
import { Notification } from "@/shared/ui/feedback/Notification";
import { ScrollArea } from "@/shared/ui/layout/ScrollArea";
import { Button } from "@/shared/ui/controls/Button";
import { matches, type Command } from "../commands/registry";
import { useDialogFocus } from "@/shared/hooks/useDialogFocus";
import React, { useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconButton } from "@/shared/ui/controls/IconButton";
import { usePaletteViewport } from "./usePaletteViewport";
import "./palette.css";
import { faSearch, faXmark } from "@fortawesome/free-solid-svg-icons";
import type { FileNode } from "../../core/contracts/types";

/* ============================================================================
 * 1. KEYBOARD COMMAND PALETTE (Ctrl+K / Cmd+K)
 * ========================================================================== */
interface CommandPaletteModalProps {
  commands: readonly Command[];
  open: boolean;
  onClose: () => void;
  nodes?: FileNode[];
  onSelectFile?: (id: string) => void;
}
export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  open,
  commands: actions,
  onClose,
  nodes = [],
  onSelectFile,
}) => {
  const { ref: dialogRef, dismiss } = useDialogFocus(open, onClose);
  usePaletteViewport(dialogRef, open);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const filteredActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) => matches(a, q));
  }, [actions, query]);

  const filteredFiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return open ? indexedFiles(nodes, q) : [];
  }, [nodes, query, open]);

  if (!open) return null;

  return (
    <Dialog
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
        const items = Array.from(
          event.currentTarget.querySelectorAll<HTMLElement>(
            "input,.palette-results button",
          ),
        );
        const i = items.indexOf(event.target as HTMLElement);
        if (i < 0) return;
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          items[
            (i + (event.key === "ArrowUp" ? -1 : 1) + items.length) %
              items.length
          ]?.focus();
        }
        if (i === 0 && event.key === "Enter") {
          event.preventDefault();
          items[1]?.click();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="palette fixed inset-0 z-50 bg-black/60 flex items-start justify-center pt-16 px-4"
      onClick={dismiss}
    >
      <div
        className="palette-panel w-full max-w-xl rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="palette-bar px-3.5 py-2.5 border-b border-[var(--border-default)] flex items-center gap-2.5">
          <FontAwesomeIcon
            icon={faSearch}
            className="text-[var(--accent-primary)] text-xs"
          />
          <Input
            type="text"
            data-initial-focus
            maxLength={256}
            aria-label="Search commands and files"
            aria-describedby="palette-help"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              nodes.length ? "File, symbol or command" : "Find a command"
            }
            className="min-w-0 flex-1 bg-transparent text-xs font-mono text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <IconButton
            className="palette-dismiss"
            aria-label="Close command palette"
            onClick={dismiss}
          >
            <FontAwesomeIcon icon={faXmark} />
          </IconButton>
          <span className="keyboard-help font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-raised)] text-[var(--text-muted)]">
            ESC
          </span>
        </div>

        <p
          id="palette-help"
          className="px-3 py-2 text-xs text-[var(--text-secondary)]"
        >
          <span className="touch-help">
            Tap a result to open it. Type / for commands.
          </span>
          <span className="keyboard-help">
            Up and Down choose. Enter runs the first match or focused result.
            Escape closes. Type / to see shortcuts.{" "}
            {nodes.length > 0 ? "Up to 25 files." : ""}
          </span>
        </p>
        {!filteredActions.length && !filteredFiles.length && (
          <Notification as="p" role="status" className="p-3">
            No matches. Try a file path or command.
          </Notification>
        )}
        <ScrollArea className="palette-results max-h-[min(24rem,55dvh)] overflow-y-auto divide-y divide-[var(--border-subtle)] text-xs">
          {filteredActions.length > 0 && (
            <div className="p-2 space-y-0.5">
              <div className="px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Available commands
              </div>
              {filteredActions.map((act) => (
                <Button
                  key={act.id}
                  type="button"
                  onClick={() => {
                    act.run();
                    onClose();
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded hover:bg-[var(--accent-primary-soft)] hover:text-[var(--accent-primary)] text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <span>
                    {act.id === "help" ? (
                      <>
                        <span className="keyboard-help">{act.label}</span>
                        <span className="touch-help">
                          Touch navigation help
                        </span>
                      </>
                    ) : (
                      act.label
                    )}
                  </span>{" "}
                  {act.alias && (
                    <kbd className="float-right text-[var(--text-secondary)]">
                      {act.alias}
                    </kbd>
                  )}
                </Button>
              ))}
            </div>
          )}

          {filteredFiles.length > 0 && (
            <div className="p-2 space-y-0.5">
              <div className="px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Files ({filteredFiles.length})
              </div>
              {filteredFiles.map((file) => (
                <Button
                  key={file.id}
                  type="button"
                  onClick={() => {
                    onSelectFile?.(file.id);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded hover:bg-[var(--bg-hover)] text-left cursor-pointer"
                >
                  <span className="palette-path font-mono text-[11px] text-[var(--text-primary)] truncate">
                    {file.path}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--text-muted)] shrink-0 ml-2">
                    in:{file.metrics.fanIn} out:{file.metrics.fanOut}
                  </span>
                </Button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>
    </Dialog>
  );
};

/* ============================================================================
 * 2. MULTI-FORMAT EXPORT & SNAPSHOT DIALOG
 * ========================================================================== */
