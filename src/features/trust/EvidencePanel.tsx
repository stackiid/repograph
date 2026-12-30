import type { ProjectGraph } from "@/core/contracts/types";
import { useMemo, useState } from "react";
import { Button } from "@/shared/ui/controls/Button";
import { Checkbox } from "@/shared/ui/controls/Checkbox";
import { triggerBrowserDownload } from "@/core/export/download";
import { coverageTotals, redactedReport } from "@/core/export/redacted";
import { maskText } from "@/core/security/secretScanner";
import type { Explorer } from "../navigation/useExplorer";
import { Explanation } from "./Explanation";
import "./trace.css";

export function EvidencePanel({
  graph,
  explorer: x,
  open,
}: {
  graph: ProjectGraph;
  explorer: Explorer;
  open: (file: string, line: number) => void;
}) {
  const [query, choose] = useState("local"),
    [limit, more] = useState(20);
  const selected = graph.edges.find((e) => e.id === x.edge);
  const counts = useMemo(() => coverageTotals(graph), [graph]);
  const unknown = graph.unresolvedImports.filter((u) =>
    query === "local" ? u.reason !== "external-package" : query === u.reason,
  );
  return (
    <div className="rg-trace">
      {selected && (
        <Explanation
          key={selected.id}
          edge={selected}
          available={typeof graph.sourceContents[selected.source] === "string"}
          open={open}
        />
      )}
      <h3>Analysis coverage</h3>
      <p>
        Project totals. Support levels and roles count statements. Missing evidence does not
        establish that code is unused.
      </p>
      <div className="rg-totals">
        {Object.entries(counts).map(([k, n]) => (
          <span key={k}>
            {k} <b>{n}</b>
          </span>
        ))}
      </div>
      <label className="ws-inline">
        <Checkbox checked={x.valuesOnly} onChange={(e) => x.setValuesOnly(e.target.checked)} />{" "}
        Value links only
      </label>
      <p>
        Filters the graph and table to value, mixed and lazy evidence. Unknown and type-only
        statements are hidden. Cycle labels, paths and metrics still describe the full analysis.
      </p>
      <Button
        onClick={() =>
          triggerBrowserDownload("coverage.json", redactedReport(graph), "application/json")
        }
      >
        Export sanitized totals
      </Button>
      <h3>Unresolved references ({unknown.length})</h3>
      <div className="flex flex-wrap gap-1">
        {[
          "local",
          "ambiguous-target",
          "dynamic-expression",
          "missing-local-target",
          "unsupported-export",
          "unsupported-alias",
          "external-package",
        ].map((r) => (
          <Button
            aria-pressed={query === r}
            key={r}
            onClick={() => {
              choose(r);
              more(20);
            }}
          >
            {r === "local" ? "All local gaps" : r.replace(/-/g, " ")}
          </Button>
        ))}
      </div>
      {!unknown.length && <p>No matching references in this category.</p>}
      {unknown.slice(0, limit).map((u) => (
        <article key={u.id}>
          <code>
            {u.sourceFileId} · {maskText(u.specifier)}
          </code>
          <p>
            {u.confidence} · {maskText(u.explanation)}
          </p>
          {typeof graph.sourceContents[u.sourceFileId] === "string" ? (
            <Button onClick={() => open(u.sourceFileId, u.line)}>Read line {u.line}</Button>
          ) : (
            <p>Source absent. Reimport the ZIP.</p>
          )}
        </article>
      ))}
      {unknown.length > limit && (
        <Button onClick={() => more(limit + 20)}>Show more references</Button>
      )}
    </div>
  );
}
