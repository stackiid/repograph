import { useLayoutEffect, useState } from "react";
import { Wordmark } from "@/shared/brand/Wordmark";
import { Select, Choice } from "@/shared/ui/controls/Select";
import { Checkbox } from "@/shared/ui/controls/Checkbox";
import { Button } from "@/shared/ui/controls/Button";
import { Link } from "@/shared/ui/controls/Link";
import { Tabs } from "@/shared/ui/navigation/Tabs";
import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { MapPanel } from "./MapPanel";
import { ImportPanel } from "./ImportPanel";
import { FeedbackPanel } from "./FeedbackPanel";
const sections = ["Graph", "Import", "Feedback"];
export function Gallery() {
  const [theme, setTheme] = useState("system");
  const [compact, density] = useState(false);
  const [tab, open] = useState(0);
  useLayoutEffect(() => {
    const root = document.documentElement;
    const device = matchMedia("(prefers-color-scheme: dark)");
    function paint() {
      root.dataset.theme = theme === "system" ? (device.matches ? "dark" : "light") : theme;
    }
    paint();
    device.addEventListener("change", paint);
    return () => device.removeEventListener("change", paint);
  }, [theme]);
  useLayoutEffect(() => {
    document.documentElement.dataset.density = compact ? "compact" : "comfortable";
  }, [compact]);
  return (
    <>
      <header className="masthead">
        <div className="rail">
          <Wordmark />
          <span className="crumb">/</span>
          <span className="crumb">Design review</span>
          <div className="spacer" />
          <label className="compact">
            <Checkbox checked={compact} onChange={(e) => density(e.target.checked)} />
            Compact
          </label>
          <Select aria-label="Theme" value={theme} onValueChange={setTheme}>
            <Choice value="system">System</Choice>
            <Choice value="dark">Dark</Choice>
            <Choice value="light">Light</Choice>
          </Select>
        </div>
      </header>
      <main className="rail">
        <div className="lead">
          <div>
            <div className="overline">Interface / 02</div>
            <h1>Workspace controls</h1>
            <p>
              Follow a dependency, try an import or review a warning. All changes stay in this demo.
            </p>
          </div>
          <Link href="#keyboard">Keyboard guide</Link>
        </div>
        <Tabs aria-label="Review sections">
          {sections.map((name, i) => (
            <Button
              key={name}
              role="tab"
              variant="tab"
              id={"tab" + i}
              aria-selected={i === tab}
              aria-controls="view"
              tabIndex={i === tab ? 0 : -1}
              onClick={() => open(i)}
            >
              {name}
            </Button>
          ))}
        </Tabs>
        <section id="view" role="tabpanel" aria-labelledby={"tab" + tab}>
          {tab === 0 ? <MapPanel /> : tab === 1 ? <ImportPanel /> : <FeedbackPanel />}
        </section>
        <Disclosure id="keyboard">
          <summary>Keyboard guide</summary>
          <p>
            Tab moves between controls. Use arrow keys in a list, tree or tab strip. Home and End
            move to the first or last item.
          </p>
          <p>
            Type a name in a dropdown to find it. Press Enter to choose, or Escape to close. A
            removal always starts with Cancel focused.
          </p>
        </Disclosure>
      </main>
    </>
  );
}
