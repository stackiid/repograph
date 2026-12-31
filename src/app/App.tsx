import { useFolders } from "@/features/project-import/folder/useFolders";
import { FolderBar, FolderPanel } from "@/features/project-import/folder/FolderPanel";
import { ConflictRecovery } from "@/features/workspaces/ConflictRecovery";
import type { SearchMode } from "@/core/search/projectSearch";
import { fitPanes, defaults, minimum } from "@/features/settings/panes";
import { WorkspaceMenu } from "./WorkspaceMenu";
import { SidePane } from "./panes/SidePane";
import { usePocketDrawer } from "./panes/usePocketDrawer";
import { useWorkspaceRoute } from "./useWorkspaceRoute";
import { Notification } from "@/shared/ui/feedback/Notification";
import { Button } from "@/shared/ui/controls/Button";
import { useConfirmation } from "@/shared/ui/overlays/Confirmation";
import { readSource } from "@/core/source/document";
import { recordFailure } from "@/core/diagnostics/issues";
import { UpdateZip } from "@/features/project-import/UpdateZip";
import { PerformanceDialog } from "@/features/performance/PerformanceDialog";
import { WorkspaceDrawer } from "@/features/accessibility/WorkspaceDrawer";
import "./styles/workspace.css";
import { RenderNotice } from "@/features/performance/RenderNotice";
import { GraphStatus } from "@/features/accessibility/GraphStatus";
import { forgetAnalysis } from "@/workers/analyzeInBrowser";
import { WorkspaceViews } from "@/features/workspaces/views/WorkspaceViews";
import type { SavedView, ViewState } from "@/core/persistence/views/schema";
import { useCatalog } from "@/features/workspaces/useCatalog";
import { useExplorer } from "@/features/navigation/useExplorer";
import { ExplorationBar } from "@/features/navigation/ExplorationBar";
import { ExploreDialog } from "@/features/navigation/ExploreDialog";
import { useShortcuts } from "@/features/commands/useShortcuts";
import { projectCommands } from "@/features/commands/registry";
import { changeTheme } from "@/shared/theme/changeTheme";
import { useTheme, readDisplay } from "@/features/settings/display";
import { defaultAppearance } from "@/features/settings/appearance";
import "@/features/settings/display.css";
import { emptyNavigation } from "@/features/navigation/history";
import type { Screen } from "@/features/architecture/navigation";
import { ArchitectureDialog } from "@/features/architecture/ArchitectureDialog";
import { useWideWorkspace } from "@/shared/hooks/useWideWorkspace";
import { useProjectImport } from "@/features/project-import/useProjectImport";
import { describeFailure } from "@/core/diagnostics/operationError";

import { loadPreferences, type PersistedPreferences } from "@/features/settings/preferences";
import { WorkspaceToolbar } from "@/app/WorkspaceToolbar";
import { WorkspaceStatusBar } from "@/app/WorkspaceStatusBar";
import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react";
import {
  type LayoutMode,
  type ProjectGraph,
  type SavedWorkspaceRecord,
} from "@/core/contracts/types";

import { findShortestDependencyPath, type PathDirectionMode } from "@/core/graph/pathFinder";
import {
  PREFERENCES_STORAGE_KEY,
  clearAllLocalRepoGraphData,
  deleteSavedWorkspace,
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

import { SaveChoice } from "@/features/privacy/SaveChoice";
import { authorizedSource, forgetOriginals, displaySaved } from "@/core/security/sessionSource";
import { revokeDownloads } from "@/core/export/download";
import { InsightsDialog, type InsightTab } from "@/features/insights/InsightsDialog";
export default function App() {
  const [session, reset] = useState(0);
  return (
    <Session
      key={session}
      forget={() => {
        forgetAnalysis();
        forgetOriginals();
        revokeDownloads();
        history.replaceState(null, "", location.pathname);
        reset((s) => s + 1);
      }}
    />
  );
}
function Session({ forget }: { forget: () => void }) {
  const [choosing, chooseSave] = useState(false);
  const ask = useConfirmation();
  const [marks, mark] = useState(new Map<string, string>());
  const [insight, setInsight] = useState<InsightTab | null>(null);
  const { wide, width } = useWideWorkspace();
  const [architecture, setArchitecture] = useState<Screen | false>(false);
  const openArchitecture = () => {
    setMobileDrawer("none");
    setArchitecture("Overview");
  };
  const initialPrefs = useMemo(() => loadPreferences(), []);

  const [display, setDisplay] = useState(initialPrefs.display);
  const theme = useTheme(display.color);
  const [guide, changeGuide] = useState(initialPrefs.guide);
  const [defaultLayout, setDefaultLayout] = useState(initialPrefs.defaultLayout);
  const [motionPref, setMotionPref] = useState<MotionPreference>(initialPrefs.motionPref);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>(initialPrefs.defaultLayout);
  const [localOnlyMode, setLocalOnlyMode] = useState<boolean>(
    import.meta.env.MODE === "private" || initialPrefs.localOnlyMode,
  );
  const [analysisOptions, setAnalysisOptions] = useState<PersistedPreferences["options"]>(
    initialPrefs.options,
  );

  // Active workspace & ingestion states

  const [opening, setOpening] = useState<{ deadline?: number }>();
  const [activeGraph, setActiveGraph] = useState<ProjectGraph | null>(null);
  useEffect(() => {
    if (!activeGraph) forgetAnalysis();
  }, [activeGraph]);
  // Explorer / Selection / Panels state
  const [appearance, setAppearance] = useState(initialPrefs.appearance);
  const [leftTab, setLeftTab] = useState<LeftSidebarTab>("explorer");
  // Responsive panels & drawers
  const [full, setFull] = useState(false);
  useEffect(() => {
    if (!full) return;
    const exit = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !document.querySelector('[role="dialog"],dialog[open], [role="menu"]')
      )
        setFull(false);
    };
    window.addEventListener("keydown", exit);
    return () => window.removeEventListener("keydown", exit);
  }, [full]);
  const [panes, setPanes] = useState(initialPrefs.panes ?? defaults);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);
  const [mobileDrawer, setMobileDrawer] = usePocketDrawer(wide);
  const [query, setQuery] = useState("");
  const [cases, setCases] = useState(false);
  const [mode, choose] = useState<SearchMode>("source");
  const [folders, setFolders] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  // A refresh may replace a graph containing retained sources. Do not pin its old copy.
  const [savedGraphs, setSavedGraphs] = useState(() => new WeakSet<ProjectGraph>());
  const setLeftPanelOpen = (explorer: boolean) => setPanes((p) => ({ ...p, explorer }));
  const sizes = fitPanes(width, panes, rightPanelOpen);
  const resetPanes = () => {
    setPanes(defaults);
    setRightPanelOpen(false);
  };
  // Shortest Path Finder state
  const [pathStartId, setPathStartId] = useState("");
  const [pathEndId, setPathEndId] = useState("");
  const [pathMode, setPathMode] = useState<PathDirectionMode>("directed");

  const { open: openWorkspace, inWorkspace, chooseSource } = useWorkspaceRoute(!!activeGraph);
  const explorer = useExplorer(activeGraph, appearance, !!pathStartId && !!pathEndId, () => {
    if (!wide) {
      // Return from search or the tree to the map. Inspect is always explicit.
      if (mobileDrawer === "left") setMobileDrawer("none");
    } else {
      setFull(false);
      setRightPanelOpen(true);
    }
  });
  const {
    filter,
    setFilter,
    view: filteredView,
    selected: selectedNodeId,
    edge: selectedEdgeId,
    request: focusRequestCounter,
    select: handleSelectNode,
    link: handleSelectEdge,
  } = explorer;
  const currentView = useMemo<ViewState>(
    () => ({
      filter: explorer.manual,
      layout: layoutMode,
      selected: selectedNodeId,
      edge: selectedEdgeId,
    }),
    [explorer.manual, layoutMode, selectedNodeId, selectedEdgeId],
  );
  // Source viewer & dialogs
  const [sourcePreviewTarget, setSourcePreviewTarget] = useState<{
    fileId: string;
    line: number | null;
  } | null>(null);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(() => location.hash === "#settings");
  useEffect(() => {
    if (location.hash === "#settings")
      history.replaceState(null, "", location.pathname + location.search);
  }, []);

  // Saved IndexedDB workspaces
  const catalog = useCatalog();
  const [linked, setLinked] = useState<Pick<SavedWorkspaceRecord, "id" | "savedAt"> | null>(null);
  const { items: savedWorkspaces, refresh: refreshSavedWorkspaces } = catalog;
  const [saveToastState, setSaveToastState] = useState<"idle" | "saved">("idle");

  const [storageError, setStorageError] = useState<string | null>(initialPrefs.warning ?? null);

  // Apply persisted preferences before the first visible frame.
  useLayoutEffect(() => {
    document.documentElement.dataset.density = appearance.density;
    document.documentElement.dataset.motion = motionPref;
    changeTheme(theme);
    document.documentElement.dataset.size = display.size;
  }, [theme, motionPref, display.size, appearance.density]);

  // Persist user preferences locally
  useEffect(() => {
    try {
      const payload: PersistedPreferences = {
        zipLimitVersion: 1,
        theme,
        panes,
        motionPref,
        appearance,
        defaultLayout,
        display,
        guide,
        localOnlyMode,
        options: analysisOptions,
      };
      localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      setStorageError("Preferences could not be saved in this browser.");
    }
  }, [
    theme,
    panes,
    motionPref,
    appearance,
    defaultLayout,
    display,
    guide,
    localOnlyMode,
    analysisOptions,
  ]);

  useShortcuts(setCommandPaletteOpen, display.shortcut);

  const activateLoadedGraph = useCallback(
    (
      graph: ProjectGraph,
      saved?: SavedWorkspaceRecord["navigation"],
      savedAt?: string,
      view?: SavedView,
    ) => {
      chooseSave(false);
      setCommandPaletteOpen(false);
      setSourcePreviewTarget(null);
      setInsight(null);
      setArchitecture(false);
      setExportModalOpen(false);
      mark(new Map());
      setStorageError(null);
      setLinked(savedAt ? { id: graph.id, savedAt } : null);
      setOpening(
        savedAt || graph.sourceKind === "zip-upload" || graph.sourceKind === "github-archive"
          ? {}
          : undefined,
      );
      setActiveGraph(graph);
      setFull(false);
      setSavedGraphs(new WeakSet(savedAt ? [graph] : []));
      setRightPanelOpen(!!(view?.selected || view?.edge));
      setQuery("");
      setCases(false);
      choose("source");
      setFolders({});
      openWorkspace();
      setSaveToastState("idle");
      explorer.load(graph, saved);
      setLayoutMode(defaultLayout);
      if (view) {
        explorer.applyView(graph, view);
        setLayoutMode(view.layout);
      }
      setPathMode("directed");
      setPathStartId("");
      setPathEndId("");
      setLeftTab("explorer");
      setMobileDrawer("none");
    },
    [defaultLayout, openWorkspace],
  );

  const {
    lastFailure,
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
  useEffect(() => {
    if (activeGraph && inWorkspace && isAnalyzing) cancel();
  }, [activeGraph, inWorkspace, isAnalyzing, cancel]);

  function revise(graph: ProjectGraph) {
    mark(new Map());
    setActiveGraph(graph);
    setSaveToastState("idle");
    explorer.revise(graph, currentView);
    const valid = new Set(graph.nodes.map((n) => n.id));
    if (!valid.has(pathStartId)) setPathStartId("");
    if (!valid.has(pathEndId)) setPathEndId("");
    setSourcePreviewTarget(null);
    setInsight(null);
    setArchitecture(false);
    setMobileDrawer("none");
  }
  const folder = useFolders({
    graph: activeGraph,
    options: analysisOptions,
    active: !!activeGraph && inWorkspace,
    load: activateLoadedGraph,
    replace: revise,
  });
  const folderPanel = (
    <FolderPanel
      f={folder}
      select={explorer.jump}
      compare={() => {
        folder.close();
        setInsight("Compare");
      }}
    />
  );
  const handleSaveCurrentWorkspace = async () => {
    if (!saving && activeGraph) chooseSave(true);
  };
  const persist = async (includeSource: boolean) => {
    chooseSave(false);
    if (!activeGraph || saving) return;
    const existing = savedWorkspaces.find((item) => item.id === activeGraph.id);
    if (
      existing &&
      !(await ask({
        title: "Replace this local project?",
        subject: existing.name,
        detail:
          existing.includesSourceText && !includeSource
            ? "This removes the source in the saved copy. The active session stays available. Saved views and decisions stay linked."
            : "The saved graph and retained source will be replaced. Your saved views and decisions stay linked.",
        action: "Replace project",
      }))
    )
      return;
    try {
      setSaving(true);
      setSaveToastState("idle");
      const expected = linked?.id === activeGraph.id ? linked.savedAt : existing?.savedAt;
      const saved = await saveWorkspaceLocally(
        includeSource ? await authorizedSource(activeGraph) : activeGraph,
        includeSource,
        explorer.nav,
        expected ?? null,
      );
      setSavedGraphs(new WeakSet([activeGraph]));
      setLinked({ id: saved.id, savedAt: saved.savedAt });
      setStorageError(null);
      await refreshSavedWorkspaces();
      setSaveToastState("saved");
      setTimeout(() => setSaveToastState("idle"), 2000);
    } catch (err) {
      recordFailure(activeGraph.summary.timings, err, "persistence");
      setStorageError(describeFailure(err));
    } finally {
      setSaving(false);
    }
  };

  // Active Shortest Path calculation
  const activePathResult = useMemo(() => {
    if (!activeGraph || !pathStartId || !pathEndId) return null;
    return findShortestDependencyPath(
      pathStartId,
      pathEndId,
      activeGraph.edges,
      pathMode,
      filter.enabledRelationshipKinds,
    );
  }, [activeGraph, pathStartId, pathEndId, pathMode, filter.enabledRelationshipKinds]);

  const previewFileObj = useMemo(() => {
    if (!activeGraph || !sourcePreviewTarget) return null;
    return activeGraph.nodes.find((n) => n.id === sourcePreviewTarget.fileId) ?? null;
  }, [activeGraph, sourcePreviewTarget]);

  const toggleTheme = () =>
    setDisplay((v) => ({ ...v, color: theme === "dark" ? "light" : "dark" }));
  const chooseLayout = (layout: LayoutMode) => {
    setLayoutMode(layout);
    setDefaultLayout(layout);
  };
  const settingsDialog = (
    <SettingsPrivacyModal
      controls={{
        display,
        change: setDisplay,
        density: appearance.density,
        setDensity: (density) => setAppearance({ ...appearance, density }),
        layout: defaultLayout,
        setLayout: chooseLayout,
        reset: () => {
          resetPanes();
          setDisplay(readDisplay(null));
          setAppearance(defaultAppearance);
          setMotionPref("system");
          chooseLayout("hierarchical");
        },
        resetGuide: () => {
          changeGuide(0);
          setSettingsModalOpen(false);
        },
      }}
      forget={saving ? undefined : forget}
      graph={activeGraph ?? undefined}
      lastFailure={activeGraph ? undefined : lastFailure}
      open={settingsModalOpen}
      onClose={() => setSettingsModalOpen(false)}
      options={analysisOptions}
      onChangeOptions={setAnalysisOptions}
      motionPref={motionPref}
      onChangeMotionPref={setMotionPref}
      localOnlyMode={localOnlyMode}
      onChangeLocalOnlyMode={setLocalOnlyMode}
      catalog={catalog}
      onClearAllLocalData={async () => {
        try {
          await clearAllLocalRepoGraphData();
          forgetAnalysis();
          folder.release();
          explorer.setNav(emptyNavigation());
          setSavedGraphs(new WeakSet());
          setLinked(null);
          setStorageError(null);
        } finally {
          await refreshSavedWorkspaces();
        }
      }}
    />
  );

  /* ==========================================================================
   * VIEW A: LANDING & REPOSITORY IMPORT SCREEN
   * ======================================================================== */
  if (!activeGraph || !inWorkspace) {
    return (
      <>
        {folderPanel}
        <LandingScreen
          folder={folder}
          options={analysisOptions}
          resume={activeGraph ? openWorkspace : undefined}
          cold={!activeGraph && inWorkspace}
          guide={guide}
          changeGuide={changeGuide}
          palette={commandPaletteOpen}
          showPalette={setCommandPaletteOpen}
          shortcut={display.shortcut}
          theme={theme}
          onToggleTheme={toggleTheme}
          motionPref={motionPref}
          localOnlyMode={localOnlyMode}
          isAnalyzing={isAnalyzing}
          progress={progress}
          errorMessage={errorMessage ?? storageError ?? (catalog.problem || null)}
          catalog={catalog}
          githubFailure={githubFailure}
          savedWorkspaces={savedWorkspaces}
          onClearError={() => {
            catalog.warn("");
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
          onOpenSavedWorkspace={(rec, view) => {
            cancel();
            folder.release();
            activateLoadedGraph(displaySaved(rec.graph), rec.navigation, rec.savedAt, view);
          }}
          onDeleteSavedWorkspace={async (id) => {
            if (
              !(await ask({
                title: "Delete saved project?",
                subject: savedWorkspaces.find((item) => item.id === id)?.name ?? id,
                detail:
                  "This removes the project, saved source, views, decisions and recovery draft from this browser. This cannot be undone.",
                action: "Delete project",
              }))
            )
              return;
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

  const restoreView = (view: SavedView) => {
    setInsight(null);
    setPathStartId("");
    setPathEndId("");
    setLayoutMode(view.layout);
    explorer.applyView(activeGraph, view);
  };
  const isLinked =
    linked?.id === activeGraph.id && savedWorkspaces.some((r) => r.id === activeGraph.id);
  const sidebar = (
    <LeftSidebar
      settings={() => {
        if (!wide) setMobileDrawer("none");
        setSettingsModalOpen(true);
      }}
      session={{ query, setQuery, cases, setCases, mode, choose, folders, setFolders }}
      wide={wide}
      openArchitecture={openArchitecture}
      graph={activeGraph}
      activeTab={leftTab}
      onChangeTab={setLeftTab}
      filter={filter}
      onUpdateFilter={setFilter}
      onResetFilters={explorer.reset}
      selectedNodeId={selectedNodeId}
      onSelectNode={explorer.jump}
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
        explorer.fit();
      }}
      onUpdateFilter={setFilter}
      onOpenSourceAtLine={(fileId, line) => setSourcePreviewTarget({ fileId, line: line ?? 1 })}
      onSetPathEndpoint={(role, fileId) => {
        if (role === "start") setPathStartId(fileId);
        else setPathEndId(fileId);
        setLeftTab("paths");
        if (!wide) setMobileDrawer("left");
        else setLeftPanelOpen(true);
      }}
    />
  );

  const menu = (
    <WorkspaceMenu
      wide={wide}
      theme={theme}
      toggleTheme={toggleTheme}
      settings={() => setSettingsModalOpen(true)}
      layout={chooseLayout}
      architecture={openArchitecture}
      reset={resetPanes}
      importAnother={chooseSource}
      files={() => {
        setLeftTab("explorer");
        setMobileDrawer("left");
      }}
      search={() => {
        setLeftTab("search");
        setMobileDrawer("left");
      }}
      hasSelection={!!(selectedNodeId || selectedEdgeId)}
      inspect={() => setMobileDrawer("right")}
    />
  );
  /* ==========================================================================
   * VIEW B: INTERACTIVE GRAPH WORKSPACE
   * ======================================================================== */
  return (
    <div className="editor-shell" data-wide={wide} data-full={full}>
      {(storageError || catalog.problem) && (
        <Notification as="div" role="alert" className="bg-[var(--bg-surface)] px-3 py-2">
          {storageError || catalog.problem}{" "}
          {storageError && <ConflictRecovery openExport={() => setExportModalOpen(true)} />}
          <Button
            onClick={() => {
              setStorageError(null);
              catalog.warn("");
            }}
          >
            Dismiss
          </Button>
        </Notification>
      )}
      <Button
        className="rg-skip"
        onClick={() =>
          document
            .querySelector<HTMLElement>(
              "#graph-controls .view-table, #graph-controls > div:not(.workspace-surface) button",
            )
            ?.focus()
        }
      >
        Skip to graph controls
      </Button>
      {folderPanel}
      <RenderNotice graph={activeGraph} key={activeGraph.id} />
      <GraphStatus
        graph={activeGraph}
        files={filteredView.files.length}
        links={filteredView.links.length}
        file={selectedNodeId}
        edge={selectedEdgeId}
      />
      {/* 1. TOP WORKSPACE BAR */}
      {architecture && (
        <ArchitectureDialog
          initial={architecture}
          graph={activeGraph}
          close={() => {
            setArchitecture(false);
            setInsight(null);
          }}
          back={() => {
            setArchitecture(false);
            setInsight((previousTab) => previousTab ?? "Overview");
          }}
          apply={(next) => {
            setActiveGraph(next);
            setSaveToastState("idle");
          }}
          inspect={(id) => {
            setArchitecture(false);
            setInsight(null);
            if (wide) setRightPanelOpen(true);
            handleSelectEdge(id, true);
          }}
          source={(fileId, line) => {
            setArchitecture(false);
            setInsight(null);
            setSourcePreviewTarget({ fileId, line });
          }}
        />
      )}
      <WorkspaceToolbar
        shortcut={display.shortcut}
        wide={wide}
        left={panes.explorer}
        right={rightPanelOpen}
        toggleLeft={() => setLeftPanelOpen(!panes.explorer)}
        toggleRight={() => setRightPanelOpen((v) => !v)}
        activeGraph={activeGraph}
        layoutMode={layoutMode}
        setLayoutMode={chooseLayout}
        jump={() => setCommandPaletteOpen(true)}
        save={handleSaveCurrentWorkspace}
        saved={saveToastState === "saved"}
        saving={saving}
        linked={isLinked}
        changed={!!isLinked && !savedGraphs.has(activeGraph)}
        download={() => setExportModalOpen(true)}
      >
        {wide && menu}
      </WorkspaceToolbar>

      {/* 2. CENTRAL MULTI-PANEL WORKSPACE */}
      <div className="editor-body">
        {/* Desktop Left Sidebar */}
        {wide && (
          <SidePane
            side="left"
            width={sizes.left}
            available={sizes.available}
            other={rightPanelOpen ? minimum.right : 0}
            change={(left) => setPanes((p) => ({ ...p, left }))}
          >
            {sidebar}
          </SidePane>
        )}

        {/* Mobile Left Slide-Over Sheet */}
        {!wide && mobileDrawer === "left" && (
          <WorkspaceDrawer side="left" close={() => setMobileDrawer("none")}>
            {sidebar}
          </WorkspaceDrawer>
        )}

        {/* Center Graph Canvas */}
        <main className="editor-canvas">
          <ExplorationBar explorer={explorer} insights={() => setInsight("Overview")}>
            {marks.size > 0 && (
              <Button onClick={() => mark(new Map())}>Clear graph overlay ({marks.size})</Button>
            )}
            <PerformanceDialog graph={activeGraph} />
            <WorkspaceViews
              storageError={storageError || catalog.problem}
              key={activeGraph.id}
              id={activeGraph.id}
              name={activeGraph.name}
              saved={isLinked}
              data={linked?.id === activeGraph.id ? catalog.books.get(activeGraph.id) : undefined}
              update={catalog.updateBook}
              state={currentView}
              saveProject={handleSaveCurrentWorkspace}
              refresh={catalog.refresh}
              apply={restoreView}
            />
            {!folder.connected && (
              <UpdateZip graph={activeGraph} options={analysisOptions} replace={revise} />
            )}
          </ExplorationBar>
          {folder.connected && <FolderBar f={folder} />}
          <div id="graph-controls" className="flex-1 min-h-0">
            <GraphCanvas
              showEvidence={() => explorer.show("Evidence")}
              valuesOnly={explorer.valuesOnly}
              pocket={!wide}
              graph={activeGraph}
              opening={opening}
              full={full}
              toggleScreen={() => setFull((v) => !v)}
              marks={marks}
              timeKey={activeGraph.summary.timings}
              view={filteredView}
              appearance={appearance}
              pins={explorer.nav.pins}
              fitSelection={explorer.fit}
              openLink={(id) => explorer.link(id, true)}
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
              onResetFilters={explorer.reset}
            />
          </div>
        </main>

        {/* Desktop Right Inspector */}
        {wide && (
          <SidePane
            side="right"
            width={sizes.right}
            available={sizes.available}
            other={sizes.left}
            change={(right) => setPanes((p) => ({ ...p, right }))}
          >
            {inspector}
          </SidePane>
        )}

        {/* Mobile Right Slide-Over Inspector Sheet */}
        {!wide && mobileDrawer === "right" && (
          <WorkspaceDrawer side="right" close={() => setMobileDrawer("none")}>
            {inspector}
          </WorkspaceDrawer>
        )}
      </div>

      {/* 3. BOTTOM STATUS BAR */}
      <WorkspaceStatusBar
        saving={saving}
        filteredView={{ nodes: filteredView.files, edges: filteredView.links }}
        activeGraph={activeGraph}
        layoutMode={layoutMode}
        filter={filter}
        openHealth={() => {
          setLeftTab("health");
          if (wide) setLeftPanelOpen(true);
          else setMobileDrawer("left");
        }}
      />

      {!wide && menu}
      {/* OVERLAYS: SAFE SOURCE VIEWER, COMMAND PALETTE, EXPORTS, SETTINGS */}
      {insight && (
        <InsightsDialog
          suspended={!!architecture}
          previous={folder.connected ? folder.last?.previous : undefined}
          showFiles={(term) => {
            setInsight(null);
            explorer.reset();
            setFilter((prev) => ({ ...prev, searchQuery: term }));
            setMobileDrawer("none");
          }}
          health={(screen) => {
            setArchitecture(screen);
          }}
          decisions={{
            linked: isLinked,
            data: isLinked ? catalog.books.get(activeGraph.id) : undefined,
            update: catalog.updateBook,
            apply: restoreView,
            refresh: catalog.refresh,
          }}
          mark={(ids) => {
            mark(ids);
            setInsight(null);
          }}
          initial={insight}
          graph={activeGraph}
          saved={savedWorkspaces}
          selected={selectedNodeId}
          close={() => setInsight(null)}
          source={(fileId, line) => setSourcePreviewTarget({ fileId, line })}
          select={(id) => {
            setInsight(null);
            explorer.jump(id);
          }}
        />
      )}
      <SourceViewerModal
        graph={activeGraph}
        open={(fileId, line) => setSourcePreviewTarget({ fileId, line })}
        file={previewFileObj}
        sourceText={
          sourcePreviewTarget ? readSource(activeGraph, sourcePreviewTarget.fileId) : undefined
        }
        highlightedLine={sourcePreviewTarget?.line ?? null}
        onClose={() => setSourcePreviewTarget(null)}
        onJumpToLine={(ln) =>
          setSourcePreviewTarget((prev) => (prev ? { ...prev, line: ln } : null))
        }
      />

      <ExploreDialog
        source={(fileId, line) => setSourcePreviewTarget({ fileId, line })}
        files={activeGraph.nodes}
        explorer={explorer}
        appearance={appearance}
        change={setAppearance}
        layout={layoutMode}
        setLayout={chooseLayout}
      />
      <CommandPaletteModal
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        nodes={activeGraph.nodes}
        onSelectFile={explorer.jump}
        commands={projectCommands({
          folder: folder.connected
            ? { refresh: () => void folder.refresh(), changes: () => folder.show(true) }
            : undefined,
          explorer,
          layout: chooseLayout,
          theme: toggleTheme,
          settings: () => setSettingsModalOpen(true),
          export: () => setExportModalOpen(true),
          importProject: async () => {
            if (
              await ask({
                title: "Return to import?",
                subject: activeGraph.name,
                detail:
                  "You can resume in this tab until a new project opens. Save or export to keep a copy.",
                action: "Leave workspace",
              })
            )
              chooseSource();
          },
          architecture: openArchitecture,
          insight: setInsight,
          save: () => void handleSaveCurrentWorkspace(),
          search: () => {
            setLeftTab("search");
            if (wide) setLeftPanelOpen(true);
            else setMobileDrawer("left");
            requestAnimationFrame(() =>
              document
                .querySelector<HTMLElement>('[role="tabpanel"] input[type="search"]')
                ?.focus(),
            );
          },
          source:
            selectedNodeId && readSource(activeGraph, selectedNodeId) !== undefined
              ? () => setSourcePreviewTarget({ fileId: selectedNodeId, line: 1 })
              : undefined,
        })}
      />

      {choosing && (
        <SaveChoice
          graph={activeGraph}
          previous={savedWorkspaces.find((v) => v.id === activeGraph.id)}
          choose={persist}
          close={() => chooseSave(false)}
        />
      )}
      <ExportModal
        selected={selectedNodeId}
        open={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        graph={activeGraph}
        visibleNodes={filteredView.files}
        visibleEdges={filteredView.links}
        layoutMode={layoutMode}
      />

      {settingsDialog}
    </div>
  );
}
