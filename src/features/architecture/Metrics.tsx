import { SearchField } from "@/shared/ui/controls/SearchField";
import { Button } from "@/shared/ui/controls/Button";
import { useState } from "react";
import type { Navigation } from "./navigation";
import { MetricDetail } from "./MetricDetail";
import { PagedList } from "./PagedList";
export function Metrics({ nav, selected }: { nav: Navigation; selected: string }) {
  const [query, search] = useState("");
  const d = nav.data;
  const matches = d.ranked.filter((n) => n.id.toLowerCase().includes(query.toLowerCase()));
  const node = d.files.get(selected) ?? matches[0];
  return (
    <div className="ar-split">
      <section>
        <h3>File metrics</h3>
        <p className="ar-note">Ranked by centrality across all retained files.</p>
        <label>
          Find a file
          <SearchField type="search" value={query} onChange={(e) => search(e.target.value)} />
        </label>
        <div className="ar-files">
          <PagedList
            items={matches}
            render={(n) => (
              <Button
                className="ar-row"
                aria-pressed={n.id === node?.id}
                key={n.id}
                onClick={() => nav.metric(n.id)}
              >
                <span>{n.id}</span>
                <b>{n.metrics.centralityScore}</b>
              </Button>
            )}
          />
        </div>
      </section>
      {node && <MetricDetail nav={nav} node={node} key={node.id} />}
    </div>
  );
}
