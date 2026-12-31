import { useLayoutEffect, useRef, useState } from "react";
import "./countdown.css";

// A presentation after successful analysis, separate from measured work.
// Absolute deadlines prevent background throttling from adding extra ticks.
export function useGraphCountdown(
  opening: { deadline?: number } | undefined,
  ready: boolean,
  reveal: () => void,
) {
  const [until, setUntil] = useState(() => (opening ? (opening.deadline ?? Infinity) : 0));
  useLayoutEffect(() => {
    if (!opening || opening.deadline !== undefined) {
      const end = opening?.deadline ?? 0;
      setUntil(end > performance.now() ? end : 0);
      return;
    }
    // Let the browser paint the cover first. Synchronous work mounting the
    // canvas must not consume the first second on a slower device.
    setUntil(Infinity);
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        opening.deadline ??= performance.now() + 5000;
        setUntil(opening.deadline);
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [opening]);
  const play = useRef(reveal);
  useLayoutEffect(() => {
    play.current = reveal;
  });
  useLayoutEffect(() => {
    if (!until || !Number.isFinite(until)) return;
    function finish() {
      setUntil(0);
      if (ready) play.current();
    }
    const timer = window.setTimeout(finish, Math.max(0, until - performance.now()));
    return () => clearTimeout(timer);
  }, [until, ready]);
  return until;
}
export function GraphCountdown({
  until,
  files,
  links,
  project,
  reduced,
}: {
  until: number;
  files: number;
  links: number;
  project: string;
  reduced: boolean;
}) {
  const seconds = () => Math.max(1, Math.min(5, Math.ceil((until - performance.now()) / 1000)));
  const [number, setNumber] = useState(seconds);
  useLayoutEffect(() => {
    if (!Number.isFinite(until)) return;
    const timer = window.setInterval(() => setNumber(seconds()), 80);
    return () => clearInterval(timer);
  }, [until]);
  const lines = [
    "Your codebase, one connection at a time.",
    links ? "Follow an arrow to a dependency." : "Look for the files you know.",
    links ? "Which files depend on each other?" : "Where does the project begin?",
    "Where would you make the first change?",
    "Here comes your code map.",
  ];
  return (
    <div
      className="graph-countdown"
      data-static={reduced || undefined}
      data-pending={!Number.isFinite(until) || undefined}
    >
      <span className="sr-only" role="status">
        Project ready. Your graph opens in five seconds.
      </span>
      <div className="countdown-content" aria-hidden="true">
        <div className="countdown-project">Opening {project}</div>
        <div className="countdown-clock">
          <svg viewBox="0 0 160 160" fill="none" aria-hidden="true">
            <circle cx="80" cy="80" r="67" stroke="var(--rule)" strokeWidth="2" />
            <circle
              className="countdown-ring"
              cx="80"
              cy="80"
              r="67"
              pathLength="100"
              stroke="var(--action)"
              strokeLinecap="round"
              strokeWidth="3"
              strokeDasharray="100"
              transform="rotate(-90 80 80)"
            />
            {[0, 1, 2, 3, 4].map((i) => (
              <circle
                key={i}
                cx="80"
                cy="13"
                r="5.5"
                fill={i <= 5 - number ? "var(--action)" : "var(--rule)"}
                stroke="var(--paper)"
                strokeWidth="2"
                transform={"rotate(" + i * 72 + " 80 80)"}
              />
            ))}
          </svg>
          <strong key={number}>{number}</strong>
        </div>
        <p key={"text" + number}>{lines[5 - number]}</p>
        <div className="countdown-stats">
          {files} {files === 1 ? "file" : "files"} <span>·</span> {links}{" "}
          {links === 1 ? "connection" : "connections"}
        </div>
      </div>
    </div>
  );
}
