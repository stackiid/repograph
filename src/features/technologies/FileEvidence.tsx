import type { FileNode } from "@/core/contracts/files";
import { Button } from "@/shared/ui/controls/Button";
import { byId } from "@/core/technologies/registry";
import { TechnologyIcon } from "./Icon";
import { useState } from "react";
import { describeRule } from "./labels";
export function FileEvidence({
  file,
  available,
  onOpen,
}: {
  file: FileNode;
  available: boolean;
  onOpen: (id: string, line: number) => void;
}) {
  const [limit, more] = useState(6);
  const facts = file.technologies;
  if (!facts?.length) return null;
  return (
    <section className="tech-file" aria-label="Technology evidence">
      <h3>
        Technologies <small>{new Set(facts.map((f) => f.id)).size}</small>
      </h3>
      {facts.slice(0, limit).map((f, i) => (
        <Button variant="row" key={i} disabled={!available} onClick={() => onOpen(file.id, f.line)}>
          <TechnologyIcon id={f.id} />
          <span>
            {byId.get(f.id)?.name}
            <small>
              {describeRule(f.rule)} {f.alias} {f.side} {f.version}
            </small>
          </span>
          <code>L{f.line}</code>
        </Button>
      ))}
      {!available && <p>Reimport the ZIP to open source.</p>}
      {limit < facts.length && (
        <Button variant="quiet" onClick={() => more(limit + 20)}>
          Show more evidence
        </Button>
      )}
    </section>
  );
}
