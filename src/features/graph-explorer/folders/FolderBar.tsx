import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFolderTree, faAnglesUp, faArrowsToEye } from "@fortawesome/free-solid-svg-icons";
import { Button } from "@/shared/ui/controls/Button";
import type { FolderProjection } from "@/core/graph/folderMap";
export function FolderBar({
  map,
  reset,
  reveal,
  revealLabel,
}: {
  map: FolderProjection;
  reset: () => void;
  reveal: () => void;
  revealLabel: string | null;
}) {
  const n = map.opened.length - 1;
  return (
    <div className="folder-strip">
      <span role="status">
        <FontAwesomeIcon icon={faFolderTree} />
        <strong>{n ? n + " open" : "Root"}</strong>
        <span>
          {map.revealed.size} of {map.view.files.length} files
        </span>
      </span>
      <span className="folder-key">
        {map.info.size === 0
          ? "All files are at the root"
          : n
            ? "Dotted lines show contents. Arrows show dependencies."
            : "Select a folder to see what’s inside."}
      </span>
      {revealLabel && (
        <Button variant="quiet" onClick={reveal}>
          <FontAwesomeIcon icon={faArrowsToEye} />
          {revealLabel}
        </Button>
      )}
      <Button
        variant="quiet"
        aria-label="Collapse all folders"
        title="Collapse all folders"
        disabled={!n}
        onClick={reset}
      >
        <FontAwesomeIcon icon={faAnglesUp} />
        <span>Collapse all</span>
      </Button>
    </div>
  );
}
