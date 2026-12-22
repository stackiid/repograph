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
  importAnother: () => void;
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
  importAnother,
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
    <header className="ui-workbar">
      {/* Left: Brand + Active Project Name + Panel Toggles */}
      <div className="flex items-center gap-2 min-w-0">
        {/* Mobile Explorer Drawer Trigger */}
        <IconButton
          type="button"
          onClick={() => setMobileDrawer((d) => (d === "left" ? "none" : "left"))}
          aria-label="Open file tree drawer"
          className="lg:hidden inline-flex"
        >
          <FontAwesomeIcon icon={faFolderOpen} />
        </IconButton>

        {/* Desktop Left Panel Collapse Toggle */}
        <IconButton
          type="button"
          onClick={() => setLeftPanelOpen((o) => !o)}
          title="Toggle left explorer sidebar"
          aria-label="Toggle left explorer sidebar"
          className="hidden lg:inline-flex"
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
          onClick={importAnother}
          className="inline-flex items-center"
        >
          <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
          <span className="hidden md:inline">Import Another</span>
        </Button>
      </div>

      <Select
        className="hidden lg:block"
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
          className="inline-flex items-center"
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
          className="inline-flex items-center"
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
          className="inline-flex items-center"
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
          className="inline-flex items-center"
        >
          <FontAwesomeIcon icon={faDownload} className="text-[11px]" />
          <span className="hidden sm:inline">Export</span>
        </Button>

        <IconButton
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          className="inline-flex items-center"
        >
          <FontAwesomeIcon icon={theme === "dark" ? faSun : faMoon} className="text-xs" />
        </IconButton>

        <IconButton
          type="button"
          onClick={() => setSettingsModalOpen(true)}
          aria-label="Open analysis limits and privacy settings"
          className="inline-flex items-center"
        >
          <FontAwesomeIcon icon={faSliders} className="text-xs" />
        </IconButton>

        {/* Desktop Right Inspector Toggle */}
        <IconButton
          type="button"
          onClick={() => setRightPanelOpen((o) => !o)}
          title="Toggle right inspector panel"
          aria-label="Toggle right inspector panel"
          className="hidden lg:inline-flex"
        >
          <FontAwesomeIcon icon={faColumns} />
        </IconButton>
      </div>
    </header>
  );
}
