import { IconButton } from "@/shared/ui/controls/IconButton";
import { Button } from "@/shared/ui/controls/Button";
import { Select, Choice } from "@/shared/ui/controls/Select";
import { Wordmark } from "@/shared/brand/Wordmark";
import { layouts } from "@/core/graph/layoutEngine";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBookmark,
  faCheck,
  faColumns,
  faDownload,
  faSearch,
} from "@fortawesome/free-solid-svg-icons";
import type { LayoutMode, ProjectGraph } from "@/core/contracts/types";
import type { ReactNode } from "react";

interface Props {
  shortcut: boolean;
  wide: boolean;
  left: boolean;
  right: boolean;
  toggleLeft: () => void;
  toggleRight: () => void;
  activeGraph: ProjectGraph;
  layoutMode: LayoutMode;
  setLayoutMode: (mode: LayoutMode) => void;
  jump: () => void;
  save: () => void;
  saving: boolean;
  linked: boolean;
  saved: boolean;
  changed: boolean;
  download: () => void;
  children?: ReactNode;
}
export function WorkspaceToolbar({
  shortcut,
  wide,
  left,
  right,
  toggleLeft,
  toggleRight,
  activeGraph,
  layoutMode,
  setLayoutMode,
  jump,
  save,
  saving,
  linked,
  saved,
  changed,
  download,
  children,
}: Props) {
  const status = saving
    ? "Saving"
    : changed
      ? "Unsaved changes"
      : linked
        ? "Saved locally"
        : "Not saved";
  return (
    <header className="ui-workbar">
      <div className="project-identity">
        {wide && (
          <>
            <IconButton
              aria-label="Toggle left explorer sidebar"
              aria-expanded={left}
              aria-controls="pane-left"
              onClick={toggleLeft}
            >
              <FontAwesomeIcon icon={faColumns} />
            </IconButton>
            <Wordmark compact />
            <span className="project-slash">/</span>
          </>
        )}
        <div className="project-meta">
          <h1 data-hint={activeGraph.name}>{activeGraph.name}</h1>
          <span aria-live="polite">
            {activeGraph.isDemo
              ? "Demo"
              : activeGraph.sourceKind === "github-archive"
                ? "GitHub"
                : activeGraph.sourceKind === "snapshot-import"
                  ? "Snapshot"
                  : "Local"}{" "}
            · {status}
          </span>
        </div>
      </div>
      {wide && (
        <Select
          aria-label="Graph layout algorithm"
          value={layoutMode}
          onValueChange={(v) => setLayoutMode(v as LayoutMode)}
        >
          {Object.entries(layouts).map(([key, value]) => (
            <Choice key={key} value={key}>
              {value}
            </Choice>
          ))}
        </Select>
      )}
      <div className="project-tools">
        <Button
          onClick={jump}
          aria-label="Open command palette"
          aria-keyshortcuts={shortcut ? "Control+k Meta+k" : undefined}
          title="Open command palette"
        >
          <FontAwesomeIcon icon={faSearch} />
          <span>Jump</span>
          {shortcut && <kbd>Ctrl K</kbd>}
        </Button>
        <Button
          onClick={save}
          busy={saving}
          aria-label={saved ? "Saved" : "Save"}
          title="Save project snapshot in this browser"
        >
          {!saving && <FontAwesomeIcon icon={saved ? faCheck : faBookmark} />}
          <span>{saved ? "Saved" : "Save"}</span>
        </Button>
        <Button variant="primary" aria-label="Export" title="Export" onClick={download}>
          <FontAwesomeIcon icon={faDownload} />
          <span>Export</span>
        </Button>
        {children}
        {wide && (
          <IconButton
            aria-expanded={right}
            aria-controls="pane-right"
            aria-label="Toggle right inspector panel"
            onClick={toggleRight}
          >
            <FontAwesomeIcon icon={faColumns} flip="horizontal" />
          </IconButton>
        )}
      </div>
    </header>
  );
}
