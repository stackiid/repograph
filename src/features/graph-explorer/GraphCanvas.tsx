import { LockedCards } from "./LockedCards";
import { MapLayer, type Picker } from "./scale/MapLayer";
import { useWindow } from "./scale/useWindow";
import { MIN_ZOOM } from "./scale/camera";
import { reserveLanes } from "@/core/graph/layouts/wiring";
import { snapToLane } from "@/core/graph/routing/placement";

import { Routing, useRoutes } from "./motion/useRoutes";
import { SignalEdge } from "./motion/SignalEdge";
import { useReplay } from "./motion/useReplay";
import { useSoftDrag } from "./motion/useSoftDrag";
import "./motion/graphite.css";
import { SurfaceTools, type Surface } from "./SurfaceTools";
import { useFileTrace } from "./useFileTrace";
import { SourcePane } from "../source-viewer/SourcePane";
import type { ProjectGraph } from "@/core/contracts/types";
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
import { carryLayout } from "@/core/graph/layouts/stable";
import React, {
  useRef,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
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
} from "@fortawesome/free-solid-svg-icons";
import type {
  FileNode,
  LayoutMode,
  RelationshipEdge,
} from "../../core/contracts/types";
import type { ShortestPathResult } from "../../core/graph/pathFinder";
import {
  computeGraphLayout,
  type NodePosition,
} from "../../core/graph/layoutEngine";

import {
  useReducedMotion,
  type MotionPreference,
} from "../../shared/hooks/useMotion";
import {
  describeNode,
  FileGraphNode,
  type FileGraphNodeData,
} from "./FileGraphNode";
import {
  DirectoryClusterNode,
  type DirectoryClusterNodeData,
} from "./DirectoryClusterNode";

const EDGE_TYPES = {
  returnLink: ReturnEdge,
  default: SignalEdge,
  smoothstep: SignalEdge,
  straight: SignalEdge,
};
const NODE_TYPES = {
  fileNode: FileGraphNode,
  clusterBox: DirectoryClusterNode,
};

interface GraphCanvasProps {
  showEvidence?: () => void;
  valuesOnly?: boolean;
  pocket: boolean;

  graph: ProjectGraph;
  full: boolean;
  toggleScreen: () => void;
  marks: Map<string, string>;
  timeKey: import("@/core/contracts/analysis").AnalysisTimings;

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
  pocket,
  showEvidence,
  valuesOnly,
  graph,
  full,
  toggleScreen,
  timeKey,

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
  const large = visibleNodes.length >= 200 || visibleEdges.length >= 500;
  const picker = React.useRef<Picker>(null);
  const viewport = useWindow(large);
  const [mapOverride, setMapOverride] = useState<boolean>();
  const showMinimap = mapOverride ?? (!policy.cull && window.innerWidth > 700);
  const pinned = useMemo(() => new Set(pins), [pins]);
  const [viewRepresentation, setViewRepresentation] =
    useState<Surface>("canvas");
  const [manualOffsets, setManualOffsets] = useState<
    Record<string, NodePosition>
  >({});
  const [layoutResetKey, setLayoutResetKey] = useState(0);

  const reduced = useReducedMotion(motionPref);

  const spacing = { normal: 1, wide: 1.22, large: 1.5 }[appearance.spacing];
  const layoutSample = useMemo(
    () =>
      measure(() =>
        reserveLanes(
          computeGraphLayout(visibleNodes, visibleEdges, layoutMode, spacing),
          layoutMode,
          spacing,
        ),
      ),
    [
      visibleNodes,
      visibleEdges,
      layoutMode,
      appearance.spacing,
      layoutResetKey,
    ],
  );
  useLayoutSample(timeKey, layoutSample);
  const laneKey = [graph.id, layoutMode, spacing, layoutResetKey].join("|");
  const anchor = useRef<{
    key: string;
    epoch: typeof timeKey;
    layout: typeof layoutSample.value;
  } | null>(null);
  const computedLayout = useMemo(() => {
    const before = anchor.current;
    if (
      before?.key === laneKey &&
      before.epoch !== timeKey &&
      graph.sourceKind === "local-folder"
    )
      return carryLayout(
        before.layout,
        layoutSample.value,
        manualOffsets,
        spacing,
      );
    return layoutSample.value;
  }, [layoutSample, laneKey, timeKey]);
  useEffect(() => {
    anchor.current = { layout: computedLayout, key: laneKey, epoch: timeKey };
    setManualOffsets((old) =>
      computedLayout.keepCamera
        ? Object.fromEntries(
            Object.entries(old).filter(([id]) => computedLayout.positions[id]),
          )
        : {},
    );
  }, [computedLayout, laneKey, timeKey]);
  useEffect(() => {
    if (focusRequestCounter)
      setViewRepresentation((mode) =>
        mode === "source" ? "source" : "canvas",
      );
  }, [focusRequestCounter]);
  const camera = useGraphViewport(
    computedLayout,
    manualOffsets,
    selectedNodeId,
    focusRequestCounter,
    viewRepresentation === "canvas" && visibleNodes.length > 0,
    reduced,
    large,
    pocket,
  );
  const onMap = viewRepresentation === "canvas";
  const { panel, playing, replay, stop } = useReplay(
    computedLayout,
    onMap && !reduced,
    large,
  );
  const pointerPreview = useFileTrace(view);
  const [held, hold] = useState<string | null>(null);
  useEffect(() => hold(null), [computedLayout, nodesDraggable, onMap]);
  const preview = playing ? null : (held ?? pointerPreview);
  const highlight = preview ?? selectedNodeId;
  // Neighbor lookup relative to preview or pinned selection
  const neighborLookup = useMemo(() => {
    const incoming = new Set<string>();
    const outgoing = new Set<string>();
    const connectedEdges = new Set<string>();

    if (highlight) {
      for (const e of visibleEdges) {
        if (e.source === highlight) {
          outgoing.add(e.target);
          connectedEdges.add(e.id);
        }
        if (e.target === highlight) {
          incoming.add(e.source);
          connectedEdges.add(e.id);
        }
      }
    }
    return { incoming, outgoing, connectedEdges };
  }, [highlight, visibleEdges]);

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
    Boolean(highlight) ||
    Boolean(selectedEdgeId) ||
    Boolean(activePathResult?.found && activePathResult.nodeIds.length > 0);

  const selectedEdgeObj = useMemo(
    () => visibleEdges.find((e) => e.id === selectedEdgeId) ?? null,
    [visibleEdges, selectedEdgeId],
  );

  const rfNodes: Node[] = useMemo(() => {
    if (viewport.overview) return [];
    const clusterNodes: Node[] = computedLayout.clusters
      .filter((c) => viewport.contains(c, c.width, c.height))
      .map((cluster) => ({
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

    const fileNodes: Node[] = visibleNodes
      .filter((f) =>
        viewport.contains(
          manualOffsets[f.id] ?? computedLayout.positions[f.id],
        ),
      )
      .map((file) => {
        const basePos = computedLayout.positions[file.id] ?? { x: 0, y: 0 };
        const pos = manualOffsets[file.id] ?? basePos;
        const isSelected = file.id === selectedNodeId;
        const inOut =
          neighborLookup.incoming.has(file.id) &&
          neighborLookup.outgoing.has(file.id)
            ? "both"
            : neighborLookup.outgoing.has(file.id)
              ? "outgoing"
              : neighborLookup.incoming.has(file.id)
                ? "incoming"
                : null;
        const stepIdx = pathStepByNode.get(file.id) ?? null;
        const onSelectedEdge =
          selectedEdgeObj &&
          (selectedEdgeObj.source === file.id ||
            selectedEdgeObj.target === file.id);

        const isRelevant =
          file.id === highlight ||
          isSelected ||
          inOut !== null ||
          stepIdx !== null ||
          Boolean(onSelectedEdge);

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
          zIndex: isSelected ? 32 : 30,
          position: pos,
          draggable: nodesDraggable,
          className: marks.has(file.id) ? "rg-overlay-mark" : undefined,
          ariaLabel: describeNode(data).description,
          data,
          // A new highlight changes the node data, not the handle geometry. Keep
          // measured bounds so React Flow need not unregister and measure every
          // visible card on each hover. The first DOM measurement refines the hint.
          measured: reactFlow.getInternalNode(file.id)?.measured ?? {
            width: 236,
            height: policy.compact ? 54 : 95,
          },
        };
      });

    return [...clusterNodes, ...fileNodes];
  }, [
    computedLayout,
    viewport,
    reactFlow,
    view,
    policy.compact,
    appearance.style,
    marks,
    pinned,
    visibleNodes,
    manualOffsets,
    selectedNodeId,
    neighborLookup,
    highlight,
    pathStepByNode,
    selectedEdgeObj,
    nodesDraggable,
    hasHighlightContext,
  ]);

  const rfEdges = useMemo(
    () =>
      large
        ? []
        : buildEdges(
            view,
            highlight,
            selectedEdgeId,
            pathEdgeSet,
            hasHighlightContext,
            reduced || !onMap,
            policy.labels,
            appearance.edge,
            computedLayout.positions,
          ),
    [
      view,
      large,
      highlight,
      selectedEdgeId,
      pathEdgeSet,
      hasHighlightContext,
      reduced,
      onMap,
      policy.labels,
      appearance.edge,
      computedLayout,
    ],
  );
  const handleNodeDragStop = useCallback(
    (node: Node) => {
      setManualOffsets((prev) => ({
        ...prev,
        [node.id]: large
          ? snapToLane(
              node.id,
              node.position,
              computedLayout.positions,
              prev,
              spacing,
              layoutMode,
            )
          : node.position,
      }));
    },
    [large, computedLayout, spacing, layoutMode],
  );

  const locked =
    large && !nodesDraggable && computedLayout.clusters.length === 0;
  const interactive = useMemo(() => (locked ? [] : rfNodes), [locked, rfNodes]);
  const { dragging, ...movement } = useSoftDrag(
    interactive,
    rfEdges,
    computedLayout,
    nodesDraggable,
    reduced,
    handleNodeDragStop,
  );
  const routes = useRoutes(
    computedLayout.positions,
    manualOffsets,
    policy.compact,
    dragging ? movement.nodes : null,
    visibleEdges,
    large,
  );
  const focus = useMemo(
    () => ({
      node: highlight,
      edge: selectedEdgeId,
      path: pathEdgeSet,
      neighbors: neighborLookup.connectedEdges,
      relevant: new Set([
        ...neighborLookup.incoming,
        ...neighborLookup.outgoing,
        ...pathStepByNode.keys(),
        ...(selectedEdgeObj
          ? [selectedEdgeObj.source, selectedEdgeObj.target]
          : []),
      ]),
    }),
    [
      highlight,
      selectedEdgeId,
      pathEdgeSet,
      neighborLookup,
      pathStepByNode,
      selectedEdgeObj,
    ],
  );
  const runSequence = (automatic = false) =>
    replay(
      rfNodes,
      rfEdges,
      selectedNodeId ??
        visibleNodes.find((n) => n.metrics.isEntryCandidate)?.id,
      automatic,
    );
  if (visibleNodes.length === 0) {
    return (
      <div className="h-full w-full flex items-center justify-center p-8 bg-[var(--bg-canvas)]">
        <div className="max-w-md text-center rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 space-y-3">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--status-warning)]">
            No Matching Graph Nodes
          </p>
          <p className="text-sm text-[var(--text-secondary)]">
            Current search query or active filters hid all files in this
            workspace. Canonical analysis data is unchanged.
          </p>
          <Button
            variant="primary"
            type="button"
            onClick={onResetFilters}
            className="px-4 py-2 rounded-md text-xs font-semibold bg-[var(--accent-primary)] text-[var(--on-accent)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
          >
            Reset Active Filters
          </Button>
          {full && <Button onClick={toggleScreen}>Exit full screen</Button>}
        </div>
      </div>
    );
  }

  return (
    <div
      className="workspace-surface"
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
      <SurfaceTools
        mode={viewRepresentation}
        change={setViewRepresentation}
        full={full}
        toggle={toggleScreen}
        actions={[
          {
            label: "Fit visible graph",
            run: camera.fit,
          },
          ...(selectedNodeId
            ? [{ label: "Center selection", run: fitSelection }]
            : []),
          {
            label: nodesDraggable ? "Lock positions" : "Unlock positions",
            run: () => setNodesDraggable((v) => !v),
          },
          {
            label: "Reset positions",
            run: () => setLayoutResetKey((v) => v + 1),
          },
          {
            label: showMinimap ? "Hide minimap" : "Show minimap",
            run: () => setMapOverride(!showMinimap),
          },
        ]}
      >
        <Button
          type="button"
          onClick={camera.fit}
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
          <span className="hidden xl:inline">
            {nodesDraggable ? "Drag On" : "Locked"}
          </span>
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
      </SurfaceTools>
      {(selectedEdgeId || valuesOnly) && showEvidence && (
        <div className="rg-why-strip flex justify-center gap-2 items-center text-xs">
          {valuesOnly && <span>Value links</span>}
          <Button onClick={showEvidence}>
            {selectedEdgeId ? "Why this link?" : "Link filters"}
          </Button>
        </div>
      )}
      <div className="surface-body">
        {viewRepresentation === "table" && (
          <GraphTable
            pocket={pocket}
            selectedEdgeId={selectedEdgeId}
            marks={marks}
            visibleNodes={view.files}
            visibleEdges={view.links}
            openLink={openLink}
            path={pathStepByNode}
            pinned={pinned}
            onSelectNode={onSelectNode}
            selectedNodeId={selectedNodeId}
          />
        )}
        {viewRepresentation === "source" && (
          <SourcePane
            graph={graph}
            key={selectedNodeId}
            selected={selectedNodeId}
            close={() => {
              setViewRepresentation("canvas");
              requestAnimationFrame(() =>
                document
                  .querySelector<HTMLButtonElement>(
                    '.surface-switch [aria-label="Source"]',
                  )
                  ?.focus(),
              );
            }}
          />
        )}
        <div
          className="surface-graph"
          ref={panel}
          data-playing={playing || undefined}
          data-moving={dragging || undefined}
          data-entrance={(!reduced && visibleNodes.length < 100) || undefined}
          onPointerDownCapture={(e) => {
            if (playing && !(e.target as Element).closest(".graph-replay"))
              stop();
          }}
          onWheelCapture={() => {
            if (playing) stop();
          }}
          onFocusCapture={(e) => {
            if (playing && !(e.target as Element).closest(".graph-replay"))
              stop();
          }}
          inert={viewRepresentation !== "canvas"}
          data-preview={preview || undefined}
        >
          {preview && (
            <div className="trace-summary">
              {preview.split("/").pop()} · Uses {neighborLookup.outgoing.size} ·
              Used by {neighborLookup.incoming.size}
            </div>
          )}
          <Routing.Provider value={routes.compute}>
            <ReactFlow
              elevateEdgesOnSelect={false}
              {...movement}
              selectNodesOnDrag={false}
              onNodeDragStart={(event, node) => {
                hold(node.id);
                movement.onNodeDragStart(event, node);
              }}
              onNodeDragStop={(event, node) => {
                hold(null);
                movement.onNodeDragStop(event, node);
              }}
              edges={rfEdges}
              nodeTypes={NODE_TYPES}
              edgeTypes={EDGE_TYPES}
              onEdgesChange={(changes) => {
                for (const change of changes)
                  if (change.type === "select" && change.selected)
                    onSelectEdge(change.id);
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
              onPaneClick={(event) => {
                if (large) {
                  const p = reactFlow.screenToFlowPosition({
                    x: event.clientX,
                    y: event.clientY,
                  });
                  const hit = picker.current?.at(p.x, p.y);
                  if (hit?.file) {
                    const pos =
                      manualOffsets[hit.file] ??
                      computedLayout.positions[hit.file];
                    onSelectNode(hit.file);
                    camera.locate(pos);
                    return;
                  }
                  if (hit?.edge) {
                    onSelectEdge(hit.edge);
                    return;
                  }
                }
                onSelectNode(null);
                onSelectEdge(null);
              }}
              minZoom={large ? MIN_ZOOM : 0.055}
              maxZoom={2.2}
              onlyRenderVisibleElements={
                !large &&
                ((policy.cull && view.groups.size === 0) ||
                  visibleNodes.length >= 100)
              }
              proOptions={{ hideAttribution: true }}
            >
              {locked && !viewport.overview && (
                <LockedCards nodes={rfNodes} select={onSelectNode} />
              )}
              {!viewport.overview && (
                <Background
                  variant={BackgroundVariant.Dots}
                  gap={20}
                  size={1.25}
                  color="var(--grid-dot)"
                />
              )}
              {large && onMap && (
                <MapLayer
                  inputs={[
                    routes.cards,
                    visibleNodes,
                    routes.paths,
                    visibleEdges,
                    appearance,
                  ]}
                  box={camera.box}
                  focus={focus}
                  overviewMode={viewport.overview}
                  picker={picker}
                  playing={playing}
                  reduced={reduced}
                  waiting={false}
                  minimap={showMinimap}
                />
              )}
              <ViewportTools
                fit={camera.fit}
                large={large}
                reduced={reduced}
                playing={playing}
                replay={() => runSequence()}
              />
              {!large && showMinimap && (
                <MiniMap
                  position="bottom-right"
                  pannable
                  zoomable
                  nodeColor={(n) => {
                    if (n.type === "clusterBox") return "transparent";
                    const d = n.data as unknown as
                      | FileGraphNodeData
                      | undefined;
                    if (d?.isSelected) return "var(--action)";
                    if (d?.file?.metrics.inCycle) return "var(--warning)";
                    return "var(--connector)";
                  }}
                  maskColor="color-mix(in srgb, var(--paper) 62%, transparent)"
                />
              )}
            </ReactFlow>
          </Routing.Provider>
        </div>
      </div>
    </div>
  );
};

export const GraphCanvas: React.FC<GraphCanvasProps> = (props) => (
  <ReactFlowProvider>
    <GraphCanvasInner {...props} />
  </ReactFlowProvider>
);
