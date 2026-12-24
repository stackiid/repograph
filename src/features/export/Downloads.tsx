import { Button } from "@/shared/ui/controls/Button";
import { Checkbox } from "@/shared/ui/controls/Checkbox";
import { useState } from "react";
import type { ProjectGraph, RelationshipEdge } from "@/core/contracts/types";
import type { useExport } from "./useExport";
interface Props {
  graph: ProjectGraph;
  edges: RelationshipEdge[];
  job: ReturnType<typeof useExport>;
}
export function Downloads({ graph, job }: Omit<Props, "edges">) {
  const [source, choose] = useState(false);
  const count = Object.keys(graph.sourceContents).length;
  function snapshot(kind: "bundle" | "json") {
    const includeSource = source && count > 0;
    choose(false);
    job.run(
      { kind, graph: includeSource ? graph : { ...graph, sourceContents: {} }, includeSource },
      kind === "bundle" ? ".repograph" : ".repograph.json",
    );
  }
  return (
    <section className="rg-box">
      <h3>Project data</h3>
      <div className="rg-actions">
        <Button onClick={() => snapshot("bundle")}>Download .repograph</Button>
        <Button onClick={() => snapshot("json")}>Download JSON</Button>
      </div>
      <label className="rg-consent">
        <Checkbox
          checked={source}
          disabled={!count}
          type="checkbox"
          onChange={(e) => choose(e.target.checked)}
        />
        Include source in the next snapshot ({count} files)
      </label>
      <p>
        {!count
          ? "No retained source. Reimport a ZIP to include text."
          : source
            ? "Source and snippets can contain secrets. Only share with trusted recipients."
            : "Analysis only. Paths, identifiers and project rules may still be private."}
      </p>
      <p>
        Both snapshot formats contain the full graph. Source is excluded from reports, diagrams and
        CSV.
      </p>
    </section>
  );
}
export function Inventories({ graph, edges, job }: Props) {
  return (
    <section className="rg-inventories">
      <h3>Documentation</h3>
      <div className="rg-actions">
        <Button
          onClick={() =>
            job.run(
              { kind: "markdown", graph: { ...graph, sourceContents: {} } },
              "-architecture.md",
            )
          }
        >
          Architecture Doc (.md)
        </Button>
        <Button onClick={() => job.run({ kind: "csv", edges }, "-edges.csv")}>
          Edge Inventory (.csv)
        </Button>
      </div>
      <p>
        Markdown covers the whole project. Choose Entire or Selected part for PNG. SVG, Mermaid and
        CSV use the filtered files and links before grouping.
      </p>
    </section>
  );
}
