import { Button } from "@/shared/ui/controls/Button";
import { Form } from "@/shared/ui/controls/Form";
import { NumberField } from "@/shared/ui/controls/NumberField";
import { Notification } from "@/shared/ui/feedback/Notification";
import { SourceBlock } from "./SourceBlock";
import { useEffect, useRef, useState, useMemo, type CSSProperties } from "react";
import type { FileNode } from "@/core/contracts/types";
import type { indexDocument } from "@/core/source/document";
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
  const index = doc.pageIndex(line);
  const pageStart = doc.pages[index].first;
  const multipage = doc.pages.length > 1;
  function changePage(next: number) {
    region.current?.focus({ preventScroll: true });
    jump(next);
  }
  const [input, setInput] = useState(String(line));
  useEffect(() => setInput(String(line)), [line]);
  const { blocks, first, last, columns } = useMemo(() => {
    const rows = doc.page(pageStart);
    const previous = pageStart > 1 ? doc.page(pageStart - 1).slice(-80) : [];
    const all = previous.concat(rows);
    const blocks = [];
    for (let i = 0; i < rows.length; i += 24) {
      const offset = previous.length + i;
      blocks.push({
        rows: rows.slice(i, i + 24),
        context: all.slice(Math.max(0, offset - 80), offset),
      });
    }
    const columns = rows.reduce((max, row) => Math.max(max, Math.min(row.text.length, 8192)), 0);
    return { blocks, first: pageStart, last: rows[rows.length - 1].number, columns };
  }, [pageStart, doc]);
  function pageJump(direction: number) {
    if (!multipage) {
      const viewport = region.current;
      const pitch = viewport?.querySelector(".source-line pre")?.clientHeight || 22;
      return direction * Math.max(1, Math.floor((viewport?.clientHeight || pitch) / pitch) - 1);
    }
    const adjacent = doc.pages[index + direction];
    if (!adjacent) return direction > 0 ? doc.count - line : 1 - line;
    const end = (doc.pages[index + direction + 1]?.first ?? doc.count + 1) - 1;
    return Math.min(end, adjacent.first + line - first) - line;
  }
  const valid = Number.isInteger(Number(input)) && Number(input) >= 1 && Number(input) <= doc.count;
  return (
    <>
      <Form
        className="source-controls"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) jump(Number(input));
        }}
      >
        <label>
          Line{" "}
          <NumberField
            type="number"
            min={1}
            max={doc.count}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </label>
        of {doc.count}
        <Button type="submit" disabled={!valid}>
          Go to line
        </Button>
        {multipage && (
          <div className="source-pages">
            <Button
              type="button"
              disabled={first === 1}
              onClick={() => changePage(doc.pages[index - 1].first)}
            >
              Previous page
            </Button>
            <Button
              type="button"
              disabled={last === doc.count}
              onClick={() => changePage(last + 1)}
            >
              Next page
            </Button>
          </div>
        )}
        <Notification as="span" role="status">
          {multipage && (
            <>
              Page {index + 1} of {doc.pages.length} ·{" "}
            </>
          )}
          Lines {first} to {last} · selected {line}
        </Notification>
      </Form>
      <div
        ref={region}
        className="source-scroll"
        tabIndex={0}
        role="region"
        aria-label="Source lines. Up and Down select a line. Use Page Up and Page Down to move farther."
        onKeyDown={(e) => {
          if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
          const delta =
            e.key === "ArrowUp"
              ? -1
              : e.key === "ArrowDown"
                ? 1
                : e.key === "PageUp"
                  ? pageJump(-1)
                  : e.key === "PageDown"
                    ? pageJump(1)
                    : 0;
          if (delta) {
            e.preventDefault();
            e.currentTarget.focus();
            jump(Math.min(doc.count, Math.max(1, line + delta)));
          }
        }}
      >
        <div
          className="source-sheet"
          style={
            {
              "--digits": Math.max(2, String(doc.count).length),
              minWidth: "max(100%,calc(" + columns + "ch + var(--digits) * 1ch + 4.75rem))",
            } as CSSProperties
          }
        >
          {blocks.map((block) => (
            <SourceBlock
              key={block.rows[0].number}
              {...block}
              file={file}
              active={line}
              jump={jump}
              region={region}
            />
          ))}
        </div>
      </div>
    </>
  );
}
