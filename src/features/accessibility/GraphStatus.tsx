import { Notification } from "@/shared/ui/feedback/Notification";
import type { ProjectGraph } from "@/core/contracts/types";
export function GraphStatus({
  files,
  links,
  file,
  edge,
  graph,
}: {
  files: number;
  links: number;
  file: string | null;
  edge: string | null;
  graph: ProjectGraph;
}) {
  const relation = edge ? graph.edges.find((item) => item.id === edge) : null;
  return (
    <Notification as="div" className="sr-only" role="status" aria-atomic="true">
      {files} visible {files === 1 ? "file" : "files"} and {links}{" "}
      {links === 1 ? "relationship" : "relationships"}.{" "}
      {file
        ? "Selected file " + file
        : relation
          ? "Selected relationship from " + relation.source + " to " + relation.target
          : "No selection."}
    </Notification>
  );
}
