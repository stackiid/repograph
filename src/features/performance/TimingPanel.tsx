import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { stageNames, type Stage, type Timings } from "@/core/performance/session";
import "./performance.css";
export function TimingPanel({ data }: { data: Timings }) {
  return (
    <section className="ws-stack ws-ui" aria-label="Local performance">
      <h3>Local performance</h3>
      <p>
        Analysis times come from the graph. Other rows show the last completed operation in this
        tab. No telemetry is sent.
      </p>
      <dl className="rg-timings">
        {(Object.keys(stageNames) as Stage[]).map((key) => {
          const n = data[key];
          return (
            <div key={key}>
              <dt>{stageNames[key]}</dt>
              <dd data-stage={key} data-ms={n}>
                {n === undefined ? "Not measured" : n.toFixed(1) + " ms"}
              </dd>
            </div>
          );
        })}
      </dl>
      <Disclosure>
        <summary>How to read these times</summary>
        <p>
          Graph construction measures edge assembly within resolution. Rendering spans the end of
          layout to two animation frames. Times overlap and do not add up to the total. A saved
          graph can include an earlier machine’s analysis times.
        </p>
        <p>
          Try a file query, Code search, Save or a generated JSON, bundle, CSV, Markdown or PNG
          download. Reopen this panel to refresh. Export ends at the browser download request.
        </p>
      </Disclosure>
    </section>
  );
}
