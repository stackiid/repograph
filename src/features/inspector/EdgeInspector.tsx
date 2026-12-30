import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { Explanation } from "../trust/Explanation";
import { IconButton } from "@/shared/ui/controls/IconButton";
import { Button } from "@/shared/ui/controls/Button";
import { maskText } from "@/core/security/secretScanner";
import { evidenceStates } from "@/core/analysis/evidence";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faExternalLinkAlt,
  faSyncAlt,
  faTimes,
} from "@fortawesome/free-solid-svg-icons";
import { RELATIONSHIP_VISUAL_META } from "@/shared/ui/IconMeta";
import type { RelationshipEdge } from "@/core/contracts/types";
import type { FileNode } from "@/core/contracts/types";

interface EdgeInspectorProps {
  onSelectEdge: (edgeId: string | null) => void;
  onSelectNode: (nodeId: string | null) => void;
  selectedEdge: RelationshipEdge;
  available?: boolean;
  srcNode: FileNode | undefined;
  tgtNode: FileNode | undefined;
  onOpenSourceAtLine: (fileId: string, line?: number | undefined) => void;
}

export function EdgeInspector({
  onSelectEdge,
  onSelectNode,
  selectedEdge,
  available,
  srcNode,
  tgtNode,
  onOpenSourceAtLine,
}: EdgeInspectorProps) {
  return (
    <aside
      aria-label="Relationship evidence inspector"
      className="h-full flex flex-col bg-[var(--bg-surface)] border-l border-[var(--border-default)] overflow-y-auto"
    >
      <div className="p-4 border-b border-[var(--border-default)] space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent-primary)]">
            Relationship Evidence
          </span>
          <IconButton
            type="button"
            onClick={() => onSelectEdge(null)}
            aria-label="Clear edge selection"
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 cursor-pointer"
          >
            <FontAwesomeIcon icon={faTimes} />
          </IconButton>
        </div>

        <div className="space-y-1.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3">
          <Button
            type="button"
            onClick={() => onSelectNode(selectedEdge.source)}
            className="block w-full text-left font-mono text-xs text-[var(--text-primary)] hover:text-[var(--accent-primary)] truncate cursor-pointer"
          >
            {srcNode?.path ?? selectedEdge.source}
          </Button>
          <div className="flex items-center gap-2 font-mono text-[10px] text-[var(--accent-primary)]">
            <FontAwesomeIcon icon={faArrowRight} />
            <span>depends on ({selectedEdge.confidence})</span>
          </div>
          <Button
            type="button"
            onClick={() => onSelectNode(selectedEdge.target)}
            className="block w-full text-left font-mono text-xs text-[var(--text-primary)] hover:text-[var(--accent-secondary)] truncate cursor-pointer"
          >
            {tgtNode?.path ?? selectedEdge.target}
          </Button>
        </div>

        <Disclosure className="text-xs">
          <summary className="cursor-pointer py-2 font-semibold">Why this link?</summary>
          <Explanation edge={selectedEdge} available={!!available} open={onOpenSourceAtLine} />
        </Disclosure>
        {selectedEdge.inCycle && (
          <div className="rounded-md bg-[var(--status-warning-soft)] border border-[var(--status-warning)]/40 px-2.5 py-1.5 text-[11px] font-mono text-[var(--status-warning)] flex items-center gap-1.5">
            <FontAwesomeIcon icon={faSyncAlt} />
            Edge participates in a circular loop
          </div>
        )}
      </div>

      <div className="p-4 space-y-3">
        <h3 className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          Detected Source Statements ({selectedEdge.evidence.length})
        </h3>

        {selectedEdge.evidence.map((ev) => {
          const meta = RELATIONSHIP_VISUAL_META[ev.kind];
          return (
            <div
              key={ev.statementId}
              className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-raised)]/65 p-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
                  {meta?.label ?? ev.kind}
                </span>
                <Button
                  type="button"
                  onClick={() => onOpenSourceAtLine(selectedEdge.source, ev.line)}
                  className="font-mono text-[11px] text-[var(--accent-secondary)] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>
                    Line {ev.line}, column {ev.column}
                  </span>
                  <FontAwesomeIcon icon={faExternalLinkAlt} className="text-[9px]" />
                </Button>
              </div>

              {ev.codeSnippet && (
                <pre className="font-mono text-[11px] text-[var(--text-primary)] bg-[var(--bg-canvas)] p-2 rounded border border-[var(--border-subtle)] overflow-x-auto">
                  {maskText(ev.codeSnippet)}
                </pre>
              )}

              <div className="text-[11px] text-[var(--text-muted)] space-y-0.5">
                <div>
                  {ev.role ?? "unknown"} · {ev.confidence} · {evidenceStates[ev.confidence]}
                  <br />
                  Resolution method: <code className="font-mono">{ev.resolutionMethod}</code>
                </div>
                <div>{ev.explanation}</div>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
