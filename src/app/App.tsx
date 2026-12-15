import { ArchitectureDialog } from "@/features/architecture/ArchitectureDialog";
import { useWideWorkspace } from "@/shared/hooks/useWideWorkspace";
import { useProjectImport } from "@/features/project-import/useProjectImport";
import { describeFailure } from "@/core/diagnostics/operationError";
import { createInitialFilterState } from "@/features/graph-explorer/defaultFilters";
import { loadPreferences, type PersistedPreferences } from "@/features/settings/preferences";
import { WorkspaceToolbar } from "@/app/WorkspaceToolbar";
import { WorkspaceStatusBar } from "@/app/WorkspaceStatusBar";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  type AnalysisOptions,
  type GraphFilterState,
  type LayoutMode,
  type ProjectGraph,
  type SavedWorkspaceRecord,
} from "@/core/contracts/types";
import { filterProjectGraphView } from "@/core/analysis/analyzeProject";
import { findShortestDependencyPath, type PathDirectionMode } from "@/core/graph/pathFinder";
import {
  PREFERENCES_STORAGE_KEY,
  clearAllLocalRepoGraphData,
  deleteSavedWorkspace,
  listSavedWorkspaces,
  saveWorkspaceLocally,
} from "@/core/persistence/indexedDbStore";
import type { MotionPreference } from "@/shared/hooks/useMotion";
import { LandingScreen } from "@/features/project-import/LandingScreen";
import { LeftSidebar, type LeftSidebarTab } from "@/features/graph-explorer/LeftSidebar";
import { GraphCanvas } from "@/features/graph-explorer/GraphCanvas";
import { RightInspector } from "@/features/inspector/RightInspector";
import { SourceViewerModal } from "@/features/source-viewer/SourceViewerModal";
import {
  CommandPaletteModal,
  ExportModal,
  SettingsPrivacyModal,
} from "@/features/modals/WorkspaceModals";

export default function App() {
  const wide = useWideWorkspace();
  const [architecture, setArchitecture] = useState(false);
  const openArchitecture = () => {
    setMobileDrawer("none");
    setArchitecture(true);
  };
  const initialPrefs = useMemo(() => loadPreferences(), []);

  const [theme, setTheme] = useState<"dark" | "light">(initialPrefs.theme);
  const [motionPref, setMotionPref] = useState<MotionPreference>(initialPrefs.motionPref);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>(initialPrefs.defaultLayout);
  const [localOnlyMode, setLocalOnlyMode] = useState<boolean>(initialPrefs.localOnlyMode);
  const [analysisOptions, setAnalysisOptions] = useState<AnalysisOptions>(initialPrefs.options);

  // Active workspace & ingestion states
  const [activeGraph, setActiveGraph] = useState<ProjectGraph | null>(null);
  // Explorer / Selection / Panels state
  const [filter, setFilter] = useState<GraphFilterState>(createInitialFilterState);
  const [leftTab, setLeftTab] = useState<LeftSidebarTab>("explorer");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [focusRequestCounter, setFocusRequestCounter] = useState(0);

  // Responsive panels & drawers
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [mobileDrawer, setMobileDrawer] = useState<"none" | "left" | "right">("none");

  // Shortest Path Finder state
  const [pathStartId, setPathStartId] = useState("");
  const [pathEndId, setPathEndId] = useState("");
  const [pathMode, setPathMode] = useState<PathDirectionMode>("directed");

  // Source viewer & dialogs
  const [sourcePreviewTarget, setSourcePreviewTarget] = useState<{
    fileId: string;
    line: number | null;
  } | null>(null);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  // Saved IndexedDB workspaces
  const [savedWorkspaces, setSavedWorkspaces] = useState<SavedWorkspaceRecord[]>([]);
  const [saveToastState, setSaveToastState] = useState<"idle" | "saved">("idle");

  const [storageError, setStorageError] = useState<string | null>(initialPrefs.warning ?? null);

  // Sync theme attribute on <html>
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Persist user preferences locally
  useEffect(() => {
    try {
      const payload: PersistedPreferences = {
        theme,
        motionPref,
        defaultLayout: layoutMode,
        localOnlyMode,
        options: analysisOptions,
      };
      localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      setStorageError("Preferences could not be saved in this browser.");
    }
  }, [theme, motionPref, layoutMode, localOnlyMode, analysisOptions]);

  // Load saved IndexedDB workspaces on mount
  const refreshSavedWorkspaces = useCallback(async () => {
    const list = await listSavedWorkspaces(setStorageError);
    setSavedWorkspaces(list);
  }, []);

  useEffect(() => {
    void refreshSavedWorkspaces().catch((err) => setStorageError(describeFailure(err)));
  }, [refreshSavedWorkspaces]);

  // Global keyboard shortcut: Ctrl/Cmd + K for Command Palette, Escape to clear mobile drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        if (
          activeGraph &&
          !(
            e.target instanceof HTMLInputElement ||
            e.target instanceof HTMLTextAreaElement ||
            document.querySelector('[role="dialog"]')
          )
        ) {
          e.preventDefault();
          setCommandPaletteOpen((open) => !open);
        }
      } else if (e.key === "Escape") {
        if (mobileDrawer !== "none") {
          setMobileDrawer("none");
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeGraph, mobileDrawer]);

  const activateLoadedGraph = useCallback((graph: ProjectGraph) => {
    setActiveGraph(graph);
    setSaveToastState("idle");
    setFilter(createInitialFilterState());
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setPathStartId("");
    setPathEndId("");
    setLeftTab("explorer");
    setMobileDrawer("none");
  }, []);

  const {
    progress,
    isAnalyzing,
    errorMessage,
    githubFailure,
    setErrorMessage,
    setGithubFailure,
    cancel,
    handleUploadZipFile,
    handleImportSnapshotFile,
    handleImportGitHubUrl,
    handleLoadDemo,
    handleDownloadDemoZip,
  } = useProjectImport(analysisOptions, localOnlyMode, activateLoadedGraph);

  const handleSaveCurrentWorkspace = async () => {
    if (!activeGraph) return;
    try {
      setSaveToastState("idle");
      await saveWorkspaceLocally(activeGraph, true);
      setStorageError(null);
      await refreshSavedWorkspaces();
      setSaveToastState("saved");
      setTimeout(() => setSaveToastState("idle"), 2000);
    } catch (err) {
      setStorageError(describeFailure(err));
    }
  };

  // Filtered view state (never mutates canonical activeGraph)
  const filteredView = useMemo(() => {
    if (!activeGraph) return { nodes: [], edges: [] };
    return filterProjectGraphView(activeGraph, filter);
  }, [activeGraph, filter]);

  // Active Shortest Path calculation
  const activePathResult = useMemo(() => {
    if (!activeGraph || !pathStartId || !pathEndId) return null;
    return findShortestDependencyPath(pathStartId, pathEndId, activeGraph.edges, pathMode);
  }, [activeGraph, pathStartId, pathEndId, pathMode]);

  const handleSelectNode = useCallback((nodeId: string | null) => {
    if (nodeId?.startsWith("[dir]:")) {
      setFilter((prev) => ({
        ...prev,
        collapsedDirectories: prev.collapsedDirectories.filter((dir) => "[dir]:" + dir !== nodeId),
      }));
      return;
    }
    setSelectedNodeId(nodeId);
    if (nodeId) {
      setSelectedEdgeId(null);
      if (window.innerWidth < 1024) {
        setMobileDrawer("right");
      }
    }
  }, []);

  const handleSelectEdge = useCallback((edgeId: string | null) => {
    if (edgeId)
      setFilter((prev) =>
        prev.collapsedDirectories.length ? { ...prev, collapsedDirectories: [] } : prev,
      );
    setSelectedEdgeId(edgeId);
    if (edgeId) {
      setSelectedNodeId(null);
      if (window.innerWidth < 1024) {
        setMobileDrawer("right");
      }
    }
  }, []);

  const previewFileObj = useMemo(() => {
    if (!activeGraph || !sourcePreviewTarget) return null;
    return activeGraph.nodes.find((n) => n.id === sourcePreviewTarget.fileId) ?? null;
  }, [activeGraph, sourcePreviewTarget]);

  const toggleTheme = useCallback(
    () => setTheme((prev) => (prev === "dark" ? "light" : "dark")),
    [],
  );

  const settingsDialog = (
    <SettingsPrivacyModal
      open={settingsModalOpen}
      onClose={() => setSettingsModalOpen(false)}
      options={analysisOptions}
      onChangeOptions={setAnalysisOptions}
      motionPref={motionPref}
      onChangeMotionPref={setMotionPref}
      localOnlyMode={localOnlyMode}
      onChangeLocalOnlyMode={setLocalOnlyMode}
      savedWorkspaces={savedWorkspaces}
      onClearAllLocalData={async () => {
        await clearAllLocalRepoGraphData();
        setStorageError(null);
        await refreshSavedWorkspaces();
      }}
    />
  );

  /* ==========================================================================
   * VIEW A: LANDING & REPOSITORY IMPORT SCREEN
   * ======================================================================== */
  if (!activeGraph) {
    return (
      <>
        <LandingScreen
          theme={theme}
          onToggleTheme={toggleTheme}
          motionPref={motionPref}
          localOnlyMode={localOnlyMode}
          isAnalyzing={isAnalyzing}
          progress={progress}
          errorMessage={errorMessage ?? storageError}
          githubFailure={githubFailure}
          savedWorkspaces={savedWorkspaces}
          onClearError={() => {
            setStorageError(null);
            setErrorMessage(null);
            setGithubFailure(null);
          }}
          onCancelAnalysis={cancel}
          onUploadZipFile={handleUploadZipFile}
          onImportSnapshotFile={handleImportSnapshotFile}
          onImportGitHubUrl={handleImportGitHubUrl}
          onLoadDemo={handleLoadDemo}
          onDownloadDemoZip={handleDownloadDemoZip}
          onOpenSavedWorkspace={(rec) => {
            cancel();
            activateLoadedGraph(rec.graph);
          }}
          onDeleteSavedWorkspace={async (id) => {
            if (!window.confirm("Delete this saved project from this browser?")) return;
            try {
              await deleteSavedWorkspace(id);
              await refreshSavedWorkspaces();
            } catch (err) {
              setStorageError(describeFailure(err));
            }
          }}
          onOpenSettings={() => setSettingsModalOpen(true)}
        />

        {settingsDialog}
      </>
    );
  }

  const sidebar = (
    <LeftSidebar
      openArchitecture={openArchitecture}
      graph={activeGraph}
      activeTab={leftTab}
      onChangeTab={setLeftTab}
      filter={filter}
      onUpdateFilter={setFilter}
      onResetFilters={() => setFilter(createInitialFilterState())}
      selectedNodeId={selectedNodeId}
      onSelectNode={(id) => {
        handleSelectNode(id);
        setFocusRequestCounter((c) => c + 1);
      }}
      onOpenSourceAtLine={(fileId, line) => setSourcePreviewTarget({ fileId, line: line ?? 1 })}
      pathStartId={pathStartId}
      pathEndId={pathEndId}
      pathMode={pathMode}
      pathResult={activePathResult}
      onChangePathStart={setPathStartId}
      onChangePathEnd={setPathEndId}
      onChangePathMode={setPathMode}
      onClearPath={() => {
        setPathStartId("");
        setPathEndId("");
      }}
    />
  );

  const inspector = (
    <RightInspector
      graph={activeGraph}
      selectedNodeId={selectedNodeId}
      selectedEdgeId={selectedEdgeId}
      filter={filter}
      onSelectNode={handleSelectNode}
      onSelectEdge={handleSelectEdge}
      onCenterSelectedNode={() => {
        setMobileDrawer("none");
        setFocusRequestCounter((c) => c + 1);
      }}
      onUpdateFilter={setFilter}
      onOpenSourceAtLine={(fileId, line) => setSourcePreviewTarget({ fileId, line: line ?? 1 })}
      onSetPathEndpoint={(role, fileId) => {
        if (role === "start") setPathStartId(fileId);
        else setPathEndId(fileId);
        setLeftTab("paths");
        if (window.innerWidth < 1024) setMobileDrawer("left");
        else setLeftPanelOpen(true);
      }}
    />
  );

  /* ==========================================================================
   * VIEW B: INTERACTIVE GRAPH WORKSPACE
   * ======================================================================== */
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {storageError && (
        <div role="alert" className="bg-[var(--bg-surface)] px-3 py-2">
          {storageError} <button onClick={() => setStorageError(null)}>Dismiss</button>
        </div>
      )}
      {/* 1. TOP WORKSPACE BAR */}
      {architecture && (
        <ArchitectureDialog
          graph={activeGraph}
          close={() => setArchitecture(false)}
          apply={(next) => {
            setActiveGraph(next);
            setSaveToastState("idle");
          }}
          inspect={(id) => {
            setArchitecture(false);
            setRightPanelOpen(true);
            handleSelectEdge(id);
          }}
          source={(fileId, line) => {
            setArchitecture(false);
            setSourcePreviewTarget({ fileId, line });
          }}
        />
      )}
      <WorkspaceToolbar
        openArchitecture={openArchitecture}
        setMobileDrawer={setMobileDrawer}
        setLeftPanelOpen={setLeftPanelOpen}
        activeGraph={activeGraph}
        setActiveGraph={setActiveGraph}
        layoutMode={layoutMode}
        setLayoutMode={setLayoutMode}
        setCommandPaletteOpen={setCommandPaletteOpen}
        handleSaveCurrentWorkspace={handleSaveCurrentWorkspace}
        saveToastState={saveToastState}
        setExportModalOpen={setExportModalOpen}
        toggleTheme={toggleTheme}
        theme={theme}
        setSettingsModalOpen={setSettingsModalOpen}
        setRightPanelOpen={setRightPanelOpen}
      />

      {/* 2. CENTRAL MULTI-PANEL WORKSPACE */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Desktop Left Sidebar */}
        {wide && leftPanelOpen && (
          <div className="hidden lg:block w-76 shrink-0 h-full">{sidebar}</div>
        )}

        {/* Mobile Left Slide-Over Sheet */}
        {!wide && mobileDrawer === "left" && (
          <div
            className="lg:hidden fixed inset-0 z-40 bg-black/55 flex"
            onClick={() => setMobileDrawer("none")}
          >
            <div
              className="w-80 max-w-[88vw] h-full bg-[var(--bg-surface)]"
              onClick={(e) => e.stopPropagation()}
            >
              {sidebar}
            </div>
          </div>
        )}

        {/* Center Graph Canvas */}
        <main className="flex-1 min-w-0 h-full">
          <GraphCanvas
            visibleNodes={filteredView.nodes}
            visibleEdges={filteredView.edges}
            layoutMode={layoutMode}
            selectedNodeId={selectedNodeId}
            selectedEdgeId={selectedEdgeId}
            activePathResult={activePathResult}
            focusRequestCounter={focusRequestCounter}
            motionPref={motionPref}
            onSelectNode={handleSelectNode}
            onSelectEdge={handleSelectEdge}
            onResetFilters={() => setFilter(createInitialFilterState())}
          />
        </main>

        {/* Desktop Right Inspector */}
        {wide && rightPanelOpen && (
          <div className="hidden lg:block w-80 shrink-0 h-full">{inspector}</div>
        )}

        {/* Mobile Right Slide-Over Inspector Sheet */}
        {!wide && mobileDrawer === "right" && (
          <div
            className="lg:hidden fixed inset-0 z-40 bg-black/55 flex justify-end"
            onClick={() => setMobileDrawer("none")}
          >
            <div
              className="w-84 max-w-[90vw] h-full bg-[var(--bg-surface)]"
              onClick={(e) => e.stopPropagation()}
            >
              {inspector}
            </div>
          </div>
        )}
      </div>

      {/* 3. BOTTOM STATUS BAR */}
      <WorkspaceStatusBar
        filteredView={filteredView}
        activeGraph={activeGraph}
        layoutMode={layoutMode}
        filter={filter}
        setLeftTab={setLeftTab}
        setLeftPanelOpen={setLeftPanelOpen}
      />

      {/* OVERLAYS: SAFE SOURCE VIEWER, COMMAND PALETTE, EXPORTS, SETTINGS */}
      <SourceViewerModal
        file={previewFileObj}
        sourceText={
          sourcePreviewTarget ? activeGraph.sourceContents[sourcePreviewTarget.fileId] : undefined
        }
        highlightedLine={sourcePreviewTarget?.line ?? null}
        onClose={() => setSourcePreviewTarget(null)}
        onJumpToLine={(ln) =>
          setSourcePreviewTarget((prev) => (prev ? { ...prev, line: ln } : null))
        }
      />

      <CommandPaletteModal
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        nodes={activeGraph.nodes}
        onSelectFile={(id) => {
          handleSelectNode(id);
          setFocusRequestCounter((c) => c + 1);
        }}
        onSetLayout={setLayoutMode}
        onToggleTheme={toggleTheme}
        onOpenExport={() => setExportModalOpen(true)}
        onResetFilters={() => setFilter(createInitialFilterState())}
      />

      <ExportModal
        open={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        graph={activeGraph}
        visibleNodes={filteredView.nodes}
        visibleEdges={filteredView.edges}
        layoutMode={layoutMode}
      />

      {settingsDialog}
    </div>
  );
}
