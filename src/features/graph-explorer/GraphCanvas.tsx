import { ViewportTools } from "./ViewportTools";
import { Button } from "@/shared/ui/controls/Button";
import { IconButton } from "@/shared/ui/controls/IconButton";
import { useGraphViewport } from "./useGraphViewport";
import { ReturnEdge } from "./ReturnEdge";
import { renderPolicy } from "./renderPolicy";
import { buildEdges } from "./buildEdges";
import type { Appearance } from "../settings/appearance";
import type { GraphView } from "@/core/graph/grouping";
import { measure } from "@/core/performance/session";
import { useLayoutSample } from "../performance/useLayoutSample";
import { GraphTable } from "@/features/graph-explorer/GraphTable";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Background,
  BackgroundVariant,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Node,
} from "@xyflow/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCompressArrowsAlt,
  faCrosshairs,
  faHandPaper,
  faLock,
  faMap,
  faRedo,
  faTable,
  faProjectDiagram,
} from "@fortawesome/free-solid-svg-icons";
import type { FileNode, LayoutMode, RelationshipEdge } from "../../core/contracts/types";
import type { ShortestPathResult } from "../../core/graph/pathFinder";
import { computeGraphLayout, type NodePosition } from "../../core/graph/layoutEngine";

import { useReducedMotion, type MotionPreference } from "../../shared/hooks/useMotion";
import { describeNode, FileGraphNode, type FileGraphNodeData } from "./FileGraphNode";
import { DirectoryClusterNode, type DirectoryClusterNodeData } from "./DirectoryClusterNode";

const EDGE_TYPES = { returnLink: ReturnEdge };
const NODE_TYPES = {
  fileNode: FileGraphNode,
  clusterBox: DirectoryClusterNode,
};

interface GraphCanvasProps {
  marks: Map<string, string>;
  timeKey: import("@/core/contracts/analysis").AnalysisTimings;
  strict: boolean;
  view: GraphView;
  appearance: Appearance;
  pins: string[];
  openLink: (id: string) => void;
  fitSelection: () => void;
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
  timeKey,
  strict,
  marks,
  visibleNodes,
  view,
  appearance,
  pins,
  openLink,
  fitSelection,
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
  const policy = renderPolicy(view.files.length, view.links.length, appearance);
  const [mapOverride, setMapOverride] = useState<boolean>();
  const showMinimap = mapOverride ?? (!policy.cull && window.innerWidth > 700);
  const pinned = useMemo(() => new Set(pins), [pins]);
  const [viewRepresentation, setViewRepresentation] = useState<"canvas" | "table">("canvas");
  const [manualOffsets, setManualOffsets] = useState<Record<string, NodePosition>>({});
  const [layoutResetKey, setLayoutResetKey] = useState(0);

  const reduced = useReducedMotion(motionPref);

  const layoutSample = useMemo(
    () =>
      measure(() =>
        computeGraphLayout(
          visibleNodes,
          visibleEdges,
          layoutMode,
          { normal: 1, wide: 1.22, large: 1.5 }[appearance.spacing],
        ),
      ),
    [visibleNodes, visibleEdges, layoutMode, appearance.spacing, layoutResetKey],
  );
  useLayoutSample(timeKey, layoutSample);
  const computedLayout = layoutSample.value;
  useEffect(() => setManualOffsets({}), [computedLayout]);
  useEffect(() => {
    if (focusRequestCounter) setViewRepresentation("canvas");
  }, [focusRequestCounter]);
  useGraphViewport(
    computedLayout,
    manualOffsets,
    selectedNodeId,
    focusRequestCounter,
    viewRepresentation === "canvas" && visibleNodes.length > 0,
    reduced,
  );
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
      id: `/cluster:${cluster.directory}`,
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

      const data: FileGraphNodeData = {
        file,
        isSelected,
        neighborRole: inOut,
        pathStepIndex: stepIdx,
        isDimmed: hasHighlightContext && !isRelevant,
        compact: policy.compact,
        outline: appearance.style === "outline",
        pinned: pinned.has(file.id),
        badge: marks.get(file.id),
        internal: view.groups.get(file.id)?.internal.length,
      };
      return {
        id: file.id,
        type: "fileNode",
        position: pos,
        draggable: nodesDraggable,
        className: marks.has(file.id) ? "rg-overlay-mark" : undefined,
        ariaLabel: describeNode(data).description,
        data,
        initialWidth: 236,
        initialHeight: policy.compact ? 50 : 94,
      };
    });

    return [...clusterNodes, ...fileNodes];
  }, [
    computedLayout,
    view,
    policy.compact,
    appearance.style,
    marks,
    pinned,
    visibleNodes,
    manualOffsets,
    selectedNodeId,
    neighborLookup,
    pathStepByNode,
    selectedEdgeObj,
    nodesDraggable,
    hasHighlightContext,
  ]);

  const rfEdges = useMemo(
    () =>
      buildEdges(
        view,
        selectedNodeId,
        selectedEdgeId,
        pathEdgeSet,
        hasHighlightContext,
        reduced,
        policy.labels,
        appearance.edge,
        computedLayout.positions,
      ),
    [
      view,
      selectedNodeId,
      selectedEdgeId,
      pathEdgeSet,
      hasHighlightContext,
      reduced,
      policy.labels,
      appearance.edge,
      computedLayout,
    ],
  );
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
          <Button
            variant="primary"
            type="button"
            onClick={onResetFilters}
            className="px-4 py-2 rounded-md text-xs font-semibold bg-[var(--accent-primary)] text-[var(--on-accent)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
          >
            Reset Active Filters
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative h-full w-full bg-[var(--bg-canvas)]"
      onKeyDownCapture={(e) => {
        // Keep Enter on the current graph item when its action moves focus to a dialog.
        if (
          (e.key === "Enter" || e.key === " ") &&
          e.target instanceof Element &&
          e.target.matches(".react-flow__edge,.react-flow__node")
        )
          e.preventDefault();
      }}
    >
      {/* Top-Right Floating Canvas Controls */}
      <div
        role="toolbar"
        aria-label="Graph canvas controls"
        className="absolute top-2 right-2 max-w-[calc(100%-16px)] z-20 flex flex-wrap items-center gap-1.5 bg-[var(--bg-surface)]/95 backdrop-blur-sm border border-[var(--border-default)] rounded-lg p-1 shadow-md"
      >
        <Button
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
        </Button>

        {viewRepresentation === "canvas" && (
          <>
            <Button
              type="button"
              onClick={() => reactFlow.fitView({ padding: 0.16, duration: reduced ? 0 : 240 })}
              title="Fit visible graph to viewport"
              aria-label="Fit visible graph to viewport"
              className="px-2 py-1 rounded text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] flex items-center gap-1.5 cursor-pointer"
            >
              <FontAwesomeIcon icon={faCompressArrowsAlt} />
              <span className="hidden xl:inline">Fit</span>
            </Button>

            {selectedNodeId && (
              <Button
                type="button"
                onClick={fitSelection}
                title="Center viewport on selected node"
                aria-label="Center viewport on selected node"
                className="px-2 py-1 rounded text-xs font-mono text-[var(--accent-primary)] hover:bg-[var(--bg-hover)] flex items-center gap-1.5 cursor-pointer"
              >
                <FontAwesomeIcon icon={faCrosshairs} />
                <span className="hidden xl:inline">Center</span>
              </Button>
            )}

            <Button
              type="button"
              onClick={() => setNodesDraggable((d) => !d)}
              title={
                nodesDraggable
                  ? "Nodes are unlocked for manual dragging"
                  : "Node positions locked to prevent accidental drag while clicking"
              }
              aria-label="Allow dragging graph nodes"
              aria-pressed={nodesDraggable}
              className={`px-2 py-1 rounded text-xs font-mono flex items-center gap-1.5 cursor-pointer ${
                nodesDraggable
                  ? "bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              }`}
            >
              <FontAwesomeIcon icon={nodesDraggable ? faHandPaper : faLock} />
              <span className="hidden xl:inline">{nodesDraggable ? "Drag On" : "Locked"}</span>
            </Button>

            <IconButton
              type="button"
              onClick={() => setLayoutResetKey((k) => k + 1)}
              title="Reset layout positions"
              aria-label="Reset layout positions"
              className="px-2 py-1 rounded text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
            >
              <FontAwesomeIcon icon={faRedo} />
            </IconButton>

            <IconButton
              type="button"
              onClick={() => setMapOverride(!showMinimap)}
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
            </IconButton>
          </>
        )}
      </div>

      {viewRepresentation === "table" ? (
        <GraphTable
          marks={marks}
          visibleNodes={view.files}
          visibleEdges={view.links}
          openLink={openLink}
          path={pathStepByNode}
          pinned={pinned}
          onSelectNode={onSelectNode}
          selectedNodeId={selectedNodeId}
        />
      ) : (
        <ReactFlow
          nodes={rfNodes}
          edges={rfEdges}
          nodeTypes={NODE_TYPES}
          edgeTypes={EDGE_TYPES}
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
          minZoom={0.055}
          maxZoom={2.2}
          onlyRenderVisibleElements={
            (policy.cull && view.groups.size === 0) || visibleNodes.length >= 100
          }
          proOptions={{ hideAttribution: strict }}
        >
          {strict && (
            <div
              className="react-flow__attribution react-flow__panel bottom right"
              style={{ pointerEvents: "none" }}
            >
              React Flow
            </div>
          )}
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1.25}
            color="var(--grid-dot)"
          />
          <ViewportTools reduced={reduced} />
          {showMinimap && (
            <MiniMap
              position="bottom-right"
              pannable
              zoomable
              nodeColor={(n) => {
                if (n.type === "clusterBox") return "transparent";
                const d = n.data as unknown as FileGraphNodeData | undefined;
                if (d?.isSelected) return "var(--action)";
                if (d?.file?.metrics.inCycle) return "var(--warning)";
                return "var(--connector)";
              }}
              maskColor="color-mix(in srgb, var(--paper) 62%, transparent)"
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
