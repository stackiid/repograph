import { useMemo } from "react";
import { testRelationships, type TestLink } from "@/core/testing/relationships";
import { Location, Records, type InsightProps } from "./common";
export function TestsPanel(nav: InsightProps) {
  const { graph, file } = nav;
  const data = useMemo(() => testRelationships(graph.nodes, graph.edges), [graph]);
  const selected = data.tests.has(file.id),
    rows = (selected ? data.byTest : data.bySource).get(file.id) ?? [];
  const render = (r: TestLink) => (
    <>
      <strong>
        {r.reason} · {r.confidence}
      </strong>
      <p>{r.convention}. Confidence describes the evidence for the link.</p>
      <Location nav={nav} id={r.test} line={r.line} column={r.column} />
      Candidate source
      <Location nav={nav} id={r.source} />
    </>
  );
  return (
    <>
      <h3>
        {selected ? "Source candidates for this test" : "Related test candidates"} ({rows.length})
      </h3>
      <p>
        Test naming and imports suggest files to review. An import may be setup code. This does not
        establish that a file was exercised or that any assertion ran.
      </p>
      {data.ambiguous.has(file.id) && (
        <p>Multiple source files share the name. Name-only matching was skipped.</p>
      )}
      <Records
        items={rows}
        render={render}
        empty="No links established for this file. Custom naming and indirect imports may be missed."
      />
      <h3>Test file candidates ({data.tests.size})</h3>
      <Records
        items={[...data.tests.entries()]}
        render={([id, rule]) => (
          <>
            {rule} · {data.byTest.get(id)?.length ?? 0} links{" "}
            {data.ambiguous.has(id) && " · ambiguous name"}
            <Location nav={nav} id={id} />
          </>
        )}
      />
    </>
  );
}
