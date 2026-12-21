import { Button } from "@/shared/ui/controls/Button";
import type { RelationshipEdge } from "@/core/contracts/types";
export function EdgeLink({
  edge,
  inspect,
}: {
  edge: RelationshipEdge;
  inspect: (id: string) => void;
}) {
  const e = edge.evidence[0];
  return (
    <Button className="ar-edge" onClick={() => inspect(edge.id)}>
      <span>
        {edge.source} · L{e.line}:{e.column} → {edge.target}
      </span>
      <small>
        {e.kind} · {e.confidence} · {edge.evidence.length} statement
        {edge.evidence.length !== 1 ? "s" : ""}
      </small>
    </Button>
  );
}
