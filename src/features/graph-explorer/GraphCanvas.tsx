import { GraphLegend } from "@/features/graph-explorer/GraphLegend";
import { GraphTable } from "@/features/graph-explorer/GraphTable";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCompressArrowsAlt,
  faCrosshairs,
  faHandPaper,
  faInfoCircle,
  faLock,
  faMap,
  faRedo,
  faTable,
  faProjectDiagram,
} from "@fortawesome/free-solid-svg-icons";
import type { FileNode, LayoutMode, RelationshipEdge } from "../../core/contracts/types";
import type { ShortestPathResult } from "../../core/graph/pathFinder";
import { computeGraphLayout, type NodePosition } from "../../core/graph/layoutEngine";
import { RELATIONSHIP_VISUAL_META } from "../../shared/ui/IconMeta";
import { shouldReduceMotion, type MotionPreference } from "../../shared/hooks/useMotion";
import { FileGraphNode, type FileGraphNodeData } from "./FileGraphNode";
import { DirectoryClusterNode, type DirectoryClusterNodeData } from "./DirectoryClusterNode";

const NODE_TYPES = {
  fileNode: FileGraphNode,
  clusterBox: DirectoryClusterNode,
};

interface GraphCanvasProps {
  visibleNodes: FileNode[];
  visibleEdges: RelationshipEdge[];
  layoutMode: LayoutMode;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  activePathResult: ShortestPathResult | null;
  focusRequestCounter: number;
  motionPref: MotionPreference;
  onSelectNode: (nodeId: string | null) => void;
  onSelectEdge: (edgeId: string | null) => void;
  onResetFilters: () => void;
}

const GraphCanvasInner: React.FC<GraphCanvasProps> = ({
  visibleNodes,
  visibleEdges,
  layoutMode,
  selectedNodeId,
  selectedEdgeId,
  activePathResult,
  focusRequestCounter,
  motionPref,
  onSelectNode,
  onSelectEdge,
  onResetFilters,
}) => {
  const reactFlow = useReactFlow();
  const [nodesDraggable, setNodesDraggable] = useState(false);
  const [showMinimap, setShowMinimap] = useState(true);
  const [showLegend, setShowLegend] = useState(false);
  const [viewRepresentation, setViewRepresentation] = useState<"canvas" | "table">("canvas");
  const [manualOffsets, setManualOffsets] = useState<Record<string, NodePosition>>({});
  const [layoutResetKey, setLayoutResetKey] = useState(0);

  const reduced = shouldReduceMotion(motionPref);

  const computedLayout = useMemo(() => {
    setManualOffsets({});
    return computeGraphLayout(visibleNodes, visibleEdges, layoutMode);
  }, [visibleNodes, visibleEdges, layoutMode, layoutResetKey]);

  // Fit viewport smoothly whenever layout mode or visible graph size changes meaningfully
  useEffect(() => {
    if (visibleNodes.length === 0 || viewRepresentation !== "canvas") return;
    const timer = setTimeout(() => {
      reactFlow.fitView({
        padding: 0.16,
        duration: reduced ? 0 : 260,
      });
    }, 35);
    return () => clearTimeout(timer);
  }, [layoutMode, visibleNodes.length, layoutResetKey, viewRepresentation, reactFlow, reduced]);

  // Center on selected node when requested explicitly from Inspector / Command Palette
  useEffect(() => {
    if (!selectedNodeId || focusRequestCounter === 0 || viewRepresentation !== "canvas") return;
    const pos = manualOffsets[selectedNodeId] ?? computedLayout.positions[selectedNodeId];
    if (pos) {
      reactFlow.setCenter(pos.x + 118, pos.y + 38, {
        zoom: 1.05,
        duration: reduced ? 0 : 280,
      });
    }
  }, [
    focusRequestCounter,
    selectedNodeId,
    computedLayout,
    manualOffsets,
    reactFlow,
    reduced,
    viewRepresentation,
  ]);

  // Neighbor lookup relative to selected node
  const neighborLookup = useMemo(() => {
    const incoming = new Set<string>();
    const outgoing = new Set<string>();
    const connectedEdges = new Set<string>();

    if (selectedNodeId) {
      for (const e of visibleEdges) {
        if (e.source === selectedNodeId) {
          outgoing.add(e.target);
          connectedEdges.add(e.id);
        }
        if (e.target === selectedNodeId) {
          incoming.add(e.source);
          connectedEdges.add(e.id);
        }
      }
    }
    return { incoming, outgoing, connectedEdges };
  }, [selectedNodeId, visibleEdges]);

  const pathStepByNode = useMemo(() => {
    const map = new Map<string, number>();
    if (activePathResult?.found) {
      activePathResult.nodeIds.forEach((id, idx) => map.set(id, idx + 1));
    }
    return map;
  }, [activePathResult]);

  const pathEdgeSet = useMemo(() => {
    return new Set(activePathResult?.found ? activePathResult.edgeIds : []);
  }, [activePathResult]);

  const hasHighlightContext =
    Boolean(selectedNodeId) ||
    Boolean(selectedEdgeId) ||
    Boolean(activePathResult?.found && activePathResult.nodeIds.length > 0);

  const selectedEdgeObj = useMemo(
    () => visibleEdges.find((e) => e.id === selectedEdgeId) ?? null,
    [visibleEdges, selectedEdgeId],
  );

  const rfNodes: Node[] = useMemo(() => {
    const clusterNodes: Node[] = computedLayout.clusters.map((cluster) => ({
      id: `cluster:${cluster.directory}`,
      type: "clusterBox",
      position: { x: cluster.x, y: cluster.y },
      data: {
        directory: cluster.directory,
        width: cluster.width,
        height: cluster.height,
        nodeCount: cluster.nodeCount,
      } satisfies DirectoryClusterNodeData,
      selectable: false,
      draggable: false,
      focusable: false,
      zIndex: -1,
    }));

    const fileNodes: Node[] = visibleNodes.map((file) => {
      const basePos = computedLayout.positions[file.id] ?? { x: 0, y: 0 };
      const pos = manualOffsets[file.id] ?? basePos;
      const isSelected = file.id === selectedNodeId;
      const inOut =
        neighborLookup.incoming.has(file.id) && neighborLookup.outgoing.has(file.id)
          ? "both"
          : neighborLookup.outgoing.has(file.id)
            ? "outgoing"
            : neighborLookup.incoming.has(file.id)
              ? "incoming"
              : null;
      const stepIdx = pathStepByNode.get(file.id) ?? null;
      const onSelectedEdge =
        selectedEdgeObj &&
        (selectedEdgeObj.source === file.id || selectedEdgeObj.target === file.id);

      const isRelevant =
        isSelected || inOut !== null || stepIdx !== null || Boolean(onSelectedEdge);

      return {
        id: file.id,
        type: "fileNode",
        position: pos,
        draggable: nodesDraggable,
        ariaLabel: `${file.path}, ${file.metrics.fanIn} dependents, ${file.metrics.fanOut} imports`,
        data: {
          file,
          isSelected,
          neighborRole: inOut,
          pathStepIndex: stepIdx,
          isDimmed: hasHighlightContext && !isRelevant,
        } satisfies FileGraphNodeData,
      };
    });

    return [...clusterNodes, ...fileNodes];
  }, [
    computedLayout,
    visibleNodes,
    manualOffsets,
    selectedNodeId,
    neighborLookup,
    pathStepByNode,
    selectedEdgeObj,
    nodesDraggable,
    hasHighlightContext,
  ]);

  const rfEdges: Edge[] = useMemo(() => {
    const showEdgeLabels = visibleEdges.length <= 55;
    return visibleEdges.map((edge) => {
      const isSelected = edge.id === selectedEdgeId;
      const onPath = pathEdgeSet.has(edge.id);
      const isNeighborEdge = neighborLookup.connectedEdges.has(edge.id);
      const relMeta = RELATIONSHIP_VISUAL_META[edge.primaryKind] ?? RELATIONSHIP_VISUAL_META.import;

      let strokeColor = "var(--edge-default)";
      let strokeWidth = 1.4;
      let zIndex = 1;

      if (isSelected) {
        strokeColor = "var(--accent-primary)";
        strokeWidth = 2.6;
        zIndex = 20;
      } else if (onPath) {
        strokeColor = "var(--accent-secondary)";
        strokeWidth = 2.5;
        zIndex = 18;
      } else if (isNeighborEdge) {
        strokeColor =
          edge.source === selectedNodeId ? "var(--accent-primary)" : "var(--accent-secondary)";
        strokeWidth = 2.1;
        zIndex = 15;
      } else if (edge.inCycle) {
        strokeColor = "var(--status-warning)";
        strokeWidth = 1.9;
        zIndex = 10;
      } else if (hasHighlightContext) {
        strokeColor = "var(--edge-muted)";
        strokeWidth = 1.1;
      }

      const firstLine = edge.evidence[0]?.line;
      const labelText =
        isSelected || onPath || (showEdgeLabels && isNeighborEdge)
          ? `${relMeta.shortCode}${firstLine ? ` :${firstLine}` : ""}${
              edge.evidence.length > 1 ? ` (+${edge.evidence.length - 1})` : ""
            }`
          : undefined;

      return {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: "default",
        animated: !reduced && (onPath || isSelected),
        zIndex,
        label: labelText,
        labelStyle: {
          fill: "var(--text-primary)",
          fontFamily: "IBM Plex Mono, monospace",
          fontSize: 10,
          fontWeight: 500,
        },
        labelBgStyle: {
          fill: "var(--bg-raised)",
          stroke: "var(--border-default)",
          strokeWidth: 1,
          fillOpacity: 0.94,
        },
        labelBgPadding: [5, 3],
        labelBgBorderRadius: 4,
        style: {
          stroke: strokeColor,
          strokeWidth,
          strokeDasharray: relMeta.strokeDasharray,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 15,
          height: 15,
          color: strokeColor,
        },
      };
    });
  }, [
    visibleEdges,
    selectedEdgeId,
    pathEdgeSet,
    neighborLookup,
    selectedNodeId,
    hasHighlightContext,
    reduced,
  ]);

  const handleNodeDragStop = useCallback((_e: unknown, node: Node) => {
    setManualOffsets((prev) => ({
      ...prev,
      [node.id]: node.position,
    }));
  }, []);

  if (visibleNodes.length === 0) {
    return (
      <div className="h-full w-full flex items-center justify-center p-8 bg-[var(--bg-canvas)]">
        <div className="max-w-md text-center rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 space-y-3">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--status-warning)]">
            No Matching Graph Nodes
          </p>
          <p className="text-sm text-[var(--text-secondary)]">
            Current search query or active filters hid all files in this workspace. Canonical
            analysis data is unchanged.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="px-4 py-2 rounded-md text-xs font-semibold bg-[var(--accent-primary)] text-[#061310] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
          >
            Reset Active Filters
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full bg-[var(--bg-canvas)]">
      {/* Top-Right Floating Canvas Controls */}
      <div
        role="toolbar"
        aria-label="Graph canvas controls"
        className="absolute top-3 right-3 z-20 flex flex-wrap items-center gap-1.5 bg-[var(--bg-surface)]/95 backdrop-blur-sm border border-[var(--border-default)] rounded-lg p-1 shadow-md"
      >
        <button
          type="button"
          onClick={() => setViewRepresentation((prev) => (prev === "canvas" ? "table" : "canvas"))}
          title={
            viewRepresentation === "canvas"
              ? "Switch to accessible HTML table view"
              : "Switch back to interactive graph canvas"
          }
          className={`px-2.5 py-1 rounded text-xs font-mono flex items-center gap-1.5 cursor-pointer transition-colors ${
            viewRepresentation === "table"
              ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] border border-[var(--accent-primary)]/40"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
          }`}
        >
          <FontAwesomeIcon icon={viewRepresentation === "canvas" ? faTable : faProjectDiagram} />
          <span>{viewRepresentation === "canvas" ? "Table View" : "Graph Canvas"}</span>
        </button>

        {viewRepresentation === "canvas" && (
          <>
            <button
              type="button"
              onClick={() => reactFlow.fitView({ padding: 0.16, duration: reduced ? 0 : 240 })}
              title="Fit visible graph to viewport"
              aria-label="Fit visible graph to viewport"
              className="px-2 py-1 rounded text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] flex items-center gap-1.5 cursor-pointer"
            >
              <FontAwesomeIcon icon={faCompressArrowsAlt} />
              <span className="hidden xl:inline">Fit</span>
            </button>

            {selectedNodeId && (
              <button
                type="button"
                onClick={() => {
                  const pos =
                    manualOffsets[selectedNodeId] ?? computedLayout.positions[selectedNodeId];
                  if (pos) {
                    reactFlow.setCenter(pos.x + 118, pos.y + 38, {
                      zoom: 1.05,
                      duration: reduced ? 0 : 240,
                    });
                  }
                }}
                title="Center viewport on selected node"
                aria-label="Center viewport on selected node"
                className="px-2 py-1 rounded text-xs font-mono text-[var(--accent-primary)] hover:bg-[var(--bg-hover)] flex items-center gap-1.5 cursor-pointer"
              >
                <FontAwesomeIcon icon={faCrosshairs} />
                <span className="hidden xl:inline">Center</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setNodesDraggable((d) => !d)}
              title={
                nodesDraggable
                  ? "Nodes are unlocked for manual dragging"
                  : "Node positions locked to prevent accidental drag while clicking"
              }
              aria-pressed={nodesDraggable}
              className={`px-2 py-1 rounded text-xs font-mono flex items-center gap-1.5 cursor-pointer ${
                nodesDraggable
                  ? "bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              }`}
            >
              <FontAwesomeIcon icon={nodesDraggable ? faHandPaper : faLock} />
              <span className="hidden xl:inline">{nodesDraggable ? "Drag On" : "Locked"}</span>
            </button>

            <button
              type="button"
              onClick={() => setLayoutResetKey((k) => k + 1)}
              title="Reset layout positions"
              aria-label="Reset layout positions"
              className="px-2 py-1 rounded text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
            >
              <FontAwesomeIcon icon={faRedo} />
            </button>

            <button
              type="button"
              onClick={() => setShowMinimap((m) => !m)}
              aria-pressed={showMinimap}
              title="Toggle minimap"
              aria-label="Toggle minimap"
              className={`px-2 py-1 rounded text-xs font-mono cursor-pointer ${
                showMinimap
                  ? "text-[var(--accent-primary)] bg-[var(--accent-primary-soft)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <FontAwesomeIcon icon={faMap} />
            </button>

            <button
              type="button"
              onClick={() => setShowLegend((l) => !l)}
              aria-pressed={showLegend}
              title="Toggle graph legend & relationship semantics"
              aria-label="Toggle graph legend"
              className={`px-2 py-1 rounded text-xs font-mono flex items-center gap-1 cursor-pointer ${
                showLegend
                  ? "text-[var(--accent-primary)] bg-[var(--accent-primary-soft)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <FontAwesomeIcon icon={faInfoCircle} />
              <span className="hidden sm:inline">Legend</span>
            </button>
          </>
        )}
      </div>

      {/* Collapsible Legend & Visual Encoding Key (Phase 034) */}
      {showLegend && viewRepresentation === "canvas" && <GraphLegend />}

      {/* Accessible Structured Table View Alternative (Phase 058) */}
      {viewRepresentation === "table" ? (
        <GraphTable
          visibleNodes={visibleNodes}
          visibleEdges={visibleEdges}
          onSelectNode={onSelectNode}
          selectedNodeId={selectedNodeId}
        />
      ) : (
        <ReactFlow
          nodes={rfNodes}
          edges={rfEdges}
          nodeTypes={NODE_TYPES}
          onEdgesChange={(changes) => {
            for (const change of changes)
              if (change.type === "select" && change.selected) onSelectEdge(change.id);
          }}
          onNodesChange={(changes) => {
            for (const change of changes)
              if (
                change.type === "select" &&
                change.selected &&
                visibleNodes.some((n) => n.id === change.id)
              )
                onSelectNode(change.id);
          }}
          onNodeClick={(_event, node) => {
            if (node.type === "clusterBox") return;
            onSelectNode(node.id);
          }}
          onEdgeClick={(_event, edge) => {
            onSelectEdge(edge.id);
          }}
          onPaneClick={() => {
            onSelectNode(null);
            onSelectEdge(null);
          }}
          onNodeDragStop={handleNodeDragStop}
          minZoom={0.14}
          maxZoom={2.2}
          onlyRenderVisibleElements={visibleNodes.length > 140}
          proOptions={{ hideAttribution: false }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1.25}
            color="var(--grid-dot)"
          />
          <Controls showInteractive={false} position="bottom-left" />
          {showMinimap && (
            <MiniMap
              position="bottom-right"
              pannable
              zoomable
              nodeColor={(n) => {
                if (n.type === "clusterBox") return "transparent";
                const d = n.data as unknown as FileGraphNodeData | undefined;
                if (d?.isSelected) return "#35C6B0";
                if (d?.file?.metrics.inCycle) return "#E6B45C";
                return "#41525B";
              }}
              maskColor="rgba(11, 15, 18, 0.65)"
            />
          )}
        </ReactFlow>
      )}
    </div>
  );
};

export const GraphCanvas: React.FC<GraphCanvasProps> = (props) => (
  <ReactFlowProvider>
    <GraphCanvasInner {...props} />
  </ReactFlowProvider>
);
