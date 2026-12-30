import { Button } from "@/shared/ui/controls/Button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCubes,
  faLayerGroup,
  faDiagramProject,
  faCode,
  faRoute,
  faCube,
  faSwatchbook,
  faFlask,
  faFileLines,
  faScaleBalanced,
  faPlug,
  faCodeCompare,
  faPhone,
  faTriangleExclamation,
  faRotate,
  faChartColumn,
  faListCheck,
  faSliders,
} from "@fortawesome/free-solid-svg-icons";
import type { Screen } from "../architecture/navigation";
const views = {
  Review: {
    Overview: faLayerGroup,
    Impact: faDiagramProject,
    Compare: faCodeCompare,
    "Review changes": faListCheck,
  },
  Evidence: {
    Technologies: faCubes,
    Symbols: faCode,
    "Calls & flow": faPhone,
    Routes: faRoute,
    Components: faCube,
    "Design system": faSwatchbook,
    Tests: faFlask,
  },
  Project: { Profiles: faSliders, Decisions: faFileLines, Extensions: faPlug },
};
type Groups = typeof views;
export type InsightTab = { [G in keyof Groups]: keyof Groups[G] }[keyof Groups];
const health = {
  "Risk map": faTriangleExclamation,
  Cycles: faRotate,
  Metrics: faChartColumn,
  Findings: faListCheck,
  Rules: faScaleBalanced,
} as const;
export type Health = (screen: Screen) => void;
export function ReviewRail({
  active,
  change,
  healthView,
}: {
  active: InsightTab;
  change: (view: InsightTab) => void;
  healthView: Health;
}) {
  return (
    <div role="group" aria-label="Insight views" className="review-rail">
      {Object.entries(views).map(([group, items]) => (
        <div key={group}>
          <span>{group}</span>
          {Object.entries(items).map(([label, icon]) => (
            <Button
              key={label}
              data-initial-focus={active === label || undefined}
              aria-pressed={active === label}
              onClick={(event) => {
                event.currentTarget.scrollIntoView({ inline: "nearest", block: "nearest" });
                change(label as InsightTab);
              }}
            >
              <FontAwesomeIcon icon={icon} />
              {label}
            </Button>
          ))}
          {group === "Review" &&
            Object.entries(health).map(([label, icon]) => (
              <Button key={label} onClick={() => healthView(label as Screen)}>
                <FontAwesomeIcon icon={icon} />
                {label}
              </Button>
            ))}
        </div>
      ))}
    </div>
  );
}
