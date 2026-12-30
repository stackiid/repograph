import { Button } from "@/shared/ui/controls/Button";
import { Link } from "@/shared/ui/controls/Link";
import { useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faArrowRight, faRotateLeft, faBookOpen } from "@fortawesome/free-solid-svg-icons";
import { instructions, type GuideStep } from "./guideSteps";
import type { Method } from "../project-import/methods";
export type { GuideStep } from "./guideSteps";

export function FirstUse({
  step,
  change,
  method,
}: {
  step: GuideStep;
  change: (s: GuideStep) => void;
  method: Method;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const move = (n: GuideStep) => {
    change(n);
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  };
  const items = instructions[method];
  return (
    <section className="method-guide" aria-label="Getting started">
      <div className="guide-heading">
        <h2 ref={heading} tabIndex={-1}>
          {typeof step === "number"
            ? "Getting started"
            : step === "done"
              ? "Guide complete"
              : "Guide skipped"}
        </h2>
        {typeof step === "number" && (
          <Button variant="quiet" onClick={() => move("skipped")}>
            Skip guide
          </Button>
        )}
      </div>
      {typeof step === "number" ? (
        <>
          <div className="guide-page" aria-live="polite">
            <span className="sr-only">
              Step {step + 1} of 3. {items[step][0]}
            </span>
            <ol>
              {items.map(([title, copy], i) => (
                <li
                  key={i}
                  aria-current={i === step ? "step" : undefined}
                  data-past={i < step || undefined}
                >
                  <span aria-hidden="true">
                    {i < step ? <FontAwesomeIcon icon={faCheck} /> : i + 1}
                  </span>
                  <div>
                    <h3>{title}</h3>
                    <p>{copy}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="guide-controls">
            <span>{step + 1} / 3</span>
            {step > 0 && (
              <Button variant="quiet" onClick={() => move(step === 1 ? 0 : 1)}>
                Back
              </Button>
            )}
            <Button
              className="guide-next"
              onClick={() => move(step === 0 ? 1 : step === 1 ? 2 : "done")}
            >
              {step === 2 ? "Finish guide" : "Next step"}
              <FontAwesomeIcon icon={faArrowRight} />
            </Button>
          </div>
        </>
      ) : (
        <Button className="guide-next" onClick={() => move(0)}>
          <FontAwesomeIcon icon={faRotateLeft} />
          Restart guide
        </Button>
      )}
      {import.meta.env.MODE !== "private" && (
        <Link
          className="full-guide"
          href={location.protocol === "file:" ? "../guide/index.html" : "../guide/"}
          target="_blank"
          rel="noreferrer"
        >
          <FontAwesomeIcon icon={faBookOpen} />
          Read the full guide
        </Link>
      )}
    </section>
  );
}
