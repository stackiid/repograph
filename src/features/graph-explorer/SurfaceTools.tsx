import { Menu } from "@/shared/ui/navigation/Menu";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEllipsis,
  faProjectDiagram,
  faTable,
  faFolderTree,
  faCode,
  faExpand,
  faCompress,
} from "@fortawesome/free-solid-svg-icons";
import { Button } from "@/shared/ui/controls/Button";
import { IconButton } from "@/shared/ui/controls/IconButton";
export type Surface = "canvas" | "folders" | "table" | "source";
export function SurfaceTools({
  mode,
  change,
  full,
  toggle,
  actions,
  children,
}: {
  mode: Surface;
  change: (mode: Surface) => void;
  full: boolean;
  toggle: () => void;
  actions: { label: string; run: () => void }[];
  children: React.ReactNode;
}) {
  return (
    <div className="surface-strip">
      <div className="surface-switch" role="group" aria-label="Workspace view">
        <Button
          aria-pressed={mode === "canvas"}
          aria-label="Graph Canvas"
          onClick={() => change("canvas")}
        >
          <FontAwesomeIcon icon={faProjectDiagram} />
          Graph
        </Button>
        <Button
          aria-pressed={mode === "folders"}
          aria-label="Folders"
          onClick={() => change("folders")}
        >
          <FontAwesomeIcon icon={faFolderTree} />
          Folders
        </Button>
        <Button
          className="view-table"
          aria-pressed={mode === "table"}
          aria-label="Table View"
          onClick={() => change("table")}
        >
          <FontAwesomeIcon icon={faTable} />
          Table
        </Button>
        <Button
          aria-pressed={mode === "source"}
          aria-label="Source"
          onClick={() => change("source")}
        >
          <FontAwesomeIcon icon={faCode} />
          Source
        </Button>
      </div>
      {(mode === "canvas" || mode === "folders") && (
        <div role="toolbar" aria-label="Graph canvas controls">
          {children}
        </div>
      )}
      {(mode === "canvas" || mode === "folders") && (
        <div className="map-extra">
          <Menu label="Map tools" items={actions} icon={<FontAwesomeIcon icon={faEllipsis} />} />
        </div>
      )}
      <IconButton
        className="screen-toggle"
        aria-label={full ? "Exit full screen" : "Full screen graph"}
        aria-pressed={full}
        onClick={toggle}
      >
        <FontAwesomeIcon icon={full ? faCompress : faExpand} />
      </IconButton>
    </div>
  );
}
