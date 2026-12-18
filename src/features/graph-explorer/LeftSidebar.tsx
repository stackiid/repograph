import { nextTab } from "../accessibility/tabKeys";
import { createInitialFilterState } from "./defaultFilters";
import { CodePanel } from "./panels/CodePanel";

import { groupFiles } from "@/core/graph/groupFiles";
import { ExplorerPanel } from "@/features/graph-explorer/panels/ExplorerPanel";
import { SourceSearchPanel } from "@/features/search/SourceSearchPanel";
import { PathFinderPanel } from "@/features/path-finder/PathFinderPanel";
import { HealthPanel } from "@/features/health/HealthPanel";
import React, { useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFolder, faRoute, faSearch, faWaveSquare } from "@fortawesome/free-solid-svg-icons";
import type { GraphFilterState, ProjectGraph, RelationshipKind } from "../../core/contracts/types";
import type { PathDirectionMode, ShortestPathResult } from "../../core/graph/pathFinder";

export type LeftSidebarTab = "explorer" | "search" | "paths" | "health";

interface LeftSidebarProps {
  openArchitecture: () => void;
  graph: ProjectGraph;
  activeTab: LeftSidebarTab;
  onChangeTab: (tab: LeftSidebarTab) => void;
  filter: GraphFilterState;
  onUpdateFilter: (updater: (prev: GraphFilterState) => GraphFilterState) => void;
  onResetFilters: () => void;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
  onOpenSourceAtLine: (fileId: string, line?: number) => void;
  // Path finder state
  pathStartId: string;
  pathEndId: string;
  pathMode: PathDirectionMode;
  pathResult: ShortestPathResult | null;
  onChangePathStart: (id: string) => void;
  onChangePathEnd: (id: string) => void;
  onChangePathMode: (mode: PathDirectionMode) => void;
  onClearPath: () => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  graph,
  openArchitecture,
  activeTab,
  onChangeTab,
  filter,
  onUpdateFilter,
  onResetFilters,
  selectedNodeId,
  onSelectNode,
  onOpenSourceAtLine,
  pathStartId,
  pathEndId,
  pathMode,
  pathResult,
  onChangePathStart,
  onChangePathEnd,
  onChangePathMode,
  onClearPath,
}) => {
  const [expandedDirs, setExpandedDirs] = useState<Record<string, boolean>>({});
  const [sourceQuery, setSourceQuery] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(false);

  // Distinct extensions with file counts
  const extensionsSummary = useMemo(() => {
    const counts = new Map<string, number>();
    for (const n of graph.nodes) {
      const ext = n.extension || "(none)";
      counts.set(ext, (counts.get(ext) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [graph.nodes]);

  // Relationship evidence counts per kind across repository
  const kindCounts = useMemo(() => {
    const counts: Record<RelationshipKind, number> = {
      import: 0,
      "re-export": 0,
      "dynamic-import": 0,
      "jsx-reference": 0,
      "hook-usage": 0,
      "call-reference": 0,
    };
    for (const e of graph.edges) {
      for (const ev of e.evidence) {
        counts[ev.kind] = (counts[ev.kind] ?? 0) + 1;
      }
    }
    return counts;
  }, [graph.edges]);

  const filesByDirectory = useMemo(
    () => groupFiles(graph, filter.searchQuery),
    [graph, filter.searchQuery],
  );

  // Excluded summary grouped by reason
  const excludedByReason = useMemo(() => {
    const map = new Map<string, number>();
    for (const ex of graph.excludedEntries) {
      map.set(ex.reason, (map.get(ex.reason) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [graph.excludedEntries]);

  const toggleRelationshipKind = (kind: RelationshipKind) => {
    onUpdateFilter((prev) => {
      const exists = prev.enabledRelationshipKinds.includes(kind);
      const next = exists
        ? prev.enabledRelationshipKinds.filter((k) => k !== kind)
        : [...prev.enabledRelationshipKinds, kind];
      return { ...prev, enabledRelationshipKinds: next };
    });
  };

  const toggleExtension = (ext: string) => {
    onUpdateFilter((prev) => {
      const exists = prev.selectedExtensions.includes(ext);
      return {
        ...prev,
        selectedExtensions: exists
          ? prev.selectedExtensions.filter((x) => x !== ext)
          : [...prev.selectedExtensions, ext],
      };
    });
  };

  const toggleFoldDirectoryInGraph = (dir: string) => {
    if (dir === ".") return;
    onUpdateFilter((prev) => {
      const folds = prev.groupBy === "folder" ? prev.collapsedDirectories : [];
      const exists = folds.includes(dir);
      return {
        ...prev,
        groupBy: "folder",
        autoGroup: false,
        collapsedDirectories: exists
          ? prev.collapsedDirectories.filter((d) => d !== dir)
          : [...folds, dir],
      };
    });
  };

  const unresolvedLocalList = useMemo(
    () => graph.unresolvedImports.filter((u) => u.reason !== "external-package"),
    [graph.unresolvedImports],
  );

  const issueBadgeCount =
    graph.cycles.length +
    unresolvedLocalList.length +
    graph.secretFindings.length +
    graph.diagnostics.filter((d) => d.stage !== "resolver").length;

  return (
    <aside
      aria-label="Project explorer and graph controls"
      className="h-full flex flex-col bg-[var(--bg-surface)] border-r border-[var(--border-default)] select-none"
    >
      {/* Top Mode Tabs */}
      <div
        role="tablist"
        onKeyDown={(event) => {
          const controls = [
            ...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
          ];
          const index = nextTab(
            event.key,
            controls.findIndex((el) => el === event.target),
            controls.length,
          );
          if (index === null) return;
          event.preventDefault();
          controls[index].focus();
          controls[index].click();
        }}
        aria-label="Sidebar sections"
        className="grid grid-cols-4 border-b border-[var(--border-default)] bg-[var(--bg-raised)]/50 px-1.5 pt-1.5 gap-1"
      >
        {(
          [
            { id: "explorer", label: "Files", icon: faFolder },
            { id: "search", label: "Code", icon: faSearch },
            { id: "paths", label: "Path", icon: faRoute },
            {
              id: "health",
              label: "Health",
              icon: faWaveSquare,
              badge: issueBadgeCount > 0 ? issueBadgeCount : undefined,
            },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              id={"sidebar-" + tab.id}
              aria-controls="sidebar-content"
              tabIndex={active ? 0 : -1}
              type="button"
              aria-selected={active}
              onClick={() => onChangeTab(tab.id)}
              className={`py-2 px-1.5 rounded-t-md text-[11px] font-mono font-medium flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                active
                  ? "bg-[var(--bg-surface)] text-[var(--accent-primary)] border-[var(--accent-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-transparent"
              }`}
            >
              <FontAwesomeIcon icon={tab.icon} className="text-[10px]" />
              <span>{tab.label}</span>
              {"badge" in tab && tab.badge !== undefined && (
                <span className="px-1 rounded text-[9px] bg-[var(--status-warning-soft)] text-[var(--status-warning)]">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div
        className="flex flex-1 min-h-0 flex-col"
        role="tabpanel"
        aria-labelledby={"sidebar-" + activeTab}
        id="sidebar-content"
      >
        {/* TAB 1: FILE TREE & GRAPH FILTERS */}
        {activeTab === "explorer" && (
          <ExplorerPanel
            filter={filter}
            onUpdateFilter={onUpdateFilter}
            graph={graph}
            onResetFilters={onResetFilters}
            extensionsSummary={extensionsSummary}
            toggleExtension={toggleExtension}
            toggleRelationshipKind={toggleRelationshipKind}
            kindCounts={kindCounts}
            filesByDirectory={filesByDirectory}
            expandedDirs={expandedDirs}
            setExpandedDirs={setExpandedDirs}
            toggleFoldDirectoryInGraph={toggleFoldDirectoryInGraph}
            selectedNodeId={selectedNodeId}
            onSelectNode={onSelectNode}
            excludedByReason={excludedByReason}
          />
        )}

        {/* TAB 2: FULL-PROJECT SOURCE CODE SEARCH */}
        {activeTab === "search" && (
          <CodePanel
            graph={graph}
            onSelectNode={onSelectNode}
            onOpenSourceAtLine={onOpenSourceAtLine}
          >
            <SourceSearchPanel
              sourceQuery={sourceQuery}
              setSourceQuery={setSourceQuery}
              caseSensitive={caseSensitive}
              setCaseSensitive={setCaseSensitive}
              graph={graph}
              onSelectNode={onSelectNode}
              onOpenSourceAtLine={onOpenSourceAtLine}
            />
          </CodePanel>
        )}

        {/* TAB 3: SHORTEST DEPENDENCY PATH FINDER */}
        {activeTab === "paths" && (
          <PathFinderPanel
            enabled={filter.enabledRelationshipKinds}
            toggle={toggleRelationshipKind}
            reveal={() =>
              onUpdateFilter((p) => ({
                ...createInitialFilterState(),
                autoGroup: false,
                enabledRelationshipKinds: p.enabledRelationshipKinds,
              }))
            }
            pathStartId={pathStartId}
            onChangePathStart={onChangePathStart}
            graph={graph}
            pathEndId={pathEndId}
            onChangePathEnd={onChangePathEnd}
            onClearPath={onClearPath}
            pathMode={pathMode}
            onChangePathMode={onChangePathMode}
            pathResult={pathResult}
            onSelectNode={onSelectNode}
          />
        )}

        {/* TAB 4: ARCHITECTURE HEALTH, CYCLES, UNRESOLVED & SECRET PATTERNS */}
        {activeTab === "health" && (
          <HealthPanel
            openArchitecture={openArchitecture}
            graph={graph}
            onUpdateFilter={onUpdateFilter}
            filter={filter}
            onSelectNode={onSelectNode}
            unresolvedLocalList={unresolvedLocalList}
            onOpenSourceAtLine={onOpenSourceAtLine}
          />
        )}
      </div>
    </aside>
  );
};
