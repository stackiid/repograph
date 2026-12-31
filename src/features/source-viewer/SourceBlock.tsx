import { Button } from "@/shared/ui/controls/Button";
import { colorRows, type Part } from "./syntax";
import { useEffect, useRef, useState, useMemo, type RefObject } from "react";
import type { FileNode } from "@/core/contracts/types";
import { HighlightedLine } from "./HighlightedLine";

const chunk = 8192;
function SourceLine({
  file,
  text,
  parts,
  number,
  active,
  jump,
}: {
  file: FileNode;
  text: string;
  parts: Part[];
  number: number;
  active: boolean;
  jump: (n: number) => void;
}) {
  const [start, setStart] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  function changePart(next: number) {
    // Keep Escape and Tab inside the dialog when the current button becomes disabled.
    if (next === 0 || next + chunk >= text.length) {
      ref.current?.closest<HTMLElement>(".source-scroll")?.focus({ preventScroll: true });
    }
    setStart(next);
  }
  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: "center", behavior: "instant" });
  }, [active]);
  return (
    <div className="source-line" ref={ref} aria-current={active ? "location" : undefined}>
      <Button
        variant="row"
        className="line-number"
        aria-label={"Select line " + number}
        tabIndex={active ? 0 : -1}
        onClick={() => jump(number)}
      >
        {number}
      </Button>
      <div>
        {text.length > chunk && (
          <div className="source-controls">
            <Button disabled={!start} onClick={() => changePart(start - chunk)}>
              Previous part
            </Button>
            Characters {start + 1} to {Math.min(start + chunk, text.length)} of {text.length}
            <Button
              disabled={start + chunk >= text.length}
              onClick={() => changePart(start + chunk)}
            >
              Next part
            </Button>
          </div>
        )}
        <HighlightedLine
          parts={text.length <= chunk ? parts : undefined}
          language={file.language}
          line={text.slice(start, start + chunk)}
        />
      </div>
    </div>
  );
}

type Row = { number: number; text: string };
type Props = {
  rows: Row[];
  context: Row[];
  file: FileNode;
  active: number;
  jump: (next: number) => void;
  region: RefObject<HTMLDivElement | null>;
};

// Keep a block's exact height when its tokens are outside the viewport.
// Variable-height lines retain their character navigation and focus state.
export function SourceBlock({ rows, context, file, active, jump, region }: Props) {
  const holder = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const mounted = visible || rows.some((r) => r.number === active || r.text.length > chunk);
  useEffect(() => {
    if (!holder.current || !region.current || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      root: region.current,
      rootMargin: "130px 0px",
    });
    observer.observe(holder.current);
    return () => observer.disconnect();
  }, [region]);
  const colors = useMemo(
    () =>
      mounted
        ? colorRows(
            [...context, ...rows].map((r) => r.text),
            file.language,
            context.length,
          )
        : [],
    [mounted, context, rows, file.language],
  );
  return (
    <div
      ref={holder}
      style={mounted ? undefined : { height: "calc(var(--pitch) * " + rows.length + ")" }}
    >
      {mounted &&
        rows.map((row, i) => (
          <SourceLine
            key={row.number}
            {...row}
            parts={colors[i]}
            file={file}
            active={active === row.number}
            jump={jump}
          />
        ))}
    </div>
  );
}
