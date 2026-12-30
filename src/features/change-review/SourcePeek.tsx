import { useRef, useState } from "react";
import { maskText } from "@/core/security/secretScanner";
import { readSource, sourceProblem, indexDocument } from "@/core/source/document";
import type { ProjectGraph } from "@/core/contracts/types";
import { Button } from "@/shared/ui/controls/Button";
export function SourcePeek({
  graph,
  file,
  line = 1,
  label,
}: {
  graph?: ProjectGraph;
  file: string;
  line?: number;
  label?: string;
}) {
  const [open, toggle] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  if (!file || !graph) return null;
  const body = readSource(graph, file);
  const node = graph.nodes.find((n) => n.id === file);
  if (!node) return null;
  const reason = sourceProblem(node, body);
  if (reason) return <small>Source unavailable · {file}</small>;
  function close() {
    toggle(false);
    trigger.current?.focus({ preventScroll: true });
    trigger.current?.scrollIntoView({ block: "nearest" });
  }
  const lines = open
    ? indexDocument(maskText(body!))
        .page(line)
        .filter((l) => Math.abs(l.number - line) < 6)
    : [];
  return (
    <div className="cr-peek">
      <Button variant="quiet" ref={trigger} aria-expanded={open} onClick={() => toggle(!open)}>
        {label ?? "Source"} · L{line}
      </Button>
      {open && (
        <div
          role="region"
          aria-label={"Source context " + file}
          className="cr-code"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              close();
            }
          }}
        >
          <strong>{file} · Pattern matches masked</strong>
          {lines.map((v) => (
            <div data-hit={v.number === line} key={v.number}>
              <span>{v.number}</span>
              <code>
                {v.text.slice(0, 2000)}
                {v.text.length > 2000 ? " [line clipped]" : ""}
              </code>
            </div>
          ))}
          <Button onClick={close}>Back to finding</Button>
        </div>
      )}
    </div>
  );
}
