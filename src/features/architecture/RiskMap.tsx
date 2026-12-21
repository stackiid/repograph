import { SearchField } from "@/shared/ui/controls/SearchField";
import { Button } from "@/shared/ui/controls/Button";
import { useMemo, useState } from "react";
import { riskMap, signals } from "@/core/architecture/risk";
import type { Navigation } from "./navigation";
import { PagedList } from "./PagedList";
import { EdgeLink } from "./EdgeLink";
export function RiskMap({ data, metric, inspect, page }: Navigation) {
  const { rows, threshold } = useMemo(() => riskMap(data), [data]);
  const [selected, pick] = useState(""),
    [query, search] = useState("");
  const matches = rows.filter((r) => r.node.id.toLowerCase().includes(query.toLowerCase()));
  const current = matches.find((r) => r.node.id === selected) ?? matches[0];
  const id = current?.node.id;
  return (
    <>
      <p className="ar-note">
        Prioritize review by the number of observed signals. Each column counts once. No signal
        establishes a defect or security issue. X marks complexity. A dash means no measured signal.
        N/A means no syntax measurement.
      </p>
      <div className="ar-risk">
        <section>
          <label>
            Filter risk map
            <SearchField type="search" value={query} onChange={(e) => search(e.target.value)} />
          </label>
          <div className="ar-matrix">
            <div className="ar-cells ar-labels" aria-hidden="true">
              <span>File</span>
              {signals.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
            <PagedList
              items={matches}
              render={({ node: n, reasons: r }) => (
                <Button
                  className="ar-cells"
                  key={n.id}
                  aria-pressed={n.id === id}
                  onClick={() => pick(n.id)}
                  aria-label={n.id + ", " + r.size + " signals. " + [...r.keys()].join(", ")}
                >
                  <span>{n.id}</span>
                  {signals.map((s, i) => (
                    <b key={s} className={r.has(s) ? "ar-lit lit-" + i : ""}>
                      {r.has(s)
                        ? s === "Complexity"
                          ? "X"
                          : s.slice(0, 1)
                        : s === "Complexity" && !n.branches
                          ? "N/A"
                          : "-"}
                    </b>
                  ))}
                </Button>
              )}
            />
          </div>
        </section>
        {current && (
          <section>
            <h3>{id}</h3>
            <p>{current.reasons.size} of 5 review signals</p>
            {[...current.reasons].map(([s, why]) => (
              <div className="ar-finding" key={s}>
                <b>{s}</b>
                <p>{why}</p>
              </div>
            ))}
            {!current.reasons.size && (
              <p className="ar-note">
                No measured signals. Coverage depends on supported syntax and configured rules.
              </p>
            )}
            {id && (
              <Button className="ar-link" onClick={() => metric(id)}>
                Inspect metrics and edges →
              </Button>
            )}
            {current.node.metrics.inCycle && (
              <Button className="ar-link" onClick={() => page("Cycles")}>
                Review cycle groups →
              </Button>
            )}
            <PagedList
              items={data.local.filter((u) => u.sourceFileId === id)}
              empty=""
              render={(u) => (
                <p key={u.id}>
                  L{u.line} · {u.specifier} · {u.reason}
                </p>
              )}
            />
            <PagedList
              items={data.policy.violations.filter((v) => v.edge.source === id)}
              empty=""
              render={(v) => (
                <div key={v.kind + v.edge.id}>
                  <p>{v.reason}</p>
                  <EdgeLink edge={v.edge} inspect={inspect} />
                </div>
              )}
            />
          </section>
        )}
      </div>
      <p className="ar-note">
        Hub threshold {threshold} = higher of 3 or 75% of the largest directed degree rounded up.
        Complexity starts at 10 decisions or 4 nesting levels. Cycle membership, a non-package
        unresolved import or an outgoing rule finding each adds a signal.
      </p>
    </>
  );
}
