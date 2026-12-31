import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFolder, faFolderOpen, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import type { FolderInfo } from "@/core/graph/folderMap";
import "./folders.css";

export function FolderCard({
  name,
  info,
  compact,
}: {
  name: string;
  info: FolderInfo;
  compact: boolean;
}) {
  return (
    <div
      className="folder-card"
      data-open={info.expanded}
      data-compact={compact}
      data-hint={(info.expanded ? "Collapse " : "Expand ") + info.path}
    >
      <span className="folder-mark">
        <FontAwesomeIcon icon={info.expanded ? faFolderOpen : faFolder} />
      </span>
      <div>
        {!compact && <small>{info.expanded ? "Open folder" : "Folder"}</small>}
        <strong>{name}</strong>
        {!compact && (
          <span>
            {info.items} {info.items === 1 ? "item" : "items"} · {info.files}{" "}
            {info.files === 1 ? "file" : "files"} total
          </span>
        )}
      </div>
      <FontAwesomeIcon icon={faChevronRight} />
    </div>
  );
}
