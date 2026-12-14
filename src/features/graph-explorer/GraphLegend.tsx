import { RELATIONSHIP_VISUAL_META } from "@/shared/ui/IconMeta";

export function GraphLegend() {
  return (
    <aside
      aria-label="Graph visual legend"
      className="absolute top-14 right-3 z-20 w-72 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)]/95 backdrop-blur-md p-3.5 shadow-xl space-y-3 text-xs"
    >
      <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
        Edge Semantics (Importer -&gt; Target)
      </div>
      <div className="space-y-1.5">
        {Object.entries(RELATIONSHIP_VISUAL_META).map(([key, meta]) => (
          <div key={key} className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] w-9 text-[var(--accent-primary)]">
                {meta.shortCode}
              </span>
              <span className="text-[var(--text-primary)]">{meta.label}</span>
            </div>
            <svg width="42" height="8" aria-hidden="true">
              <line
                x1="0"
                y1="4"
                x2="42"
                y2="4"
                stroke="var(--text-secondary)"
                strokeWidth="2"
                strokeDasharray={meta.strokeDasharray}
              />
            </svg>
          </div>
        ))}
      </div>
      <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1 text-[11px] text-[var(--text-muted)]">
        <div>
          <strong className="text-[var(--accent-primary)]">Teal Edge:</strong> Direct outgoing
          import from selected file
        </div>
        <div>
          <strong className="text-[var(--accent-secondary)]">Blue Edge:</strong> Incoming dependent
          or active shortest path
        </div>
        <div>
          <strong className="text-[var(--status-warning)]">Amber CYCLE:</strong> Strongly connected
          circular loop
        </div>
      </div>
    </aside>
  );
}
