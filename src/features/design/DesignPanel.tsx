import { useMemo, useState } from "react";
import { reuseMap, matchesComponent } from "@/core/design/reuseMap";
import { propReader } from "@/core/design/propEvidence";
import { Location, Records, type InsightProps } from "../insights/common";
import { UsageEvidence } from "./UsageEvidence";
import "./design.css";
export function DesignPanel(nav: InsightProps) {
  const { graph } = nav;
  const data = useMemo(() => reuseMap(graph), [graph]);
  const read = useMemo(() => propReader(graph), [graph]);
  const [query, filter] = useState(""),
    [selected, choose] = useState("");
  const rows = useMemo(
    () => data.rows.filter((row) => matchesComponent(row, query)),
    [query, data],
  );
  const current = rows.find((g) => g.definition.symbol.id === selected) ?? rows[0];
  const s = current?.definition.symbol;
  return (
    <>
      <h3>Design system relationships</h3>
      <p>
        Indexed JSX sites grouped by candidate definition and distinct consumer files, including
        same-file uses. Static bindings are estimates. Runtime switches, wrappers, render props and
        spread values can change what renders. Template consumers outside JSX are not indexed.
      </p>
      {(!graph.optionsUsed.includeSymbolEdges || !graph.references) && (
        <p role="status">Reanalyze with symbol indexing enabled for usage links.</p>
      )}
      <div className="rg-summary" aria-label="Relationship totals">
        <span>{data.rows.length} candidates</span>
        <span>{data.uses} linked JSX sites</span>
        <span>{data.unknown.length} unassigned sites</span>
      </div>
      <label>
        Find component or consumer
        <input
          type="search"
          value={query}
          maxLength={150}
          onChange={(e) => filter(e.target.value)}
        />
      </label>
      <div className="rg-reuse">
        <div role="group" aria-label="Component definitions" tabIndex={0} className="rg-components">
          <Records
            items={rows}
            empty="No matching component definitions."
            render={(g) => (
              <button aria-pressed={g === current} onClick={() => choose(g.definition.symbol.id)}>
                <strong>{g.definition.symbol.name}</strong>
                <small>{g.definition.file.path}</small>
                <span>
                  {g.consumers.size} consumer files · {g.sites.length} sites
                </span>
              </button>
            )}
          />
        </div>
        {current && s && (
          <div key={s.id} className="rg-consumers">
            <h4>
              {s.name} · {s.kind}
            </h4>
            <Location nav={nav} id={current.definition.file.id} line={s.line} column={s.column} />
            <p>
              {current.framework
                ? current.framework.framework + " · " + current.framework.explanation
                : "Static declaration. Design-system membership is unverified."}
            </p>
            <Records
              items={current.sites}
              empty="No indexed JSX consumers for this declaration."
              render={(site) => (
                <UsageEvidence key={site.ref.id} nav={nav} site={site} read={read} />
              )}
            />
          </div>
        )}
      </div>
      <details>
        <summary>Unassigned JSX sites ({data.unknown.length})</summary>
        <Records
          items={data.unknown}
          render={(site) => <UsageEvidence key={site.ref.id} site={site} nav={nav} read={read} />}
        />
      </details>
      <details>
        <summary>Framework declarations ({data.adapters.length})</summary>
        <Records
          items={data.adapters}
          render={({ id, item }) => (
            <>
              <strong>
                {item.label} · {item.framework}
              </strong>{" "}
              · {item.confidence}
              <p>
                {item.method} · {item.explanation}
              </p>
              <Location nav={nav} id={id} line={item.line} column={item.column} />
            </>
          )}
        />
      </details>
    </>
  );
}
