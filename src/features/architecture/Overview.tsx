import { Button } from "@/shared/ui/controls/Button";
import type { Navigation, Screen } from "./navigation";
export function Overview({ data: d, page, metric }: Navigation) {
  const { graph: g, policy: p } = d;
  const coverage = g.nodes.length;
  const tiles: [string, number, Screen][] = [
    ["Files", coverage, "Metrics"],
    ["Dependencies", g.edges.length, "Metrics"],
    ["Cycle groups", g.cycles.length, "Cycles"],
    ["Unresolved local", d.local.length, "Findings"],
    ["Rule findings", p.violations.length, "Findings"],
    ["Unused candidates", d.candidates.length, "Findings"],
  ];
  return (
    <>
      <div className="ar-tiles">
        {tiles.map(([title, count, target]) => (
          <Button key={title} onClick={() => page(target)}>
            <span>{title}</span>
            <strong>{count}</strong>
          </Button>
        ))}
      </div>
      <div className="ar-grid">
        <section>
          <h3>Language distribution</h3>
          <p className="ar-note">All retained files, including metadata</p>
          {d.languages.map(([name, value]) => (
            <div className="ar-bar" key={name}>
              <span>{name}</span>
              <div>
                <i style={{ width: (100 * value) / coverage + "%" }} />
              </div>
              <b>{value}</b>
            </div>
          ))}
        </section>
        <section>
          <h3>Most connected files</h3>
          <p className="ar-note">Directed degree · incoming plus outgoing neighbors</p>
          {d.ranked.slice(0, 6).map((n) => (
            <Button className="ar-row" key={n.id} onClick={() => metric(n.id)}>
              <span>{n.id}</span>
              <b>{n.metrics.fanIn + n.metrics.fanOut}</b>
            </Button>
          ))}
        </section>
        <section>
          <h3>Analysis coverage</h3>
          <p>
            {g.summary.analyzedFiles} analyzed · {g.summary.parseErrorCount} parser errors ·{" "}
            {g.summary.metadataOnlyFiles} metadata only
          </p>
          <p>
            {g.summary.externalImportCount} external imports · {g.summary.excludedEntries} excluded
            entries
          </p>
          <p>
            {d.measured
              ? d.decisions + " decisions · maximum nesting " + d.maxNesting
              : "Branch measurements unavailable"}{" "}
            · {d.measured} measured files
          </p>
          <Button className="ar-link" onClick={() => page("Risk map")}>
            Review structural signals →
          </Button>
        </section>
        <section>
          <h3>Entry points and policy</h3>
          <p>
            {p.entries.size} {g.rules.entries ? "explicit" : "automatic"}{" "}
            {p.entries.size === 1 ? "entry" : "entries"} · {d.depth.distance.size} files reachable
          </p>
          <p>
            Layers {g.rules.layers.length} · Owners {g.rules.owners.length} · Policy checks{" "}
            {p.layerChecks + p.boundaryChecks}
          </p>
          {!g.rules.layers.length && !g.rules.owners.length && (
            <p className="ar-note">No dependency rules configured.</p>
          )}
          {p.warnings.length > 0 && (
            <p className="ar-warn">{p.warnings.length} coverage warnings. See Findings.</p>
          )}
          <Button className="ar-link" onClick={() => page("Rules")}>
            Edit entries and rules →
          </Button>
        </section>
      </div>
      <p className="ar-note">
        Counts use the full project before graph filters. One dependency groups all statements for a
        directed file pair. Unresolved counts exclude external packages. A file can have multiple
        findings.
      </p>
    </>
  );
}
