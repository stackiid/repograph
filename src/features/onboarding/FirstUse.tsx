import { Button } from "@/shared/ui/controls/Button";
import { useRef } from "react";
const steps = [
  [
    "Choose a project",
    "Use a ZIP for local analysis. You can also try a sample without saving it. Limits and privacy shows which optional actions use a network.",
  ],
  [
    "Follow a connection",
    "Select a file, then an arrow to inspect the relationship and its source. Table View offers the same files and links by keyboard.",
  ],
  [
    "Review and save",
    "Open Insights to explore reuse and impact. Save stores the project with available source in this browser. Export omits source by default.",
  ],
] as const;
export type GuideStep = 0 | 1 | 2 | "skipped" | "done";
export function FirstUse({
  step,
  change,
  demo,
  busy,
}: {
  step: GuideStep;
  change: (s: GuideStep) => void;
  demo: () => void;
  busy: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const move = (n: GuideStep) => {
    change(n);
    requestAnimationFrame(() => heading.current?.focus());
  };
  return (
    <section className="rg-guide ws-ui" aria-label="Getting started">
      {typeof step === "number" ? (
        <>
          <div aria-live="polite">
            <h2 tabIndex={-1} ref={heading}>
              <span>{step + 1} / 3</span> {steps[step][0]}
            </h2>
            <p>{steps[step][1]}</p>
          </div>
          <div className="ws-actions">
            {step !== 0 && <Button onClick={() => move(step === 1 ? 0 : 1)}>Back</Button>}
            <Button
              variant="primary"
              className="ws-accent"
              onClick={() => move(step === 0 ? 1 : step === 1 ? 2 : "done")}
            >
              {step === 2 ? "Finish guide" : "Next step"}
            </Button>
            <Button
              disabled={busy}
              onClick={() => {
                change("done");
                demo();
              }}
            >
              Try isolated demo
            </Button>
            <Button onClick={() => move("skipped")}>Skip guide</Button>
          </div>
        </>
      ) : (
        <div className="ws-inline">
          <h2 ref={heading} tabIndex={-1}>
            Guide {step === "done" ? "complete" : "skipped"}
          </h2>
          <Button onClick={() => move(0)}>Restart guide</Button>
        </div>
      )}
    </section>
  );
}
