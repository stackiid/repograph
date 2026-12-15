import { useEffect, useState } from "react";
import { useDialogFocus } from "@/shared/hooks/useDialogFocus";
import type { ProjectGraph } from "@/core/contracts/types";
import { dashboard, type Dashboard } from "@/core/architecture/dashboard";
import { screens, type Navigation, type Screen } from "./navigation";
import { Overview } from "./Overview";
import { Cycles } from "./Cycles";
import { Findings } from "./Findings";
import { Metrics } from "./Metrics";
import { RiskMap } from "./RiskMap";
import { RuleEditor } from "./RuleEditor";
import "./architecture.css";
type Props = {
  graph: ProjectGraph;
  close: () => void;
  apply: (g: ProjectGraph) => void;
  inspect: Navigation["inspect"];
  source: Navigation["source"];
};
export function ArchitectureDialog({ graph, close, apply, inspect, source }: Props) {
  const ref = useDialogFocus(true, close);
  const [screen, page] = useState<Screen>("Overview"),
    [selected, select] = useState("");
  const [state, setState] = useState<{ data?: Dashboard; error?: string }>({});
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const job = window.setTimeout(() => {
      try {
        setState({ data: dashboard(graph) });
      } catch (err) {
        setState({
          error: err instanceof Error ? err.message : "Unable to calculate architecture results.",
        });
      }
    }, 0);
    return () => window.clearTimeout(job);
  }, [graph, retry]);
  const data = state.data;
  const nav: Navigation | undefined = data
    ? {
        data,
        page,
        metric: (id) => {
          select(id);
          page("Metrics");
        },
        inspect,
        source,
      }
    : undefined;
  return (
    <div className="ar-backdrop">
      <div
        ref={ref}
        className="ar-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ar-heading"
      >
        <header>
          <div>
            <h2 id="ar-heading">Architecture health</h2>
            <p>{graph.name} · Full project</p>
          </div>
          <button className="ar-button" onClick={close} aria-label="Close architecture dashboard">
            Close
          </button>
        </header>
        <nav aria-label="Architecture views">
          {screens.map((s) => (
            <button key={s} aria-pressed={screen === s} onClick={() => page(s)}>
              {s}
            </button>
          ))}
        </nav>
        {state.error ? (
          <div role="alert" className="ar-body">
            <p>{state.error}</p>
            <button
              className="ar-button"
              onClick={() => {
                setState({});
                setRetry(retry + 1);
              }}
            >
              Retry analysis
            </button>
          </div>
        ) : !nav ? (
          <p className="ar-body" role="status">
            Calculating architecture metrics…
          </p>
        ) : (
          <>
            {data?.graph !== graph && <p role="status">Updating results…</p>}
            <div className="ar-body" key={screen} hidden={screen === "Rules"}>
              {!graph.nodes.length ? (
                <p>
                  No files in this project. Import a project with retained files to calculate
                  metrics.
                </p>
              ) : screen === "Overview" ? (
                <Overview {...nav} />
              ) : screen === "Metrics" ? (
                <Metrics nav={nav} selected={selected} />
              ) : screen === "Cycles" ? (
                <Cycles {...nav} />
              ) : screen === "Findings" ? (
                <Findings {...nav} />
              ) : screen === "Risk map" ? (
                <RiskMap {...nav} />
              ) : null}
            </div>
            <div className="ar-body" hidden={screen !== "Rules"}>
              <RuleEditor nav={nav} apply={apply} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
