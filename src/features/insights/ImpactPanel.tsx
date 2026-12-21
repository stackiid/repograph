import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { useMemo, useState } from "react";
import { changeImpact } from "@/core/impact/changeImpact";
import { type InsightProps, Location, Records } from "./common";
type Impact = ReturnType<typeof changeImpact>;
function Dependent({ nav, data, id }: { nav: InsightProps; data: Impact; id: string }) {
  const [shown, show] = useState(false);
  const uses = data.uses.get(id) ?? [];
  return (
    <>
      <Location nav={nav} id={id} />
      <Disclosure onToggle={(e) => show(e.currentTarget.open)}>
        <summary>
          {data.distance.get(id)} hop{data.distance.get(id) !== 1 && "s"} · {uses.length} indexed
          use{uses.length !== 1 && "s"} · Inspect dependency path
        </summary>
        {shown && (
          <>
            <Records
              items={data.path(id)}
              render={(e) => (
                <>
                  <strong>
                    {e.source} uses {e.target}
                  </strong>{" "}
                  · {e.kinds.join(", ")} · {e.confidence}
                  <Location
                    nav={nav}
                    id={e.source}
                    line={e.evidence[0]?.line}
                    column={e.evidence[0]?.column}
                  />
                </>
              )}
            />
            <h4>Potentially affected symbols</h4>
            <Records
              items={uses}
              empty="No closer cross-file symbol use was resolved."
              render={(r) => {
                const target = r.targetId ? data.symbols.get(r.targetId) : undefined;
                const owner = r.ownerId ? data.symbols.get(r.ownerId) : undefined;
                return (
                  <>
                    {owner?.symbol.name ?? "Module scope"} uses {r.name} · {r.confidence}
                    <Location nav={nav} id={r.fileId} line={r.line} column={r.column} />
                    {target && (
                      <>
                        Definition of {target.symbol.name}
                        <Location
                          nav={nav}
                          id={target.file.id}
                          line={target.symbol.line}
                          column={target.symbol.column}
                        />
                      </>
                    )}
                  </>
                );
              }}
            />
          </>
        )}
      </Disclosure>
    </>
  );
}
export function ImpactPanel(nav: InsightProps) {
  const data = useMemo(() => changeImpact(nav.graph, nav.file.id), [nav.graph, nav.file.id]);
  const dependent = (id: string) => <Dependent key={id} nav={nav} data={data} id={id} />;
  return (
    <>
      <h3>Static change impact</h3>
      <p>
        Follow all resolved file links backwards, including inferred links, regardless of canvas
        filters. Each dependent appears once at its shortest distance. Open it to see a path toward
        the selected file and indexed uses of nearer dependencies. Runtime behavior may differ.
      </p>
      <h3>Direct dependents ({data.direct.length})</h3>
      <Records items={data.direct} render={dependent} />
      <h3>Transitive dependents ({data.transitive.length})</h3>
      <Records items={data.transitive} render={dependent} />
      <h3>Related test candidates ({data.tests.length})</h3>
      <p>
        Test files on dependency paths or associated by name with a file in this set. No tests were
        executed.
      </p>
      <Records items={data.tests} render={(id) => <Location nav={nav} id={id} />} />
      <h3>Untraced local or dynamic references ({data.unresolved.length})</h3>
      <Records
        items={data.unresolved}
        render={(r) => (
          <>
            {r.specifier} · {r.reason} · {r.explanation}
            <Location nav={nav} id={r.sourceFileId} line={r.line} column={r.column} />
          </>
        )}
      />
    </>
  );
}
