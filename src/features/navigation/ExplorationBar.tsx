import type { Explorer } from "./useExplorer";
import { relationshipKinds } from "@/core/contracts/types";
import { createInitialFilterState } from "../graph-explorer/defaultFilters";
import "./explorer.css";
export function ExplorationBar({
  explorer: x,
  insights,
  children,
}: {
  explorer: Explorer;
  insights: () => void;
  children?: React.ReactNode;
}) {
  const { nav, travel, show, selected, filter: f, view } = x;
  const parts = selected?.split("/") ?? [];
  const active = [
    f.searchQuery,
    ...f.selectedDirectories,
    ...f.selectedExtensions,
    f.onlyCycles && "Cycles",
    f.onlyOrphans && "Orphans",
    f.hideIsolated && "Connected",
    f.enabledRelationshipKinds.length < relationshipKinds.length &&
      "Links " + (f.enabledRelationshipKinds.join(", ") || "none"),
    f.focusNodeId && [f.focusNodeId, f.focusDirection, f.focusDepth + " hops"].join(" · "),
  ]
    .filter(Boolean)
    .join(" / ");
  return (
    <div className="exploration">
      <div className="explore-row">
        <button onClick={() => show("Navigation")}>Explore</button>
        <button onClick={insights}>Insights</button>
        {children}
        <button
          aria-label="Back in history"
          disabled={nav.cursor === 0}
          onClick={() => travel(nav.cursor - 1)}
        >
          Back
        </button>
        <button
          aria-label="Forward in history"
          disabled={nav.cursor >= nav.history.length - 1}
          onClick={() => travel(nav.cursor + 1)}
        >
          Next
        </button>
        <button onClick={() => show("Groups")}>
          Groups{view.groups.size ? " (" + view.groups.size + ")" : ""}
        </button>
        <button onClick={() => show("Appearance")}>View</button>
        <button onClick={() => show("Legend")}>Legend</button>
        <button aria-label="Shortcut help" onClick={() => show("Shortcuts")}>
          ?
        </button>
      </div>
      {(selected || active || x.notice || view.groups.size > 0) && (
        <nav aria-label="File breadcrumbs">
          <button onClick={x.reset}>All files</button>
          {parts.map((part, i) => (
            <button
              key={i}
              onClick={() => {
                if (i === parts.length - 1) x.fit();
                else
                  x.setFilter(() => ({
                    ...createInitialFilterState(),
                    selectedDirectories: [parts.slice(0, i + 1).join("/")],
                  }));
              }}
            >
              / {part}
            </button>
          ))}
          {x.automatic && <span>Auto overview</span>}
          {active && (
            <button title="Clear filters" onClick={x.reset}>
              {active} · Reset
            </button>
          )}
          <span role="status">{x.notice}</span>
        </nav>
      )}
    </div>
  );
}
