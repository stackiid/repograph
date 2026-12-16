import { useState, useMemo } from "react";
import { directions, mermaidDocument, type Direction } from "@/core/export/mermaid";
import type { FileNode, RelationshipEdge } from "@/core/contracts/types";
import type { useExport } from "./useExport";
type Props = { files: FileNode[]; edges: RelationshipEdge[]; job: ReturnType<typeof useExport> };
export function MermaidPanel({ files, edges, job }: Props) {
  const [dir, pick] = useState<Direction>("LR");
  const doc = useMemo(() => mermaidDocument(files, edges, dir), [files, edges, dir]);
  const labels = {
    LR: "Left to right",
    RL: "Right to left",
    TB: "Top to bottom",
    BT: "Bottom to top",
  };
  return (
    <section className="rg-box">
      <h3>Mermaid flowchart</h3>
      <div className="rg-actions">
        <select
          aria-label="Mermaid direction"
          value={dir}
          onChange={(e) => {
            const next = directions.find((d) => d === e.target.value);
            if (next) pick(next);
          }}
        >
          {directions.map((d) => (
            <option value={d} key={d}>
              {labels[d]}
            </option>
          ))}
        </select>
        <button onClick={() => job.copy(doc.text)}>Copy</button>
        <button onClick={() => job.download(".mmd", doc.text, "text/plain")}>Download .mmd</button>
      </div>
      <p>{doc.notice}</p>
    </section>
  );
}
