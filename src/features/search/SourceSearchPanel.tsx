import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheckSquare, faSquare } from "@fortawesome/free-solid-svg-icons";
import type { ProjectGraph } from "@/core/contracts/types";

interface SourceSearchPanelProps {
  sourceQuery: string;
  setSourceQuery: React.Dispatch<React.SetStateAction<string>>;
  caseSensitive: boolean;
  setCaseSensitive: React.Dispatch<React.SetStateAction<boolean>>;
  graph: ProjectGraph;
  fullTextHits: { fileId: string; line: number; preview: string }[];
  onSelectNode: (nodeId: string) => void;
  onOpenSourceAtLine: (fileId: string, line?: number | undefined) => void;
}

export function SourceSearchPanel({
  sourceQuery,
  setSourceQuery,
  caseSensitive,
  setCaseSensitive,
  graph,
  fullTextHits,
  onSelectNode,
  onOpenSourceAtLine,
}: SourceSearchPanelProps) {
  return (
    <div className="flex-1 overflow-y-auto p-3 space-y-3">
      <div className="space-y-2">
        <label
          htmlFor="full-source-search"
          className="block font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]"
        >
          Local Source Code Search
        </label>
        <input
          id="full-source-search"
          type="search"
          value={sourceQuery}
          onChange={(e) => setSourceQuery(e.target.value)}
          placeholder="Search code across all files..."
          className="w-full px-3 py-1.5 rounded-md text-xs font-mono bg-[var(--bg-canvas)] border border-[var(--border-default)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
        />
        <button
          type="button"
          role="checkbox"
          aria-checked={caseSensitive}
          onClick={() => setCaseSensitive((c) => !c)}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-secondary)] cursor-pointer"
        >
          <FontAwesomeIcon
            icon={caseSensitive ? faCheckSquare : faSquare}
            className="text-[var(--accent-primary)]"
          />
          Match case (`Aa`)
        </button>
      </div>

      {sourceQuery.trim().length < 2 ? (
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
          Enter at least 2 characters to search across {Object.keys(graph.sourceContents).length}{" "}
          in-memory text files. Click any line match to highlight in the safe source viewer.
        </p>
      ) : fullTextHits.length === 0 ? (
        <p className="text-xs text-[var(--text-secondary)]">
          No matches found for <code className="font-mono">"{sourceQuery}"</code>.
        </p>
      ) : (
        <div className="space-y-1.5">
          <div className="font-mono text-[10px] text-[var(--text-muted)]">
            Showing {fullTextHits.length} {fullTextHits.length === 120 ? "(max cap) " : ""}
            matches
          </div>
          {fullTextHits.map((hit, idx) => (
            <button
              key={`${hit.fileId}:${hit.line}:${idx}`}
              type="button"
              onClick={() => {
                onSelectNode(hit.fileId);
                onOpenSourceAtLine(hit.fileId, hit.line);
              }}
              className="w-full text-left p-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-raised)]/60 hover:border-[var(--accent-primary)] transition-colors space-y-1 cursor-pointer"
            >
              <div className="flex items-center justify-between font-mono text-[10px] text-[var(--accent-primary)]">
                <span className="truncate">{hit.fileId}</span>
                <span className="shrink-0 ml-1">:{hit.line}</span>
              </div>
              <div className="font-mono text-[11px] text-[var(--text-secondary)] truncate">
                {hit.preview}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
