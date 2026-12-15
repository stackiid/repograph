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
          <select value={layout} onChange={(e) => setLayout(e.target.value as LayoutMode)}>
            {Object.entries(layouts).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        {(Object.keys(appearanceOptions) as (keyof Appearance)[]).map((key) => (
          <label key={key}>
            {labels[key]}
            <select
              value={appearance[key]}
              onChange={(e) => change({ ...appearance, [key]: e.target.value })}
            >
              {Object.entries(appearanceOptions[key]).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <p>
        Auto uses compact cards at 100 files or 160 links. At 400 files or 760 links, it can fold
        folders. Full keeps individual files unless you fold them. Compact detail always hides
        directory and count rows. Large views render the visible area. All labels can slow dense
        graphs.
      </p>
      <button
        onClick={() => {
          change(defaultAppearance);
          setLayout("hierarchical");
        }}
      >
        Reset appearance
      </button>
    </>
  );
}
