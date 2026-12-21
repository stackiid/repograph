import { Select, Choice } from "@/shared/ui/controls/Select";
import { Button } from "@/shared/ui/controls/Button";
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
        <Select
          aria-label="Mermaid direction"
          value={dir}
          onValueChange={(choiceValue) => {
            const next = directions.find((d) => d === choiceValue);
            if (next) pick(next);
          }}
        >
          {directions.map((d) => (
            <Choice value={d} key={d}>
              {labels[d]}
            </Choice>
          ))}
        </Select>
        <Button onClick={() => job.copy(doc.text)}>Copy</Button>
        <Button onClick={() => job.download(".mmd", doc.text, "text/plain")}>Download .mmd</Button>
      </div>
      <p>{doc.notice}</p>
    </section>
  );
}
