import { layouts } from "@/core/graph/layoutEngine";
import type { LayoutMode } from "@/core/contracts/types";
import type { Appearance } from "./appearance";
import type { Display } from "./display";
export type Controls = {
  display: Display;
  change: (value: Display) => void;
  density: Appearance["density"];
  setDensity: (n: Appearance["density"]) => void;
  layout: LayoutMode;
  setLayout: (n: LayoutMode) => void;
  reset: () => void;
  resetGuide: () => void;
};
export function Personalization({
  display: d,
  change,
  density,
  setDensity,
  layout,
  setLayout,
  reset,
  resetGuide,
}: Controls) {
  return (
    <section className="ws-stack ws-ui ws-box">
      <h3>Personalization</h3>
      <div className="rg-settings">
        <label>
          Color theme
          <select
            value={d.color}
            onChange={(e) =>
              change({
                ...d,
                color:
                  e.target.value === "system"
                    ? "system"
                    : e.target.value === "light"
                      ? "light"
                      : "dark",
              })
            }
          >
            <option value="system">Follow system</option>
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </label>
        <label>
          Interface size
          <select
            value={d.size}
            onChange={(e) =>
              change({
                ...d,
                size:
                  e.target.value === "large"
                    ? "large"
                    : e.target.value === "larger"
                      ? "larger"
                      : "normal",
              })
            }
          >
            <option value="normal">Standard</option>
            <option value="large">Large</option>
            <option value="larger">Extra large</option>
          </select>
        </label>
        <label>
          Graph density
          <select
            value={density}
            onChange={(e) => setDensity(e.target.value === "compact" ? "compact" : "comfortable")}
          >
            <option value="comfortable">Comfortable</option>
            <option value="compact">Compact</option>
          </select>
        </label>
        <label>
          Default graph layout
          <select
            value={layout}
            onChange={(e) => {
              const mode = (Object.keys(layouts) as LayoutMode[]).find((k) => k === e.target.value);
              if (mode) setLayout(mode);
            }}
          >
            {Object.entries(layouts).map(([v, k]) => (
              <option key={v} value={v}>
                {k}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="ws-inline">
        <input
          type="checkbox"
          checked={d.shortcut}
          onChange={(e) => change({ ...d, shortcut: e.target.checked })}
        />
        Enable Ctrl or Cmd + K outside editors and dialogs
      </label>
      <p>
        Reset restores display, graph appearance, motion and commands. Privacy and analysis limits
        stay unchanged.
      </p>
      <div className="ws-actions">
        <button onClick={reset}>Reset personalization</button>
        <button onClick={resetGuide}>Reset first-use guide</button>
      </div>
    </section>
  );
}
