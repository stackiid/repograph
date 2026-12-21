import { useState } from "react";
import { faFolderOpen, faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button } from "@/shared/ui/controls/Button";
import { IconButton } from "@/shared/ui/controls/IconButton";
import { Select, Choice } from "@/shared/ui/controls/Select";
import { Switch } from "@/shared/ui/controls/Switch";
import { Slider } from "@/shared/ui/controls/Slider";
import { Tree } from "@/shared/ui/navigation/Tree";
import { Drawer } from "@/shared/ui/overlays/Drawer";
import { Notification } from "@/shared/ui/feedback/Notification";
import { files, DependencyMap } from "./DependencyMap";
const tree = [
  { name: "src", id: "source", children: files.map((name, i) => ({ name, id: String(i) })) },
];
export function MapPanel() {
  const [current, pick] = useState(2),
    [drawer, reveal] = useState(false),
    [layout, arrange] = useState("flow");
  const [labels, toggle] = useState(true),
    [scale, size] = useState(13);
  function reset() {
    pick(2);
    arrange("flow");
    toggle(true);
    size(13);
  }
  return (
    <div className="shell">
      <div className="bar">
        <Button onClick={() => reveal(true)}>
          <FontAwesomeIcon icon={faFolderOpen} />
          Files
        </Button>
        <code>
          <span>storefront / src / </span>
          {files[current]}
        </code>
        <div className="spacer" />
        <IconButton
          aria-label="Reset graph"
          title="Restore the starting layout and selection"
          onClick={reset}
        >
          <FontAwesomeIcon icon={faRotateLeft} />
        </IconButton>
      </div>
      <div className="map-area">
        <div className="canvas">
          <DependencyMap
            current={current}
            pick={pick}
            layout={layout}
            labels={labels}
            scale={scale}
          />
          <div className="key">
            <span>Selected path</span>
            <span>Other imports</span>
          </div>
        </div>
        <aside className="stack" aria-label="Graph settings">
          <div className="overline">Display</div>
          <label>
            Graph layout
            <Select aria-label="Graph layout" value={layout} onValueChange={arrange}>
              <Choice value="flow">Layered flow</Choice>
              <Choice value="free" disabled>
                Manual (locked)
              </Choice>
              <Choice value="circle">Circular</Choice>
            </Select>
          </label>
          <label className="line">
            File names
            <Switch checked={labels} onChange={(e) => toggle(e.target.checked)} />
          </label>
          <label>
            <span className="line">
              Label size<span>{scale} px</span>
            </span>
            <Slider
              aria-label="Label size"
              min={11}
              max={15}
              value={scale}
              disabled={!labels}
              onChange={(e) => size(Number(e.target.value))}
            />
          </label>
          <Button variant="primary" onClick={() => pick((current + 1) % files.length)}>
            Next file <span aria-hidden="true">→</span>
          </Button>
        </aside>
      </div>
      <div className="statusline">
        <Notification>
          Selected <code>{files[current]}</code>
        </Notification>
        <span>6 files / 7 imports</span>
      </div>
      {drawer && (
        <Drawer title="File explorer" close={() => reveal(false)} side="left">
          <div className="pad">
            <Tree
              label="Project files"
              items={tree}
              select={(id) => {
                pick(Number(id));
                reveal(false);
              }}
            />
          </div>
        </Drawer>
      )}
    </div>
  );
}
