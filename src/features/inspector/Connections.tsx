import { useMemo } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleCheck,
  faCircleQuestion,
  faTriangleExclamation,
  faBan,
  faArrowRight,
  faArrowLeft,
  faLink,
} from "@fortawesome/free-solid-svg-icons";
import { Button } from "@/shared/ui/controls/Button";
import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import type {
  ConfidenceLevel,
  RelationshipEdge,
  ProjectGraph,
  FileNode,
} from "@/core/contracts/types";
import { evidenceStates } from "@/core/analysis/evidence";
import { maskText } from "@/core/security/secretScanner";
import { RELATIONSHIP_VISUAL_META } from "@/shared/ui/IconMeta";
import "./connections.css";

export function Confidence({ state }: { state: ConfidenceLevel }) {
  const icons = {
    confirmed: faCircleCheck,
    inferred: faCircleQuestion,
    unresolved: faTriangleExclamation,
    unsupported: faBan,
  };
  return (
    <span className="confidence" data-hint={evidenceStates[state]}>
      <FontAwesomeIcon icon={icons[state]} /> {state}
    </span>
  );
}
type Open = (id: string, line: number) => void;
type Props = {
  incoming?: boolean;
  links: RelationshipEdge[];
  select: (id: string) => void;
  inspect: (id: string) => void;
  open: Open;
};
export function Connections({ incoming, links, select, inspect, open }: Props) {
  const title = incoming ? "Used by" : "Uses";
  return (
    <section className="link-group" aria-label={title}>
      <h3>
        <FontAwesomeIcon icon={incoming ? faArrowLeft : faArrowRight} /> {title}{" "}
        <span>{links.length}</span>
      </h3>
      {!links.length && (
        <p>{incoming ? "No direct local dependents." : "No direct local dependencies."}</p>
      )}
      {links.map((edge) => {
        const path = incoming ? edge.source : edge.target;
        return (
          <div key={edge.id} className="link-row">
            <Button className="link-file" onClick={() => select(path)}>
              {path}
            </Button>
            <div>
              <Button
                className="link-proof"
                aria-label={"Open evidence for " + edge.source + " to " + edge.target}
                onClick={() => inspect(edge.id)}
              >
                <FontAwesomeIcon icon={faLink} /> Evidence
              </Button>
              {edge.evidence.map((ev) => (
                <Button
                  className="line-link"
                  key={ev.statementId}
                  title={maskText(ev.codeSnippet)}
                  aria-label={"Open " + edge.source + " line " + ev.line + " · " + ev.kind}
                  onClick={() => open(edge.source, ev.line)}
                >
                  {RELATIONSHIP_VISUAL_META[ev.kind].shortCode} · L{ev.line}
                </Button>
              ))}
              <Confidence state={edge.confidence} />
            </div>
          </div>
        );
      })}
    </section>
  );
}
export function FileCallers({
  file,
  graph,
  open,
}: {
  file: FileNode;
  graph: ProjectGraph;
  open: Open;
}) {
  const calls = useMemo(() => {
    const symbols = new Set(file.symbols.map((s) => s.id));
    return (
      graph.references?.filter(
        (ref) => ref.kind === "call" && ref.targetId && symbols.has(ref.targetId),
      ) ?? []
    );
  }, [file, graph]);
  if (!calls.length) return null;
  return (
    <Disclosure className="link-group">
      <summary>Show callers ({calls.length})</summary>
      {calls.map((ref) => (
        <Button key={ref.id} className="link-file" onClick={() => open(ref.fileId, ref.line)}>
          {ref.name} · {ref.fileId} · L{ref.line} <Confidence state={ref.confidence} />
        </Button>
      ))}
    </Disclosure>
  );
}
