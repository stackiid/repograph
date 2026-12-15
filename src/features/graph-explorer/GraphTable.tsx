import { useState } from "react";
import type { FileNode, RelationshipEdge } from "@/core/contracts/types";
import { CATEGORY_VISUAL_META } from "@/shared/ui/IconMeta";

interface GraphTableProps {
  openLink: (id: string) => void;
  pinned: Set<string>;
  path: Map<string, number>;
  visibleNodes: FileNode[];
  visibleEdges: RelationshipEdge[];
  onSelectNode: (nodeId: string | null) => void;
  selectedNodeId: string | null;
}

export function GraphTable({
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
    <div className="h-full w-full overflow-auto pt-14 px-4 pb-6">
      <div className="max-w-5xl mx-auto space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
          Accessible File & Relationship Matrix ({visibleNodes.length} files, {visibleEdges.length}{" "}
          edges)
        </h2>
        <details onToggle={(e) => more(e.currentTarget.open ? 100 : 0)} className="text-xs">
          <summary className="cursor-pointer">
            Individual relationships ({visibleEdges.length})
          </summary>
          {visibleEdges.slice(0, count).map((e) => (
            <div key={e.id}>
              <button onClick={() => openLink(e.id)} className="p-1 text-left underline break-all">
                {e.source} to {e.target} · {e.kinds.join(", ")} · {e.confidence}{" "}
                {e.inCycle && "CYCLE"}
              </button>
            </div>
          ))}
          {count < visibleEdges.length && (
            <button onClick={() => more(count + 100)}>Show more links</button>
          )}
        </details>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-default)] bg-[var(--bg-raised)] font-mono text-[11px] text-[var(--text-secondary)]">
                <th className="py-2.5 px-3">File Path</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Dependents (In)</th>
                <th className="py-2.5 px-3">Imports (Out)</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {visibleNodes.map((n) => (
                <tr
                  key={n.id}
                  onClick={() => onSelectNode(n.id)}
                  tabIndex={0}
                  onKeyDown={(e) => {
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
                    {n.path} {n.id === selectedNodeId && " SEL"} {pinned.has(n.id) && " PIN"}{" "}
                    {path.has(n.id) && "#" + path.get(n.id)}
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
          </table>
        </div>
      </div>
    </div>
  );
}
