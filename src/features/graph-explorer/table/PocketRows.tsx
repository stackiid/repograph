import type { FileNode, RelationshipEdge } from "@/core/contracts/types";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowTurnUp,
  faFile,
  faThumbtack,
  faCheck,
  faArrowRight,
} from "@fortawesome/free-solid-svg-icons";
import { LanguageIcon } from "@/shared/ui/LanguageIcon";
import { CATEGORY_VISUAL_META } from "@/shared/ui/IconMeta";
import { Button } from "@/shared/ui/controls/Button";
import { TechnologyMark } from "../../technologies/Icon";
import type { GraphTableProps } from "./props";

function FileLabel({ path, file }: { path: string; file?: FileNode }) {
  const split = path.lastIndexOf("/");
  const icon = <FontAwesomeIcon icon={faFile} />;
  return (
    <span className="matrix-file">
      <span className="matrix-icon">
        {file ? <LanguageIcon id={file.language} fallback={icon} /> : icon}
      </span>
      <span>
        <strong>{path.slice(split + 1)}</strong>
        <span className="matrix-folder">{split < 0 ? "Project root" : path.slice(0, split)}</span>
      </span>
    </span>
  );
}

function status(n: FileNode) {
  if (n.analysisStatus !== "analyzed") return n.analysisStatus;
  if (n.metrics.inCycle) return "In cycle";
  if (n.metrics.isOrphanCandidate) return "Orphan candidate";
  return n.metrics.fanIn + n.metrics.fanOut ? "Connected" : "No local links";
}

export function FileRow({ file, table }: { file: FileNode; table: GraphTableProps }) {
  const { id, metrics, category } = file;
  const selected = table.selectedNodeId === id;
  return (
    <Button
      className="matrix-item"
      variant="row"
      aria-pressed={selected}
      data-file={id}
      onClick={() => table.onSelectNode(id)}
    >
      <span className="matrix-name">
        <FileLabel path={file.path} file={file} />
        <TechnologyMark file={file} />
        {table.pinned.has(id) && <FontAwesomeIcon icon={faThumbtack} title="Pinned" />}
        {selected && <FontAwesomeIcon icon={faCheck} title="Selected" />}
      </span>
      <span className="matrix-metrics">
        <span>{CATEGORY_VISUAL_META[category]?.label ?? category}</span>
        <span>
          <b>{metrics.fanIn}</b> <span aria-hidden="true">in</span>
          <span className="sr-only">dependents</span>
        </span>
        <span>
          <b>{metrics.fanOut}</b> <span aria-hidden="true">out</span>
          <span className="sr-only">imports</span>
        </span>
      </span>
      <span className="matrix-state" data-alert={metrics.inCycle || metrics.isOrphanCandidate}>
        <span>{status(file)}</span>
        {table.path.has(id) && <span>Step {table.path.get(id)}</span>}
        {table.marks.get(id)}
      </span>
    </Button>
  );
}

export function LinkRow({
  edge,
  table,
  files,
}: {
  edge: RelationshipEdge;
  table: GraphTableProps;
  files: Map<string, FileNode>;
}) {
  const active = table.selectedEdgeId === edge.id;
  return (
    <Button
      variant="row"
      className="matrix-item matrix-link"
      data-link={edge.id}
      aria-pressed={active}
      onClick={() => table.openLink(edge.id)}
    >
      <FileLabel path={edge.source} file={files.get(edge.source)} />
      <span className="matrix-to">
        <FontAwesomeIcon icon={faArrowTurnUp} rotation={90} />
        <span className="sr-only">to</span>
        <FileLabel path={edge.target} file={files.get(edge.target)} />
      </span>
      <span className="matrix-state" data-alert={edge.inCycle}>
        <FontAwesomeIcon icon={active ? faCheck : faArrowRight} />
        <span>{edge.kinds.map((k) => k.replace(/[-_]/g, " ")).join(", ")}</span>
        <span>{edge.confidence}</span>
        {edge.inCycle && <span>In cycle</span>}
      </span>
    </Button>
  );
}
