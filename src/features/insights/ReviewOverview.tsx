import { TechChips } from "../technologies/Chips";
import { LanguageMix } from "../graph-explorer/LanguageMix";
import { useMemo } from "react";
import { Button } from "@/shared/ui/controls/Button";
import { riskMap } from "@/core/architecture/risk";
import { dashboard } from "@/core/architecture/dashboard";
import { changeImpact } from "@/core/impact/changeImpact";
import { Location, type InsightProps } from "./common";
import type { Health } from "./ReviewRail";

export function ReviewOverview({
  nav,
  impact,
  health,
}: {
  nav: InsightProps;
  impact: (id: string) => void;
  health: Health;
}) {
  const { graph, file } = nav;
  const risks = useMemo(
    () => riskMap(dashboard(graph)).rows.filter((row) => row.reasons.size > 0),
    [graph],
  );
  const change = useMemo(() => changeImpact(graph, file.id), [graph, file.id]);
  const cycle = graph.cycles[0];
  return (
    <div className="review-overview">
      <div className="review-counts">
        <Button onClick={() => impact(file.id)}>
          <span>Change impact</span>
          <strong>{change.direct.length + change.transitive.length}</strong>potential dependents
        </Button>
        <Button onClick={() => health("Risk map")}>
          <span>Risk signals</span>
          <strong>{risks.length}</strong>files to review
        </Button>
        <Button onClick={() => health("Cycles")}>
          <span>Cycles found</span>
          <strong>{graph.cycles.length}</strong>connected groups
        </Button>
      </div>
      <h3>What could change with {file.name}?</h3>
      <p>
        {change.direct.length} direct and {change.transitive.length} indirect dependents across the
        project. These paths include inferred links. Verify each use before editing.
      </p>
      <div className="ins-actions">
        <Button variant="primary" onClick={() => impact(file.id)}>
          Trace impact
        </Button>
        <Location nav={nav} id={file.id} line={1} />
      </div>
      <h3>Files worth reviewing</h3>
      <p>
        Ranked by observed signals. Check the evidence in source before deciding whether a change is
        needed.
      </p>
      {!risks.length && <p>No signals reached the project thresholds.</p>}
      {risks.slice(0, 4).map(({ node, reasons }) => (
        <div className="review-signal" key={node.id}>
          <div>
            <b>{node.name}</b>
            <span>{[...reasons.keys()].join(" · ")}</span>
          </div>
          <p>{[...reasons.values()][0]}</p>
          <div className="ins-actions">
            <Button onClick={() => impact(node.id)}>Check impact</Button>
            <Location nav={nav} id={node.id} line={1} />
          </div>
        </div>
      ))}
      <h3>Dependency cycles</h3>
      {cycle ? (
        <>
          <p>
            One closed path in the resolved graph. Check the imports to see whether they run at the
            same time.
          </p>
          <code>{cycle.cyclePath.join(" → ")}</code>
          <div>
            <Button onClick={() => health("Cycles")}>Review cycle paths</Button>
          </div>
        </>
      ) : (
        <p>No closed paths were resolved. Runtime dependencies may still be missing.</p>
      )}
      <LanguageMix graph={graph} />
      <TechChips graph={graph} />
    </div>
  );
}
