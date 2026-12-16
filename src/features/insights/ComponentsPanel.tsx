import { useMemo } from "react";
import type { Finding } from "@/core/components/inspectSyntax";
import { componentMap } from "@/core/components/componentMap";
import { Records, Location, type InsightProps } from "./common";
export function ComponentsPanel(nav: InsightProps) {
  const data = useMemo(() => componentMap(nav.graph, nav.file), [nav.graph, nav.file]);
  const render = (row: Finding) => (
    <>
      <strong>
        {row.kind} · {row.label}
      </strong>{" "}
      · {row.confidence}
      <p>{row.reason}</p>
      <Location nav={nav} id={row.file} line={row.line} column={row.column} />
      {row.target && (
        <div>
          Definition
          <Location nav={nav} {...row.target} />
        </div>
      )}
    </>
  );
  return (
    <>
      <p>
        Static JSX, hooks, contexts, stores and routes for the focus file. Conditional rendering,
        dynamic components, wrappers, spreads and provider selection can change runtime behavior.
        Prop names come only from explicit JSX in the selected file.
      </p>
      {data.note && <p>{data.note}</p>}
      {(!nav.graph.references || !nav.graph.optionsUsed.includeSymbolEdges) && (
        <p>Reimport with symbol relationships enabled to see indexed composition.</p>
      )}
      <h3>Composition and dependencies ({data.outgoing.length})</h3>
      <Records items={data.outgoing} render={render} />
      <h3>Consumers in other files ({data.incoming.length})</h3>
      <Records items={data.incoming} render={render} />
      <h3>Framework evidence ({data.rows.length + data.routes.length})</h3>
      {data.routes.map((r) => (
        <p key={r.label}>
          {r.label} · {r.method} · {r.confidence}
        </p>
      ))}
      <Records
        items={data.rows}
        render={render}
        empty="No additional framework calls identified."
      />
    </>
  );
}
