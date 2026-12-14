import { useDialogFocus } from "@/shared/hooks/useDialogFocus";
import React, { useEffect, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCode, faTimes } from "@fortawesome/free-solid-svg-icons";
import type { FileNode } from "../../core/contracts/types";

interface SourceViewerModalProps {
  file: FileNode | null;
  sourceText: string | undefined;
  highlightedLine: number | null;
  onClose: () => void;
  onJumpToLine: (line: number) => void;
}

const MAX_RENDERED_LINES = 4000;

export const SourceViewerModal: React.FC<SourceViewerModalProps> = ({
  file,
  sourceText,
  highlightedLine,
  onClose,
  onJumpToLine,
}) => {
  const dialogRef = useDialogFocus(!!file, onClose);
  const activeLineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (highlightedLine && activeLineRef.current) {
      activeLineRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [highlightedLine, file?.id]);

  if (!file) return null;

  const rawLines = sourceText ? sourceText.split(/\r\n|[\n\r\u2028\u2029]/) : [];
  const truncated = rawLines.length > MAX_RENDERED_LINES;
  const visibleLines = truncated ? rawLines.slice(0, MAX_RENDERED_LINES) : rawLines;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Read-only source preview for ${file.path}`}
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[86vh] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-[var(--border-default)] bg-[var(--bg-raised)] flex items-center justify-between gap-3">
          <div className="min-w-0 flex items-center gap-2.5">
            <FontAwesomeIcon icon={faCode} className="text-[var(--accent-primary)] text-xs" />
            <span className="font-mono text-xs font-semibold text-[var(--text-primary)] truncate">
              {file.path}
            </span>
            <span className="hidden sm:inline-block font-mono text-[10px] px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
              Read-Only Escaped Text
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close source preview"
            className="w-7 h-7 rounded bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center cursor-pointer"
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        {/* Symbol Quick Outline Bar */}
        {file.symbols.length > 0 && (
          <div className="px-4 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center gap-1.5 overflow-x-auto">
            <span className="font-mono text-[10px] text-[var(--text-muted)] shrink-0 mr-1">
              Symbols:
            </span>
            {file.symbols.map((sym) => (
              <button
                key={sym.id}
                type="button"
                onClick={() => onJumpToLine(sym.line)}
                className={`font-mono text-[10px] px-2 py-0.5 rounded border shrink-0 cursor-pointer ${
                  highlightedLine === sym.line
                    ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] border-[var(--accent-primary)]"
                    : "bg-[var(--bg-raised)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                }`}
              >
                {sym.name} :L{sym.line}
              </button>
            ))}
          </div>
        )}

        {/* Source Content Body */}
        <div className="flex-1 overflow-auto bg-[var(--bg-canvas)] font-mono text-xs">
          {sourceText === undefined ? (
            <div className="p-8 text-center text-[var(--text-secondary)] space-y-2">
              <p>Source text is not available for this snapshot or skipped file.</p>
              <p className="text-[11px] text-[var(--text-muted)]">
                Re-import the original .ZIP archive or enable &quot;Include source text&quot; when
                saving snapshots.
              </p>
            </div>
          ) : (
            <div className="py-2">
              {visibleLines.map((lineText, idx) => {
                const lineNum = idx + 1;
                const isTarget = highlightedLine === lineNum;
                return (
                  <div
                    key={lineNum}
                    ref={isTarget ? activeLineRef : undefined}
                    onClick={() => onJumpToLine(lineNum)}
                    className={`flex items-start px-3 py-0.5 cursor-pointer ${
                      isTarget
                        ? "bg-[var(--accent-primary-soft)] border-l-2 border-[var(--accent-primary)]"
                        : "hover:bg-[var(--bg-raised)]/40 border-l-2 border-transparent"
                    }`}
                  >
                    <span className="w-12 shrink-0 select-none text-right pr-4 text-[11px] text-[var(--text-muted)]">
                      {lineNum}
                    </span>
                    <pre className="whitespace-pre text-[var(--text-primary)] leading-5">
                      {lineText || " "}
                    </pre>
                  </div>
                );
              })}

              {truncated && (
                <div className="p-4 text-center text-[11px] text-[var(--status-warning)] border-t border-[var(--border-subtle)]">
                  Preview truncated at {MAX_RENDERED_LINES} lines (total {rawLines.length} lines) to
                  keep the browser responsive.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
