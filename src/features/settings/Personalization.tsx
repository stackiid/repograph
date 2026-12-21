import { Select, Choice } from "@/shared/ui/controls/Select";
import { Checkbox } from "@/shared/ui/controls/Checkbox";
import { Button } from "@/shared/ui/controls/Button";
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
          <Select
            value={d.color}
            onValueChange={(choiceValue) =>
              change({
                ...d,
                color:
                  choiceValue === "system" ? "system" : choiceValue === "light" ? "light" : "dark",
              })
            }
          >
            <Choice value="system">Follow system</Choice>
            <Choice value="dark">Dark</Choice>
            <Choice value="light">Light</Choice>
          </Select>
        </label>
        <label>
          Interface size
          <Select
            value={d.size}
            onValueChange={(choiceValue) =>
              change({
                ...d,
                size:
                  choiceValue === "large"
                    ? "large"
                    : choiceValue === "larger"
                      ? "larger"
                      : "normal",
              })
            }
          >
            <Choice value="normal">Standard</Choice>
            <Choice value="large">Large</Choice>
            <Choice value="larger">Extra large</Choice>
          </Select>
        </label>
        <label>
          Graph density
          <Select
            value={density}
            onValueChange={(choiceValue) =>
              setDensity(choiceValue === "compact" ? "compact" : "comfortable")
            }
          >
            <Choice value="comfortable">Comfortable</Choice>
            <Choice value="compact">Compact</Choice>
          </Select>
        </label>
        <label>
          Default graph layout
          <Select
            value={layout}
            onValueChange={(choiceValue) => {
              const mode = (Object.keys(layouts) as LayoutMode[]).find((k) => k === choiceValue);
              if (mode) setLayout(mode);
            }}
          >
            {Object.entries(layouts).map(([v, k]) => (
              <Choice key={v} value={v}>
                {k}
              </Choice>
            ))}
          </Select>
        </label>
      </div>
      <label className="ws-inline">
        <Checkbox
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
        <Button onClick={reset}>Reset personalization</Button>
        <Button onClick={resetGuide}>Reset first-use guide</Button>
      </div>
    </section>
  );
}
