import { useEffect, useId, useRef, useState } from "react";
import { useReactFlow, useStore } from "@xyflow/react";
import {
  faArrowsUpDownLeftRight,
  faArrowUp,
  faArrowLeft,
  faArrowRight,
  faArrowDown,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconButton } from "@/shared/ui/controls/IconButton";
import "./pan.css";

const directions = [
  ["up", 0, -1, faArrowUp],
  ["left", -1, 0, faArrowLeft],
  ["right", 1, 0, faArrowRight],
  ["down", 0, 1, faArrowDown],
] as const;

export function PanPad({ reduced }: { reduced: boolean }) {
  const flow = useReactFlow(),
    id = useId();
  const width = useStore((s) => s.width),
    height = useStore((s) => s.height);
  const [open, show] = useState(false);
  const root = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  function pan(dx: number, dy: number) {
    const view = flow.getViewport();
    // Move the camera in screen units, preserving zoom and every node position.
    void flow.setViewport(
      {
        ...view,
        x: view.x - dx * Math.round(width * 0.24),
        y: view.y - dy * Math.round(height * 0.24),
      },
      { duration: reduced ? 0 : 165 },
    );
  }
  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (!root.current?.contains(event.target as Element)) show(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      show(false);
      trigger.current?.focus();
    }
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape, true);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape, true);
    };
  }, [open]);
  return (
    <div
      ref={root}
      className="pan-control"
      onKeyDown={(event) => {
        if (!open) return;
        const action = directions.find(([name]) => event.key.toLowerCase() === "arrow" + name);
        if (action) {
          event.preventDefault();
          event.stopPropagation();
          pan(action[1], action[2]);
        }
      }}
    >
      <IconButton
        ref={trigger}
        aria-label="Pan graph"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => show(!open)}
      >
        <FontAwesomeIcon icon={faArrowsUpDownLeftRight} />
      </IconButton>
      {open && (
        <div
          className={"pan-pad" + (height < 220 ? " pan-low" : "")}
          id={id}
          role="group"
          aria-label="Move viewport"
        >
          {directions.map(([name, dx, dy, icon]) => (
            <IconButton
              key={name}
              className={"pan-" + name}
              aria-label={"Pan " + name}
              onClick={() => pan(dx, dy)}
            >
              <FontAwesomeIcon icon={icon} />
            </IconButton>
          ))}
        </div>
      )}
    </div>
  );
}
