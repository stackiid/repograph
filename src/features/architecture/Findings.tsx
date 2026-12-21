import { SearchField } from "@/shared/ui/controls/SearchField";
import { Button } from "@/shared/ui/controls/Button";
import { useState } from "react";
import { EdgeLink } from "./EdgeLink";
import type { Navigation } from "./navigation";
import { PagedList } from "./PagedList";
import type { evaluateRules } from "@/core/rules/evaluate";
export function PolicyResults({
  result: r,
  inspect,
}: {
  result: ReturnType<typeof evaluateRules>;
  inspect: Navigation["inspect"];
}) {
  return (
    <>
      <p>
        {r.violations.length} rule {r.violations.length === 1 ? "finding" : "findings"} · Layer
        checks {r.layerChecks} · Boundary checks {r.boundaryChecks}
      </p>
      <p className="ar-note">
        {r.excludedEdges} edges excluded · {r.exceptedEdges} directional exceptions applied. Only
        edges with both endpoints mapped are checked.
      </p>
      {r.warnings.length > 0 && (
        <div className="ar-warn">
          <PagedList items={r.warnings} render={(w) => <p key={w}>{w}</p>} size={6} />
        </div>
      )}
      <PagedList
        items={r.violations}
        empty={
          r.layerChecks + r.boundaryChecks
            ? "No violations on checked edges."
            : "No dependency rules evaluated."
        }
        render={(v) => (
          <div key={v.kind + v.edge.id} className="ar-finding">
            <b>{v.kind}</b> · {v.reason}
            <EdgeLink edge={v.edge} inspect={inspect} />
          </div>
        )}
      />
    </>
  );
}
export function Findings({ data: d, inspect, source, metric }: Navigation) {
  const [query, search] = useState("");
  const match = (file: string, name: string) =>
    (file + " " + name).toLowerCase().includes(query.toLowerCase());
  const go = (file: string, line: number) =>
    Object.prototype.hasOwnProperty.call(d.graph.sourceContents, file)
      ? source(file, line)
      : metric(file);
  return (
    <>
      <section>
        <h3>Architecture rules</h3>
        <PolicyResults result={d.policy} inspect={inspect} />
      </section>
      <label>
        Filter candidates and unresolved imports
        <SearchField
          type="search"
          value={query}
          placeholder="File, symbol or import"
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <div className="ar-grid">
        <section>
          <h3>Unused candidates · {d.candidates.length}</h3>
          <p className="ar-note">
            Review before acting. Dynamic registration, reflection and external consumers may hide
            use. Tests, routes and active entries are protected.
          </p>
          {(!d.graph.references || !d.graph.optionsUsed.includeSymbolEdges) && (
            <p className="ar-warn">
              Export checks unavailable. Reimport with reference indexing enabled.
            </p>
          )}
          <PagedList
            items={d.candidates.filter((c) => match(c.file, c.name))}
            render={(c, i) => (
              <Button className="ar-edge" key={i} onClick={() => go(c.file, c.line)}>
                <span>
                  {c.file} · L{c.line} · {c.name}
                </span>
                <small>{c.reason}</small>
              </Button>
            )}
          />
        </section>
        <section>
          <h3>Unresolved local imports · {d.local.length}</h3>
          <p className="ar-note">
            Includes ambiguous and unsupported expressions. External packages are counted
            separately.
          </p>
          <PagedList
            items={d.local.filter((u) => match(u.sourceFileId, u.specifier))}
            render={(u) => (
              <Button className="ar-edge" key={u.id} onClick={() => go(u.sourceFileId, u.line)}>
                <span>
                  {u.sourceFileId} · L{u.line} · {u.specifier}
                </span>
                <small>{u.explanation}</small>
              </Button>
            )}
          />
        </section>
      </div>
    </>
  );
}
