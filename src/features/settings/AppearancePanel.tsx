import { Select, Choice } from "@/shared/ui/controls/Select";
import { Button } from "@/shared/ui/controls/Button";
import { layouts } from "@/core/graph/layoutEngine";
import type { LayoutMode } from "@/core/contracts/types";
import { appearanceOptions, defaultAppearance, type Appearance } from "./appearance";
const labels = {
  style: "Node style",
  edge: "Edge style",
  density: "Density",
  labels: "Link labels",
  spacing: "Spacing",
  detail: "Detail level",
};
export interface AppearanceProps {
  appearance: Appearance;
  change: (a: Appearance) => void;
  layout: LayoutMode;
  setLayout: (l: LayoutMode) => void;
}
export function AppearancePanel({ appearance, change, layout, setLayout }: AppearanceProps) {
  return (
    <>
      <p>
        These preferences are saved in this browser. Change light or dark theme in the toolbar and
        motion in Settings.
      </p>
      <div className="explore-grid">
        <label>
          Layout
          <Select
            value={layout}
            onValueChange={(choiceValue) => setLayout(choiceValue as LayoutMode)}
          >
            {Object.entries(layouts).map(([k, v]) => (
              <Choice key={k} value={k}>
                {v}
              </Choice>
            ))}
          </Select>
        </label>
        {(Object.keys(appearanceOptions) as (keyof Appearance)[]).map((key) => (
          <label key={key}>
            {labels[key]}
            <Select
              value={appearance[key]}
              onValueChange={(choiceValue) => change({ ...appearance, [key]: choiceValue })}
            >
              {Object.entries(appearanceOptions[key]).map(([k, v]) => (
                <Choice key={k} value={k}>
                  {v}
                </Choice>
              ))}
            </Select>
          </label>
        ))}
      </div>
      <p>
        Auto uses compact cards at 100 files or 160 links. At 400 files or 760 links, it can fold
        folders. Full keeps individual files unless you fold them. Compact detail always hides
        directory and count rows. Large views render the visible area. All labels can slow dense
        graphs.
      </p>
      <Button
        onClick={() => {
          change(defaultAppearance);
          setLayout("hierarchical");
        }}
      >
        Reset appearance
      </Button>
    </>
  );
}
