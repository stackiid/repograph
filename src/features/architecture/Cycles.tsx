import { useState } from "react";
import { cycleWitness } from "@/core/graph/cycleWitness";
import type { CycleGroup } from "@/core/contracts/types";
import { PagedList } from "./PagedList";
import { EdgeLink } from "./EdgeLink";
import type { Navigation } from "./navigation";
function Group({ group, nav }: { group: CycleGroup; nav: Navigation }) {
  const [first, setFirst] = useState("");
  const links = group.edgeIds.map((id) => nav.data.edges.get(id)!);
  const edge = links.find((e) => e.id === first);
  const path = edge ? cycleWitness(edge.source, links, edge.target) : group.cyclePath;
  return (
    <section>
      <h3>
        {group.id} · {group.nodeIds.length} members · {links.length} internal dependencies
      </h3>
      <p className="ar-note">Exact closed path through the selected dependency</p>
      <p className="ar-path" role="status">
        {path.join(" → ")}
      </p>
      <h4>All members</h4>
      <div className="ar-tools">
        <PagedList
          items={group.nodeIds}
          render={(id) => (
            <button className="ar-button" key={id} onClick={() => nav.metric(id)}>
              {id}
            </button>
          )}
        />
      </div>
      <h4>Internal dependencies</h4>
      <PagedList
        items={links}
        render={(e) => (
          <div className="ar-pair" key={e.id}>
            <EdgeLink edge={e} inspect={nav.inspect} />
            <button
              aria-pressed={first === e.id}
              className="ar-button"
              onClick={() => setFirst(e.id)}
            >
              Trace loop
            </button>
          </div>
        )}
      />
    </section>
  );
}
export function Cycles(nav: Navigation) {
  const groups = nav.data.graph.cycles;
  const [index, choose] = useState(0);
  if (!groups.length) return <p>No cycles found in the resolved dependencies.</p>;
  return (
    <>
      <p className="ar-note">
        Each group is a strongly connected component. Several closed paths can share one group.
        Select a dependency to see the source evidence.
      </p>
      <label>
        Cycle group
        <select value={index} onChange={(e) => choose(Number(e.target.value))}>
          {groups.map((c, i) => (
            <option key={c.id} value={i}>
              {c.id} · {c.nodeIds[0]}
            </option>
          ))}
        </select>
      </label>
      <Group group={groups[index]} nav={nav} key={index} />
    </>
  );
}
