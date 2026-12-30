import { CommandStrip } from "./CommandStrip";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faArrowRight,
  faCircleQuestion,
  faCompass,
  faChartLine,
} from "@fortawesome/free-solid-svg-icons";
import { Button } from "@/shared/ui/controls/Button";
import { Notification } from "@/shared/ui/feedback/Notification";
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
    x.scope.confidence !== "all" && x.scope.confidence,
    x.scope.role !== "all" && x.scope.role,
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
      <CommandStrip>
        <Button onClick={() => show("Navigation")}>
          <FontAwesomeIcon icon={faCompass} />
          Explore
        </Button>
        <Button onClick={insights}>
          <FontAwesomeIcon icon={faChartLine} />
          Insights
        </Button>
        {children}
        <Button
          aria-label="Back in history"
          disabled={nav.cursor === 0}
          onClick={() => travel(nav.cursor - 1)}
        >
          <FontAwesomeIcon icon={faArrowLeft} />
        </Button>
        <Button
          aria-label="Forward in history"
          disabled={nav.cursor >= nav.history.length - 1}
          onClick={() => travel(nav.cursor + 1)}
        >
          <FontAwesomeIcon icon={faArrowRight} />
        </Button>
        <Button onClick={() => show("Groups")}>
          Groups{view.groups.size ? " (" + view.groups.size + ")" : ""}
        </Button>
        <Button onClick={() => show("Neighborhood")}>Neighborhood</Button>
        <Button onClick={() => show("Appearance")}>View</Button>
        <Button onClick={() => show("Legend")}>Legend</Button>
        <Button aria-label="Shortcut help" onClick={() => show("Shortcuts")}>
          <FontAwesomeIcon icon={faCircleQuestion} />
        </Button>
      </CommandStrip>
      {(selected || active || x.notice || view.groups.size > 0) && (
        <nav aria-label="File breadcrumbs">
          <Button onClick={x.reset}>All files</Button>
          {parts.map((part, i) => (
            <Button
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
            </Button>
          ))}
          {x.automatic && <span>Auto overview</span>}
          {active && (
            <Button title="Clear filters" onClick={x.reset}>
              {active} · Reset
            </Button>
          )}
          <Notification as="span" role="status">
            {x.notice}
          </Notification>
        </nav>
      )}
    </div>
  );
}
