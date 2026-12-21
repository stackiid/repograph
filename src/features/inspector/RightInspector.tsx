import { Button } from "@/shared/ui/controls/Button";
import { maskText } from "@/core/security/secretScanner";
import { FrameworkFindings } from "@/features/frameworks/FrameworkFindings";
import { ParserCoverage } from "./ParserCoverage";
import { EdgeInspector } from "@/features/inspector/EdgeInspector";
import { FileActions } from "@/features/inspector/FileActions";
import { FileMetrics } from "@/features/inspector/FileMetrics";
import { ProjectOverview } from "@/features/inspector/ProjectOverview";
import React, { useMemo } from "react";
import type { GraphFilterState, ProjectGraph } from "../../core/contracts/types";
import { computeNeighborhood } from "../../core/graph/pathFinder";
import { CATEGORY_VISUAL_META, RELATIONSHIP_VISUAL_META } from "../../shared/ui/IconMeta";

interface RightInspectorProps {
  graph: ProjectGraph;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  filter: GraphFilterState;
  onSelectNode: (nodeId: string | null) => void;
  onSelectEdge: (edgeId: string | null) => void;
  onCenterSelectedNode: () => void;
  onUpdateFilter: (updater: (prev: GraphFilterState) => GraphFilterState) => void;
  onOpenSourceAtLine: (fileId: string, line?: number) => void;
  onSetPathEndpoint: (role: "start" | "end", fileId: string) => void;
}

export const RightInspector: React.FC<RightInspectorProps> = ({
  graph,
  selectedNodeId,
  selectedEdgeId,
  filter,
  onSelectNode,
  onSelectEdge,
  onCenterSelectedNode,
  onUpdateFilter,
  onOpenSourceAtLine,
  onSetPathEndpoint,
}) => {
  const nodeMap = useMemo(() => new Map(graph.nodes.map((n) => [n.id, n])), [graph.nodes]);

  const selectedNode = selectedNodeId ? (nodeMap.get(selectedNodeId) ?? null) : null;
  const selectedEdge = useMemo(
    () => (selectedEdgeId ? (graph.edges.find((e) => e.id === selectedEdgeId) ?? null) : null),
    [graph.edges, selectedEdgeId],
  );

  const nodeConnections = useMemo(() => {
    if (!selectedNode) {
      return {
        outgoingEdges: [],
        incomingEdges: [],
        fileUnresolved: [],
        blastRadiusCount: 0,
      };
    }
    const outgoingEdges = graph.edges.filter((e) => e.source === selectedNode.id);
    const incomingEdges = graph.edges.filter((e) => e.target === selectedNode.id);
    const fileUnresolved = graph.unresolvedImports.filter(
      (u) => u.sourceFileId === selectedNode.id,
    );
    const reverseImpact = computeNeighborhood(selectedNode.id, graph.edges, 8, "incoming");
    return {
      outgoingEdges,
      incomingEdges,
      fileUnresolved,
      blastRadiusCount: Math.max(0, reverseImpact.nodeIds.size - 1),
    };
  }, [selectedNode, graph.edges, graph.unresolvedImports]);

  // 1. SELECTED EDGE EVIDENCE INSPECTOR
  if (selectedEdge) {
    const srcNode = nodeMap.get(selectedEdge.source);
    const tgtNode = nodeMap.get(selectedEdge.target);

    return (
      <EdgeInspector
        onSelectEdge={onSelectEdge}
        onSelectNode={onSelectNode}
        selectedEdge={selectedEdge}
        srcNode={srcNode}
        tgtNode={tgtNode}
        onOpenSourceAtLine={onOpenSourceAtLine}
      />
    );
  }

  // 2. SELECTED FILE NODE INSPECTOR
  if (selectedNode) {
    const catMeta = CATEGORY_VISUAL_META[selectedNode.category];
    const isFocusedHere = filter.focusNodeId === selectedNode.id;
    const hasSource = Object.prototype.hasOwnProperty.call(graph.sourceContents, selectedNode.id);

    return (
      <aside
        aria-label="Selected module inspector"
        className="h-full flex flex-col bg-[var(--bg-surface)] border-l border-[var(--border-default)] overflow-y-auto divide-y divide-[var(--border-subtle)]"
      >
        {/* Header & Primary Node Actions */}
        <FileActions
          catMeta={catMeta}
          selectedNode={selectedNode}
          onSelectNode={onSelectNode}
          hasSource={hasSource}
          onOpenSourceAtLine={onOpenSourceAtLine}
          onCenterSelectedNode={onCenterSelectedNode}
          onUpdateFilter={onUpdateFilter}
          isFocusedHere={isFocusedHere}
          onSetPathEndpoint={onSetPathEndpoint}
          filter={filter}
        />

        {/* Coupling & Impact Metrics */}
        <ParserCoverage file={selectedNode} />
        <FrameworkFindings file={selectedNode} available={hasSource} onOpen={onOpenSourceAtLine} />
        <FileMetrics
          selectedNode={selectedNode}
          nodeConnections={nodeConnections}
          onSelectNode={onSelectNode}
        />

        {/* Outgoing Local Dependencies */}
        <div className="p-4 space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Direct Local Imports ({nodeConnections.outgoingEdges.length})
          </div>
          {nodeConnections.outgoingEdges.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Does not import other local files in this repository.
            </p>
          ) : (
            <div className="space-y-1.5">
              {nodeConnections.outgoingEdges.map((edge) => (
                <div
                  key={edge.id}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-raised)]/55 p-2 space-y-1"
                >
                  <Button
                    type="button"
                    onClick={() => onSelectNode(edge.target)}
                    className="w-full text-left font-mono text-[11px] font-medium text-[var(--accent-primary)] hover:underline truncate cursor-pointer"
                  >
                    {edge.target}
                  </Button>
                  <div className="flex flex-wrap gap-1">
                    {edge.evidence.map((ev) => (
                      <Button
                        key={ev.statementId}
                        type="button"
                        onClick={() => onOpenSourceAtLine(selectedNode.id, ev.line)}
                        title={maskText(ev.codeSnippet)}
                        className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
                      >
                        {RELATIONSHIP_VISUAL_META[ev.kind]?.shortCode ?? ev.kind} :L{ev.line}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Incoming Local Dependents */}
        <div className="p-4 space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Imported By Dependents ({nodeConnections.incomingEdges.length})
          </div>
          {nodeConnections.incomingEdges.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              No local files statically import this module.
            </p>
          ) : (
            <div className="space-y-1.5">
              {nodeConnections.incomingEdges.map((edge) => (
                <div
                  key={edge.id}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-raised)]/55 p-2 space-y-1"
                >
                  <Button
                    type="button"
                    onClick={() => onSelectNode(edge.source)}
                    className="w-full text-left font-mono text-[11px] font-medium text-[var(--accent-secondary)] hover:underline truncate cursor-pointer"
                  >
                    {edge.source}
                  </Button>
                  <div className="flex flex-wrap gap-1">
                    {edge.evidence.map((ev) => (
                      <Button
                        key={ev.statementId}
                        type="button"
                        onClick={() => onOpenSourceAtLine(edge.source, ev.line)}
                        title={maskText(ev.codeSnippet)}
                        className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-secondary)] cursor-pointer"
                      >
                        {RELATIONSHIP_VISUAL_META[ev.kind]?.shortCode ?? ev.kind} :L{ev.line}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* External & Unresolved Specifiers in Selected File */}
        {nodeConnections.fileUnresolved.length > 0 && (
          <div className="p-4 space-y-2">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              External & Unresolved ({nodeConnections.fileUnresolved.length})
            </div>
            <div className="space-y-1">
              {nodeConnections.fileUnresolved.map((u) => (
                <Button
                  key={u.id}
                  type="button"
                  onClick={() => onOpenSourceAtLine(selectedNode.id, u.line)}
                  className="block w-full space-y-1 break-words px-2 py-1 rounded bg-[var(--bg-raised)]/50 hover:bg-[var(--bg-hover)] text-left cursor-pointer"
                >
                  <span className="block font-mono text-xs">
                    {u.specifier} · L{u.line}:{u.column}
                  </span>
                  <span className="block text-xs text-[var(--text-secondary)]">
                    {u.kind} · {u.confidence} · {u.resolutionMethod ?? u.reason}
                  </span>
                  <span className="block text-xs text-[var(--text-muted)]">{u.explanation}</span>
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Indexed Symbols & Routes */}
        {(selectedNode.symbols.length > 0 || selectedNode.routesDetected.length > 0) && (
          <div className="p-4 space-y-2">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              Symbol Index ({selectedNode.symbols.length})
            </div>
            {selectedNode.routesDetected.length > 0 && (
              <div className="flex flex-wrap gap-1 pb-1">
                {selectedNode.routesDetected.map((r) => (
                  <span
                    key={r}
                    className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--status-success-soft)] text-[var(--status-success)]"
                  >
                    route: {r}
                  </span>
                ))}
              </div>
            )}
            <div className="space-y-1">
              {selectedNode.symbols.map((sym) => (
                <Button
                  key={sym.id}
                  type="button"
                  onClick={() => onOpenSourceAtLine(selectedNode.id, sym.line)}
                  className="w-full flex items-center justify-between gap-2 px-2 py-1 rounded hover:bg-[var(--bg-hover)] text-left cursor-pointer"
                >
                  <span className="font-mono text-[11px] text-[var(--text-primary)] truncate">
                    {sym.name}
                    {sym.exported && (
                      <span className="ml-1.5 text-[9px] text-[var(--accent-primary)]">export</span>
                    )}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--text-muted)] shrink-0">
                    {sym.kind} :L{sym.line}
                  </span>
                </Button>
              ))}
            </div>
          </div>
        )}
      </aside>
    );
  }

  // 3. DEFAULT WORKSPACE ARCHITECTURE SUMMARY WHEN NO NODE/EDGE SELECTED
  const entryNodes = graph.nodes.filter((n) => n.metrics.isEntryCandidate).slice(0, 6);

  return <ProjectOverview graph={graph} entryNodes={entryNodes} onSelectNode={onSelectNode} />;
};
