import { useEffect, useRef, useState } from "react";
import type { FileNode } from "@/core/contracts/types";
import { HighlightedLine } from "./HighlightedLine";
import { PAGE_LINES, type indexDocument } from "@/core/source/document";
const chunk = 8192;
function SourceLine({
  file,
  text,
  number,
  active,
  jump,
}: {
  file: FileNode;
  text: string;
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
      <button
        aria-label={"Select line " + number}
        tabIndex={active ? 0 : -1}
        onClick={() => jump(number)}
      >
        {number}
      </button>
      <div>
        {text.length > chunk && (
          <div className="source-controls">
            <button disabled={!start} onClick={() => changePart(start - chunk)}>
              Previous part
            </button>
            Characters {start + 1} to {Math.min(start + chunk, text.length)} of {text.length}
            <button disabled={start + chunk >= text.length} onClick={() => changePart(start + chunk)}>
              Next part
            </button>
          </div>
        )}
        <HighlightedLine language={file.language} line={text.slice(start, start + chunk)} />
      </div>
    </div>
  );
}
export function SourceLines({
  doc,
  file,
  line,
  jump,
}: {
  doc: ReturnType<typeof indexDocument>;
  file: FileNode;
  line: number;
  jump: (n: number) => void;
}) {
  const region = useRef<HTMLDivElement>(null);
  function changePage(next: number) {
    if (next <= PAGE_LINES || next + PAGE_LINES > doc.count) {
      region.current?.focus({ preventScroll: true });
    }
    jump(next);
  }
  const [input, setInput] = useState(String(line));
  useEffect(() => setInput(String(line)), [line]);
  const rows = doc.page(line),
    first = rows[0].number,
    last = rows[rows.length - 1].number;
  const valid = Number.isInteger(Number(input)) && Number(input) >= 1 && Number(input) <= doc.count;
  return (
    <>
      <form
        className="source-controls"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) jump(Number(input));
        }}
      >
        <label>
          Line{" "}
          <input
            type="number"
            min={1}
            max={doc.count}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </label>
        of {doc.count}
        <button disabled={!valid}>Go to line</button>
        <button type="button" disabled={first === 1} onClick={() => changePage(first - PAGE_LINES)}>
          Previous page
        </button>
        <button type="button" disabled={last === doc.count} onClick={() => changePage(last + 1)}>
          Next page
        </button>
        <span role="status">
          Lines {first} to {last} · selected {line}
        </span>
      </form>
      <div
        ref={region}
        className="source-scroll"
        tabIndex={0}
        role="region"
        aria-label="Source lines. Up and Down select a line. Page Up and Page Down change pages."
        onKeyDown={(e) => {
          if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
          const delta =
            e.key === "ArrowUp"
              ? -1
              : e.key === "ArrowDown"
                ? 1
                : e.key === "PageUp"
                  ? -PAGE_LINES
                  : e.key === "PageDown"
                    ? PAGE_LINES
                    : 0;
          if (delta) {
            e.preventDefault();
            e.currentTarget.focus();
            jump(Math.min(doc.count, Math.max(1, line + delta)));
          }
        }}
      >
        {rows.map((row) => (
          <SourceLine
            key={row.number}
            {...row}
            file={file}
            active={line === row.number}
            jump={jump}
          />
        ))}
      </div>
    </>
  );
}
