import { useState } from "react";
import { readSource } from "@/core/source/document";
import type { ProjectGraph } from "@/core/contracts/types";
import { SourceReader } from "./SourceReader";
import { Button } from "@/shared/ui/controls/Button";

export function SourcePane({
  graph,
  selected,
  close,
}: {
  graph: ProjectGraph;
  selected: string | null;
  close: () => void;
}) {
  const [target, go] = useState({ id: selected, line: 1 });
  const file = graph.nodes.find((n) => n.id === target.id);
  return (
    <section className="source-dialog source-pane" aria-label="Workspace source">
      {file ? (
        <SourceReader
          graph={graph}
          file={file}
          highlightedLine={target.line}
          sourceText={readSource(graph, file.id)}
          open={(id, line) => go({ id, line })}
          onJumpToLine={(line) => go({ ...target, line })}
          onClose={close}
        />
      ) : (
        <div className="source-empty">
          <h2>Select a file to read its source</h2>
          <p>Choose a name in Files, Graph or Table. Source stays on this device.</p>
          <Button onClick={close}>Back to graph</Button>
        </div>
      )}
    </section>
  );
}
