import { ScrollArea } from "@/shared/ui/layout/ScrollArea";
import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { Button } from "@/shared/ui/controls/Button";
import { Table } from "@/shared/ui/layout/Table";
import { useState } from "react";
import type { FileNode, RelationshipEdge } from "@/core/contracts/types";
import { CATEGORY_VISUAL_META } from "@/shared/ui/IconMeta";

interface GraphTableProps {
  marks: Map<string, string>;
  openLink: (id: string) => void;
  pinned: Set<string>;
  path: Map<string, number>;
  visibleNodes: FileNode[];
  visibleEdges: RelationshipEdge[];
  onSelectNode: (nodeId: string | null) => void;
  selectedNodeId: string | null;
}

export function GraphTable({
  marks,
  openLink,
  pinned,
  path,
  visibleNodes,
  visibleEdges,
  onSelectNode,
  selectedNodeId,
}: GraphTableProps) {
  const [count, more] = useState(0);
  return (
    <ScrollArea className="h-full w-full overflow-auto pt-4 px-4 pb-6">
      <div className="max-w-5xl mx-auto space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
          Accessible File & Relationship Matrix ({visibleNodes.length} files, {visibleEdges.length}{" "}
          edges)
        </h2>
        <Disclosure onToggle={(e) => more(e.currentTarget.open ? 100 : 0)} className="text-xs">
          <summary className="cursor-pointer">
            Individual relationships ({visibleEdges.length})
          </summary>
          {visibleEdges.slice(0, count).map((e) => (
            <div key={e.id}>
              <Button onClick={() => openLink(e.id)} className="p-1 text-left underline break-all">
                {e.source} to {e.target} · {e.kinds.join(", ")} · {e.confidence}{" "}
                {e.inCycle && "CYCLE"}
              </Button>
            </div>
          ))}
          {count > 0 && count < visibleEdges.length && (
            <Button onClick={() => more(count + 100)}>Show more links</Button>
          )}
        </Disclosure>
        <ScrollArea className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-x-auto">
          <Table className="w-full text-left border-collapse text-xs">
            <caption className="sr-only">
              Project files and dependency counts. Activate a file name to inspect it.
            </caption>
            <thead>
              <tr className="border-b border-[var(--border-default)] bg-[var(--bg-raised)] font-mono text-[11px] text-[var(--text-secondary)]">
                <th scope="col" className="py-2.5 px-3">
                  File Path
                </th>
                <th scope="col" className="py-2.5 px-3">
                  Category
                </th>
                <th scope="col" className="py-2.5 px-3">
                  Dependents (In)
                </th>
                <th scope="col" className="py-2.5 px-3">
                  Imports (Out)
                </th>
                <th scope="col" className="py-2.5 px-3">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {visibleNodes.map((n) => (
                <tr
                  key={n.id}
                  data-file={n.id}
                  onClick={() => onSelectNode(n.id)}
                  tabIndex={-1}
                  aria-selected={n.id === selectedNodeId}
                  onKeyDown={(e) => {
                    if (e.target !== e.currentTarget) return;
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectNode(n.id);
                    }
                  }}
                  className={`cursor-pointer transition-colors ${
                    n.id === selectedNodeId
                      ? "bg-[var(--accent-primary-soft)]"
                      : "hover:bg-[var(--bg-hover)]"
                  }`}
                >
                  <td className="py-2 px-3 font-mono text-[var(--text-primary)]">
                    <Button
                      className="text-left underline underline-offset-2 break-all"
                      aria-pressed={n.id === selectedNodeId}
                      aria-label={"Inspect " + n.path}
                      onClick={(event) => {
                        event.stopPropagation();
                        onSelectNode(n.id);
                      }}
                    >
                      {n.path}
                    </Button>{" "}
                    {n.id === selectedNodeId && " Selected"} {pinned.has(n.id) && " Pinned"}{" "}
                    {path.has(n.id) && "#" + path.get(n.id)} {marks.get(n.id)}
                  </td>
                  <td className="py-2 px-3 font-mono text-[var(--text-secondary)]">
                    {CATEGORY_VISUAL_META[n.category]?.label ?? n.category}
                  </td>
                  <td className="py-2 px-3 font-mono">{n.metrics.fanIn}</td>
                  <td className="py-2 px-3 font-mono">{n.metrics.fanOut}</td>
                  <td className="py-2 px-3 font-mono">
                    {n.analysisStatus !== "analyzed" ? (
                      <span>{n.analysisStatus}</span>
                    ) : n.metrics.inCycle ? (
                      <span className="text-[var(--status-warning)]">In Cycle</span>
                    ) : n.metrics.isOrphanCandidate ? (
                      <span className="text-[var(--text-muted)]">Orphan Candidate</span>
                    ) : (
                      <span>
                        {n.metrics.fanIn + n.metrics.fanOut > 0 ? "Connected" : "No local links"}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </ScrollArea>
      </div>
    </ScrollArea>
  );
}
