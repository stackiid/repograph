import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { IconButton } from "@/shared/ui/controls/IconButton";

export function CommandStrip({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [edges, set] = useState({ start: true, end: true });
  useLayoutEffect(() => {
    const el = track.current!;
    const update = () => {
      const fits = el.scrollWidth <= el.parentElement!.clientWidth + 1;
      const start = fits || el.scrollLeft <= 1,
        end = fits || el.scrollWidth - el.clientWidth - el.scrollLeft <= 1;
      set((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
    };
    // Size changes may come from the rail, a loaded font or a newly available command.
    // Apply overflow controls between frames, outside the observer's layout pass.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    });
    observer.observe(el);
    observer.observe(el.firstElementChild!);
    el.addEventListener("scroll", update);
    update();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", update);
    };
  }, []);
  function shift(direction: number) {
    const el = track.current!;
    // Keep a full command in common between pages, including when the other
    // chevron appears and reduces the space available to the track.
    const strip = el.parentElement!;
    const arrow = strip.querySelector<HTMLElement>(":scope > button")!;
    const space = strip.clientWidth - 2 * arrow.offsetWidth;
    const widest = Math.max(0, ...Array.from(el.querySelectorAll("button"), (b) => b.offsetWidth));
    const step = Math.max(24, space - widest - 12);
    el.scrollBy({
      left: direction * step,
      behavior: parseFloat(getComputedStyle(el).getPropertyValue("--panel-time"))
        ? "smooth"
        : "instant",
    });
  }
  return (
    <div className="command-strip">
      <div ref={track} className="strip-track">
        <div className="explore-row">{children}</div>
      </div>
      {!edges.start && (
        <IconButton
          className="strip-prev"
          aria-label="Previous workspace tools"
          onClick={() => shift(-1)}
        >
          <FontAwesomeIcon icon={faChevronLeft} />
        </IconButton>
      )}
      {!edges.end && (
        <IconButton
          className="strip-next"
          aria-label="Next workspace tools"
          onClick={() => shift(1)}
        >
          <FontAwesomeIcon icon={faChevronRight} />
        </IconButton>
      )}
    </div>
  );
}
