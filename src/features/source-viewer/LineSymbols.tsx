import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { Button } from "@/shared/ui/controls/Button";
import { useMemo, useState } from "react";
import type { ProjectGraph, FileNode } from "@/core/contracts/types";
import { navigationIndex } from "@/core/symbols/navigation";
import { readSource } from "@/core/source/document";
interface Props {
  graph: ProjectGraph;
  file: FileNode;
  line: number;
  open: (fileId: string, line: number) => void;
}
export function LineSymbols({ graph, file, line, open }: Props) {
  const index = useMemo(() => navigationIndex(graph), [graph]);
  const [expanded, show] = useState(false);
  return (
    <Disclosure onToggle={(e) => show(e.currentTarget.open)}>
      <summary>Definitions and references on line {line}</summary>
      {expanded && (
        <Locations
          key={file.id + "\0" + line}
          index={index}
          graph={graph}
          file={file}
          line={line}
          open={open}
        />
      )}
    </Disclosure>
  );
}
function Locations({
  index,
  graph,
  file,
  line,
  open,
}: Props & { index: ReturnType<typeof navigationIndex> }) {
  const [limit, more] = useState(40);
  const links = useMemo(() => {
    const rows: { text: string; id?: string; line?: number }[] = [];
    for (const ref of index.at(file.id, line)) {
      if (rows.length > limit) return rows;
      const d = index.definition(ref);
      rows.push(
        d
          ? {
              text:
                ref.name +
                " · Definition " +
                d.symbol.name +
                " · " +
                d.file.id +
                " L" +
                d.symbol.line +
                " · " +
                ref.confidence +
                " · " +
                ref.method,
              id: d.file.id,
              line: d.symbol.line,
            }
          : {
              text:
                ref.name + " · " + ref.confidence + " · " + ref.method + " · " + ref.explanation,
            },
      );
    }
    for (const sym of file.symbols)
      if (sym.line === line) {
        if (rows.length > limit) return rows;
        const refs = index.incoming.get(sym.id) ?? [];
        rows.push({ text: sym.name + " · " + refs.length + " indexed references" });
        for (const r of refs) {
          if (rows.length > limit) return rows;
          rows.push({
            text:
              "Reference " +
              r.name +
              " · " +
              r.fileId +
              " L" +
              r.line +
              ":" +
              r.column +
              " · " +
              r.confidence,
            id: r.fileId,
            line: r.line,
          });
        }
      }
    return rows;
  }, [index, file, line, limit]);
  return (
    <div className="source-list">
      {!graph.references || !graph.optionsUsed.includeSymbolEdges ? (
        <p>Reference index unavailable. Reimport with symbol relationships enabled.</p>
      ) : (
        !links.length && (
          <p>No indexed symbols start here. Select a line number to inspect another line.</p>
        )
      )}
      {links.slice(0, limit).map((r, i) =>
        r.id !== undefined && r.line !== undefined ? (
          <Button
            key={i}
            disabled={readSource(graph, r.id) === undefined}
            onClick={() => {
              if (r.id && r.line) open(r.id, r.line);
            }}
          >
            {r.text}
            {readSource(graph, r.id) === undefined ? " (source unavailable)" : ""}
          </Button>
        ) : (
          <p key={i}>{r.text}</p>
        ),
      )}
      {limit < links.length && <Button onClick={() => more(limit + 40)}>More locations</Button>}
    </div>
  );
}
