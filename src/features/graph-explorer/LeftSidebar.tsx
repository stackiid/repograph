import type { SearchMode } from "@/core/search/projectSearch";
import { ActivityRail, sections, type LeftSidebarTab } from "./ActivityRail";
import { createInitialFilterState } from "./defaultFilters";
import { CodePanel } from "./panels/CodePanel";

import { groupFiles } from "@/core/graph/groupFiles";
import { ExplorerPanel } from "@/features/graph-explorer/panels/ExplorerPanel";
import { SourceSearchPanel } from "@/features/search/SourceSearchPanel";
import { PathFinderPanel } from "@/features/path-finder/PathFinderPanel";
import { HealthPanel } from "@/features/health/HealthPanel";
import React, { useMemo } from "react";
import type { GraphFilterState, ProjectGraph, RelationshipKind } from "../../core/contracts/types";
import type { PathDirectionMode, ShortestPathResult } from "../../core/graph/pathFinder";

export type { LeftSidebarTab };

interface LeftSidebarProps {
  settings: () => void;
  session: {
    mode: SearchMode;
    choose: (v: SearchMode) => void;
    query: string;
    setQuery: (value: string) => void;
    cases: boolean;
    setCases: (v: boolean) => void;
    folders: Record<string, boolean>;
    setFolders: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  };
  wide: boolean;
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
  session,
  wide,
  settings,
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
  const {
    mode,
    choose,
    query: sourceQuery,
    setQuery: setSourceQuery,
    cases: caseSensitive,
    setCases: setCaseSensitive,
    folders: expandedDirs,
    setFolders: setExpandedDirs,
  } = session;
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
    <aside aria-label="Project explorer and graph controls" className="explorer-layout">
      <ActivityRail
        settings={settings}
        tab={activeTab}
        select={onChangeTab}
        issues={issueBadgeCount}
        wide={wide}
      />
      <div
        className="explorer-content"
        key={activeTab}
        role="tabpanel"
        aria-labelledby={"sidebar-" + activeTab}
        id="sidebar-content"
      >
        <h2 className="explorer-title">{sections[activeTab][1]}</h2>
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
              mode={mode}
              choose={choose}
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
