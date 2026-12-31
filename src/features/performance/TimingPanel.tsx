import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { stageNames, type Stage, type Timings } from "@/core/performance/session";
import "./performance.css";

const phases: Stage[] = [
  "extractionMs",
  "parsingMs",
  "resolutionMs",
  "constructionMs",
  "metricsMs",
];
const operations: Stage[] = ["layoutMs", "renderMs", "filterMs", "searchMs", "saveMs", "exportMs"];

function Reading({ stage, data }: { stage: Stage; data: Timings }) {
  const ms = data[stage];
  return (
    <dd data-stage={stage} data-ms={ms}>
      {ms === undefined ? "Not measured" : ms.toFixed(1) + " ms"}
    </dd>
  );
}

function Breakdown({ stages, title, data }: { stages: Stage[]; title: string; data: Timings }) {
  const peak = Math.max(...stages.map((key) => data[key] ?? 0));
  return (
    <div className="timing-group">
      <h4>{title}</h4>
      <dl className="rg-timings">
        {stages.map((key) => {
          const ms = data[key];
          return (
            <div key={key}>
              <dt>{stageNames[key]}</dt>
              <Reading data={data} stage={key} />
              {ms !== undefined && (
                <span className="timing-track" aria-hidden="true">
                  <span style={{ width: (peak ? (ms / peak) * 100 : 0) + "%" }} />
                </span>
              )}
            </div>
          );
        })}
      </dl>
    </div>
  );
}

export function TimingPanel({ data }: { data: Timings }) {
  return (
    <section className="timings" aria-label="Local performance">
      <div className="timing-summary">
        <div>
          <h3>Local performance</h3>
          <p>
            Analysis times are saved with the graph. Recent actions show the latest timings in this
            tab. No telemetry is sent.
          </p>
        </div>
        <dl>
          <dt>{stageNames.totalMs}</dt>
          <Reading stage="totalMs" data={data} />
        </dl>
      </div>
      <div className="timing-groups">
        <Breakdown title="Analysis stages" stages={phases} data={data} />
        <Breakdown title="Recent actions" stages={operations} data={data} />
      </div>
      <Disclosure>
        <summary>How to read these times</summary>
        <p>
          Each bar compares a duration with the longest time in its own group. Graph construction is
          part of resolution, so the timings overlap. Rendering spans the end of layout to two
          animation frames. A saved graph may show analysis times from another device.
        </p>
        <p>
          Try a search, save or export, then reopen Diagnostics to refresh these values. Export
          timing ends when the browser receives the download request.
        </p>
      </Disclosure>
    </section>
  );
}
