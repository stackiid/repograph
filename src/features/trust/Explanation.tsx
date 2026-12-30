import type { RelationshipEdge } from "@/core/contracts/types";
import { Button } from "@/shared/ui/controls/Button";
import { maskText } from "@/core/security/secretScanner";
import { useState } from "react";
export function Explanation({
  edge,
  available,
  open,
}: {
  edge: RelationshipEdge;
  available: boolean;
  open: (file: string, line: number) => void;
}) {
  const [limit, more] = useState(8);
  const items = edge.evidence;
  const first = items.findIndex((i) => i.confidence === "confirmed");
  const best = first < 0 ? 0 : first;
  return (
    <div className="rg-trace">
      <h3>Why this link?</h3>
      <p>
        <code>{edge.source}</code> depends on <code>{edge.target}</code>
      </p>
      <p>
        {first < 0
          ? "Inferred from static evidence. Check environment and binding assumptions."
          : "Confirmed by static resolution. Runtime execution and reachability remain unknown."}
      </p>
      {!available && (
        <p>Source is absent from this map. Import the original ZIP to read the lines.</p>
      )}
      {[items[best], ...items.slice(0, limit).filter((_, i) => i !== best)]
        .filter(Boolean)
        .map((v, i) => (
          <article key={v.statementId}>
            <strong>
              {i === 0 ? "Strongest evidence" : "Also supported by"} · {v.role ?? "unknown"} ·{" "}
              {v.confidence}
            </strong>
            <p>
              {v.kind} <code>{maskText(v.specifier)}</code> · {maskText(v.resolutionMethod)}
            </p>
            <p>{maskText(v.explanation)}</p>
            <small>
              Line {v.line}, column {v.column}
              {v.endLine ? ` to ${v.endLine}:${v.endColumn} (exclusive)` : " · end unknown"}
            </small>
            {available && (
              <Button onClick={() => open(edge.source, v.line)}>Read line {v.line}</Button>
            )}
          </article>
        ))}
      {items.length > limit && <Button onClick={() => more(limit + 20)}>Show more evidence</Button>}
    </div>
  );
}
