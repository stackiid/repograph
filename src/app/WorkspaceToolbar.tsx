import { IconButton } from "@/shared/ui/controls/IconButton";
import { Button } from "@/shared/ui/controls/Button";
import { Select, Choice } from "@/shared/ui/controls/Select";
import { Wordmark } from "@/shared/brand/Wordmark";
import { layouts } from "@/core/graph/layoutEngine";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChartSimple,
  faBookmark,
  faCheck,
  faColumns,
  faDownload,
  faFolderOpen,
  faMoon,
  faPlus,
  faSearch,
  faSliders,
  faSun,
} from "@fortawesome/free-solid-svg-icons";
import { type LayoutMode, type ProjectGraph } from "@/core/contracts/types";

interface WorkspaceToolbarProps {
  shortcut: boolean;
  openArchitecture: () => void;
  setMobileDrawer: React.Dispatch<React.SetStateAction<"none" | "left" | "right">>;
  setLeftPanelOpen: React.Dispatch<React.SetStateAction<boolean>>;
  activeGraph: ProjectGraph;
  setActiveGraph: React.Dispatch<React.SetStateAction<ProjectGraph | null>>;
  layoutMode: LayoutMode;
  setLayoutMode: (mode: LayoutMode) => void;
  setCommandPaletteOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handleSaveCurrentWorkspace: () => Promise<void>;
  saveToastState: "idle" | "saved";
  setExportModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toggleTheme: () => void;
  theme: "dark" | "light";
  setSettingsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setRightPanelOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export function WorkspaceToolbar({
  openArchitecture,
  setMobileDrawer,
  setLeftPanelOpen,
  activeGraph,
  setActiveGraph,
  layoutMode,
  setLayoutMode,
  setCommandPaletteOpen,
  handleSaveCurrentWorkspace,
  saveToastState,
  setExportModalOpen,
  toggleTheme,
  theme,
  setSettingsModalOpen,
  setRightPanelOpen,
  shortcut,
}: WorkspaceToolbarProps) {
  return (
    <header className="ui-workbar h-12 shrink-0 border-b border-[var(--border-default)] bg-[var(--bg-surface)] px-3 flex items-center justify-between gap-2 z-30">
      {/* Left: Brand + Active Project Name + Panel Toggles */}
      <div className="flex items-center gap-2 min-w-0">
        {/* Mobile Explorer Drawer Trigger */}
        <IconButton
          type="button"
          onClick={() => setMobileDrawer((d) => (d === "left" ? "none" : "left"))}
          aria-label="Open file tree drawer"
          className="lg:hidden px-2 py-1 rounded bg-[var(--bg-raised)] border border-[var(--border-default)] text-xs font-mono text-[var(--text-secondary)] cursor-pointer"
        >
          <FontAwesomeIcon icon={faFolderOpen} />
        </IconButton>

        {/* Desktop Left Panel Collapse Toggle */}
        <IconButton
          type="button"
          onClick={() => setLeftPanelOpen((o) => !o)}
          title="Toggle left explorer sidebar"
          aria-label="Toggle left explorer sidebar"
          className="hidden lg:inline-flex w-7 h-7 items-center justify-center rounded bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-xs text-[var(--text-secondary)] cursor-pointer"
        >
          <FontAwesomeIcon icon={faColumns} />
        </IconButton>

        <div className="flex items-center gap-2 min-w-0">
          <span className="hidden lg:inline-flex">
            <Wordmark compact />
          </span>
          <span className="text-[var(--border-strong)] hidden lg:inline">/</span>
          <h1 className="font-mono text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate max-w-[180px] sm:max-w-[260px]">
            {activeGraph.name}
          </h1>
          {activeGraph.isDemo && (
            <span
              className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--status-warning-soft)] text-[var(--status-warning)] border border-[var(--status-warning)]/35 shrink-0"
              data-hint="Built-in sample repository fixture"
            >
              DEMO
            </span>
          )}
        </div>

        <Button
          type="button"
          aria-label="Import Another"
          onClick={() => setActiveGraph(null)}
          className="ml-1 px-2.5 py-1 rounded text-xs font-medium bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
          <span className="hidden md:inline">Import Another</span>
        </Button>
      </div>

      <Select
        className="hidden lg:block rounded-md border border-[var(--border-default)] bg-[var(--bg-raised)] text-xs py-1 px-2"
        aria-label="Graph layout algorithm"
        value={layoutMode}
        onValueChange={(choiceValue) => setLayoutMode(choiceValue as LayoutMode)}
      >
        {Object.entries(layouts).map(([k, v]) => (
          <Choice key={k} value={k}>
            {v}
          </Choice>
        ))}
      </Select>
      {/* Right: Command Palette, Save Local, Export, Theme, Settings */}
      <div className="flex items-center gap-1.5 shrink-0">
        <Button
          type="button"
          aria-label="Architecture health"
          title="Architecture health"
          onClick={openArchitecture}
          className="rounded border border-[var(--border-strong)] text-xs flex items-center gap-2 px-2 h-7 bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] cursor-pointer"
        >
          <FontAwesomeIcon icon={faChartSimple} />
          <span className="hidden xl:inline">Architecture</span>
        </Button>
        <Button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          aria-label="Open command palette"
          aria-keyshortcuts={shortcut ? "Control+k Meta+k" : undefined}
          title={shortcut ? "Open Command Palette (Ctrl/Cmd + K)" : "Open Command Palette"}
          className="px-2.5 py-1 rounded text-xs font-mono bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1.5 cursor-pointer"
        >
          <FontAwesomeIcon icon={faSearch} className="text-[10px]" />
          <span className="hidden xl:inline">Jump</span>
          {shortcut && (
            <kbd className="hidden xl:inline text-[10px] text-[var(--text-muted)]">^K</kbd>
          )}
        </Button>

        <Button
          type="button"
          aria-label={saveToastState === "saved" ? "Saved" : "Save"}
          onClick={handleSaveCurrentWorkspace}
          title="Save project snapshot in browser IndexedDB"
          className="px-2.5 py-1 rounded text-xs font-medium bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1.5 cursor-pointer"
        >
          <FontAwesomeIcon
            icon={saveToastState === "saved" ? faCheck : faBookmark}
            className={saveToastState === "saved" ? "text-[var(--status-success)]" : "text-[11px]"}
          />
          <span className="hidden sm:inline">{saveToastState === "saved" ? "Saved" : "Save"}</span>
        </Button>

        <Button
          variant="primary"
          type="button"
          aria-label="Export"
          onClick={() => setExportModalOpen(true)}
          className="px-2.5 py-1 rounded text-xs font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--on-accent)] flex items-center gap-1.5 cursor-pointer"
        >
          <FontAwesomeIcon icon={faDownload} className="text-[11px]" />
          <span className="hidden sm:inline">Export</span>
        </Button>

        <IconButton
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          className="w-7 h-7 rounded bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center cursor-pointer"
        >
          <FontAwesomeIcon icon={theme === "dark" ? faSun : faMoon} className="text-xs" />
        </IconButton>

        <IconButton
          type="button"
          onClick={() => setSettingsModalOpen(true)}
          aria-label="Open analysis limits and privacy settings"
          className="w-7 h-7 rounded bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center cursor-pointer"
        >
          <FontAwesomeIcon icon={faSliders} className="text-xs" />
        </IconButton>

        {/* Desktop Right Inspector Toggle */}
        <IconButton
          type="button"
          onClick={() => setRightPanelOpen((o) => !o)}
          title="Toggle right inspector panel"
          aria-label="Toggle right inspector panel"
          className="hidden lg:inline-flex w-7 h-7 items-center justify-center rounded bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-xs text-[var(--text-secondary)] cursor-pointer"
        >
          <FontAwesomeIcon icon={faColumns} />
        </IconButton>
      </div>
    </header>
  );
}
