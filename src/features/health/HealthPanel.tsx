import { ScrollArea } from "@/shared/ui/layout/ScrollArea";
import { Button } from "@/shared/ui/controls/Button";
import { maskText } from "@/core/security/secretScanner";
import { AnalysisDiagnostics } from "./AnalysisDiagnostics";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faExclamationCircle, faKey, faSyncAlt } from "@fortawesome/free-solid-svg-icons";
import type { GraphFilterState, ProjectGraph } from "@/core/contracts/types";
import type { UnresolvedImportRecord } from "@/core/contracts/types";

interface HealthPanelProps {
  openArchitecture: () => void;
  graph: ProjectGraph;
  onUpdateFilter: (updater: (prev: GraphFilterState) => GraphFilterState) => void;
  filter: GraphFilterState;
  onSelectNode: (nodeId: string) => void;
  unresolvedLocalList: UnresolvedImportRecord[];
  onOpenSourceAtLine: (fileId: string, line?: number | undefined) => void;
}

export function HealthPanel({
  openArchitecture,
  graph,
  onUpdateFilter,
  filter,
  onSelectNode,
  unresolvedLocalList,
  onOpenSourceAtLine,
}: HealthPanelProps) {
  return (
    <ScrollArea className="flex-1 overflow-y-auto divide-y divide-[var(--border-subtle)] text-xs">
      <div className="p-3">
        <Button
          className="w-full py-2 border border-[var(--border-strong)] rounded bg-[var(--bg-raised)] text-xs font-semibold"
          onClick={openArchitecture}
        >
          Open dashboard and rules →
        </Button>
      </div>
      <AnalysisDiagnostics items={graph.diagnostics} />
      {/* Circular Dependencies */}
      <div className="p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--status-warning)] flex items-center gap-1.5">
            <FontAwesomeIcon icon={faSyncAlt} />
            Circular Dependencies ({graph.cycles.length})
          </span>
          {graph.cycles.length > 0 && (
            <Button
              type="button"
              onClick={() => onUpdateFilter((p) => ({ ...p, onlyCycles: !p.onlyCycles }))}
              className="font-mono text-[10px] text-[var(--accent-primary)] hover:underline cursor-pointer"
            >
              {filter.onlyCycles ? "Show all" : "Isolate in graph"}
            </Button>
          )}
        </div>

        {graph.cycles.length === 0 ? (
          <p className="text-[11px] text-[var(--text-muted)]">
            Zero strongly connected import loops detected across analyzed files.
          </p>
        ) : (
          graph.cycles.map((cyc) => (
            <div
              key={cyc.id}
              className="rounded-lg border border-[var(--status-warning)]/35 bg-[var(--status-warning-soft)] p-2.5 space-y-1.5"
            >
              <div className="font-mono text-[11px] font-semibold text-[var(--status-warning)]">
                {cyc.id.toUpperCase()} ({cyc.nodeIds.length} modules)
              </div>
              <div className="space-y-1">
                {cyc.cyclePath.map((nodeId, idx) => (
                  <Button
                    key={`${cyc.id}-${nodeId}-${idx}`}
                    type="button"
                    onClick={() => onSelectNode(nodeId)}
                    className="block w-full text-left font-mono text-[11px] text-[var(--text-primary)] hover:text-[var(--accent-primary)] truncate cursor-pointer"
                  >
                    {idx > 0 ? "-> " : ""}
                    {nodeId}
                  </Button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Unresolved Local Specifiers */}
      <div className="p-3 space-y-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
          <FontAwesomeIcon icon={faExclamationCircle} className="text-[var(--status-error)]" />
          Unresolved Local Imports ({unresolvedLocalList.length})
        </span>

        {unresolvedLocalList.length === 0 ? (
          <p className="text-[11px] text-[var(--text-muted)]">
            All non-package local import statements resolved to archive files.
          </p>
        ) : (
          <div className="space-y-1.5">
            {unresolvedLocalList.slice(0, 30).map((u) => (
              <Button
                key={u.id}
                type="button"
                onClick={() => {
                  onSelectNode(u.sourceFileId);
                  onOpenSourceAtLine(u.sourceFileId, u.line);
                }}
                className="w-full text-left rounded-md border border-[var(--border-subtle)] bg-[var(--bg-raised)]/70 hover:border-[var(--status-error)] p-2 space-y-0.5 cursor-pointer"
              >
                <div className="flex items-center justify-between font-mono text-[10px] text-[var(--status-error)]">
                  <span className="truncate">{u.sourceFileId}</span>
                  <span>
                    L{u.line}:{u.column}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-[var(--text-primary)] truncate">
                  {u.specifier}
                </div>
                <div className="text-[10px] text-[var(--text-muted)]">
                  {u.confidence} · {u.resolutionMethod ?? u.reason} · {u.explanation}
                </div>
              </Button>
            ))}
          </div>
        )}
      </div>

      {/* Secret Pattern Candidates */}
      <div className="p-3 space-y-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
          <FontAwesomeIcon icon={faKey} className="text-[var(--status-warning)]" />
          Secret Pattern Candidates ({graph.secretFindings.length})
        </span>
        {graph.optionsUsed.scanSecretPatterns && (
          <p>
            Local patterns can miss secrets or flag examples. Review originals before sharing.
            Results are limited to 500 per project and 64 per line.
          </p>
        )}
        {graph.secretFindings.length === 0 ? (
          <p className="text-[11px] text-[var(--text-muted)]">
            {graph.optionsUsed.scanSecretPatterns
              ? "No matching credential prefixes in scanned files. Other secrets may still be present."
              : "Secret pattern scanning was disabled for this analysis."}
          </p>
        ) : (
          graph.secretFindings.map((sec) => (
            <Button
              key={sec.id}
              type="button"
              onClick={() => {
                onSelectNode(sec.filePath);
                onOpenSourceAtLine(sec.filePath, sec.line);
              }}
              className="w-full text-left rounded-md border border-[var(--status-warning)]/40 bg-[var(--bg-raised)] p-2 space-y-0.5 cursor-pointer"
            >
              <div className="flex justify-between font-mono text-[10px] text-[var(--status-warning)]">
                <span className="truncate">{sec.filePath}</span>
                <span>L{sec.line}</span>
              </div>
              <div className="font-mono text-[11px] text-[var(--text-primary)]">
                {maskText(sec.ruleName)} · {sec.maskedPreview}
              </div>
            </Button>
          ))
        )}
      </div>

      {/* Top Hub Modules */}
      <div className="p-3 space-y-2">
        <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          Highest Centrality Hubs
        </div>
        {[...graph.nodes]
          .sort((a, b) => b.metrics.centralityScore - a.metrics.centralityScore)
          .slice(0, 6)
          .map((hub) => (
            <Button
              key={hub.id}
              type="button"
              onClick={() => onSelectNode(hub.id)}
              className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded hover:bg-[var(--bg-hover)] text-left cursor-pointer"
            >
              <span className="font-mono text-[11px] text-[var(--text-primary)] truncate">
                {hub.path}
              </span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-raised)] text-[var(--accent-primary)] shrink-0">
                degree {hub.metrics.fanIn + hub.metrics.fanOut}
              </span>
            </Button>
          ))}
      </div>
    </ScrollArea>
  );
}
