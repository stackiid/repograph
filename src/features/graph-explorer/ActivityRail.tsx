import { Button } from "@/shared/ui/controls/Button";
import { Tabs } from "@/shared/ui/navigation/Tabs";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faGear,
  faFolderOpen,
  faRoute,
  faMagnifyingGlass,
  faWaveSquare,
} from "@fortawesome/free-solid-svg-icons";
export type LeftSidebarTab = keyof typeof sections;
export const sections = {
  explorer: ["Files", "Explorer", faFolderOpen],
  search: ["Search", "Search code", faMagnifyingGlass],
  paths: ["Paths", "Trace a path", faRoute],
  health: ["Health", "Project health", faWaveSquare],
} as const;
type Props = {
  settings: () => void;
  tab: LeftSidebarTab;
  select: (id: LeftSidebarTab) => void;
  issues: number;
  wide: boolean;
};
export function ActivityRail({ tab, select, issues, wide, settings }: Props) {
  return (
    <div className="workspace-rail">
      <Tabs
        aria-label="Sidebar sections"
        aria-orientation={wide ? "vertical" : "horizontal"}
        className="activity-rail"
      >
        {(Object.keys(sections) as LeftSidebarTab[]).map((id) => {
          const [label, , icon] = sections[id];
          return (
            <Button
              key={id}
              variant="tab"
              role="tab"
              id={"sidebar-" + id}
              aria-label={id === "search" ? "Search code" : undefined}
              aria-controls="sidebar-content"
              tabIndex={tab === id ? 0 : -1}
              aria-selected={tab === id}
              onClick={() => select(id)}
            >
              <FontAwesomeIcon icon={icon} />
              <span>{label}</span>
              {id === "health" && issues > 0 && <span className="activity-count">{issues}</span>}
            </Button>
          );
        })}
      </Tabs>
      <Button
        variant="tab"
        className="rail-settings"
        type="button"
        onClick={settings}
        aria-label="Open project settings"
        title="Project settings"
        aria-haspopup="dialog"
      >
        <FontAwesomeIcon icon={faGear} />
        <span>Settings</span>
      </Button>
    </div>
  );
}
