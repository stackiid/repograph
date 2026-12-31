import { ViewStrip } from "@/shared/ui/navigation/ViewStrip";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { CloseButton } from "@/shared/ui/controls/CloseButton";
import { GraphLoader } from "@/shared/ui/feedback/GraphLoader";
import { Dialog } from "@/shared/ui/overlays/Dialog";
import { Button } from "@/shared/ui/controls/Button";
import { Notification } from "@/shared/ui/feedback/Notification";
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
  initial?: Screen;
  graph: ProjectGraph;
  back: () => void;
  close: () => void;
  apply: (g: ProjectGraph) => void;
  inspect: Navigation["inspect"];
  source: Navigation["source"];
};
export function ArchitectureDialog({
  initial = "Overview",
  graph,
  back,
  close,
  apply,
  inspect,
  source,
}: Props) {
  const { ref, dismiss } = useDialogFocus(true, close);
  const [screen, page] = useState<Screen>(initial),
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
      <Dialog
        ref={ref}
        className="ar-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ar-heading"
      >
        <header>
          <Button className="ar-back" onClick={back} aria-label="Back to Project insights">
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Project insights</span>
          </Button>
          <div>
            <h2 id="ar-heading">Architecture health</h2>
            <p>{graph.name} · Full project</p>
          </div>
          <CloseButton onClick={dismiss} aria-label="Close architecture dashboard" />
        </header>
        <div className="ar-tabs">
          <ViewStrip label="Architecture views" active={screen}>
            {screens.map((s) => (
              <Button key={s} aria-pressed={screen === s} onClick={() => page(s)}>
                {s}
              </Button>
            ))}
          </ViewStrip>
        </div>
        {state.error ? (
          <Notification as="div" role="alert" className="ar-body">
            <p>{state.error}</p>
            <Button
              className="ar-button"
              onClick={() => {
                setState({});
                setRetry(retry + 1);
              }}
            >
              Retry analysis
            </Button>
          </Notification>
        ) : !nav ? (
          <Notification as="p" className="ar-body" role="status">
            {true && <GraphLoader />} Calculating architecture metrics…
          </Notification>
        ) : (
          <>
            {data?.graph !== graph && (
              <Notification as="p" role="status">
                <GraphLoader /> Updating results…
              </Notification>
            )}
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
      </Dialog>
    </div>
  );
}
