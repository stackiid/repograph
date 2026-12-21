import { Button } from "@/shared/ui/controls/Button";
import { useState, type ReactNode } from "react";
import type { ProjectGraph, FileNode } from "@/core/contracts/types";
import { readSource } from "@/core/source/document";
export interface InsightProps {
  graph: ProjectGraph;
  file: FileNode;
  select: (id: string) => void;
  source: (id: string, line: number) => void;
}
export function Location({
  nav,
  id,
  line,
  column,
}: {
  nav: InsightProps;
  id: string;
  line?: number;
  column?: number;
}) {
  const available = !!line && readSource(nav.graph, id) !== undefined;
  return (
    <div className="ins-actions">
      <Button onClick={() => nav.select(id)}>{id}</Button>
      {line !== undefined && (
        <Button disabled={!available} onClick={() => nav.source(id, line)}>
          {available ? "Source" : "Source unavailable"} · L{line}
          {column ? ":" + column : ""}
        </Button>
      )}
    </div>
  );
}
export function Records<T>({
  items,
  render,
  empty = "No matching records.",
}: {
  items: readonly T[];
  render: (v: T, i: number) => ReactNode;
  empty?: string;
}) {
  const [limit, more] = useState(40);
  if (!items.length) return <p>{empty}</p>;
  return (
    <>
      {items.slice(0, limit).map((v, i) => (
        <div className="ins-record" key={i}>
          {render(v, i)}
        </div>
      ))}
      {limit < items.length && (
        <Button onClick={() => more(limit + 40)}>
          Show more ({items.length - limit} remaining)
        </Button>
      )}
    </>
  );
}
