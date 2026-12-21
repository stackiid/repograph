import { Button } from "@/shared/ui/controls/Button";
import type { ProjectGraph } from "@/core/contracts/types";
export interface Navigation {
  graph: ProjectGraph;
  onSelectNode: (id: string) => void;
  onOpenSourceAtLine: (fileId: string, line: number) => void;
}
export function LocationActions({
  fileId,
  line,
  column,
  label = "Source",
  graph,
  onSelectNode,
  onOpenSourceAtLine,
}: Navigation & { fileId: string; line: number; column?: number; label?: string }) {
  const available = Object.prototype.hasOwnProperty.call(graph.sourceContents, fileId);
  return (
    <div className="flex flex-wrap gap-2 text-xs">
      <Button
        className="break-all text-left text-[var(--accent-primary)] underline"
        onClick={() => onSelectNode(fileId)}
        type="button"
      >
        {fileId}
      </Button>
      <Button
        type="button"
        className="underline disabled:no-underline text-[var(--text-secondary)]"
        disabled={!available}
        onClick={() => onOpenSourceAtLine(fileId, line)}
      >
        {available ? label : "Source unavailable"} · L{line}
        {column ? ":" + column : ""}
      </Button>
    </div>
  );
}
