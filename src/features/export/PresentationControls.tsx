import { standard, type Presentation } from "@/core/export/presentation";
interface Props {
  value: Presentation;
  change: (value: Presentation) => void;
}
export function PresentationControls({ value: p, change }: Props) {
  function field<K extends keyof Presentation>(key: K, value: Presentation[K]) {
    change({ ...p, [key]: value });
  }
  return (
    <fieldset className="rg-style">
      <legend>Diagram settings</legend>
      <label className="rg-wide">
        Title
        <input
          placeholder="Project name"
          maxLength={80}
          value={p.title}
          onChange={(e) => field("title", e.target.value)}
        />
      </label>
      <label className="rg-wide">
        Notes
        <input
          placeholder="Optional context for readers"
          maxLength={160}
          value={p.notes}
          onChange={(e) => field("notes", e.target.value)}
        />
      </label>
      <label>
        Width (px)
        <input
          type="number"
          min={640}
          max={4096}
          value={p.width || ""}
          onChange={(e) => field("width", Number(e.target.value))}
        />
      </label>
      <label>
        Height (px)
        <input
          type="number"
          min={420}
          max={3072}
          value={p.height || ""}
          onChange={(e) => field("height", Number(e.target.value))}
        />
      </label>
      <label>
        Theme
        <select
          value={p.theme}
          onChange={(e) => field("theme", e.target.value === "light" ? "light" : "dark")}
        >
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
      <label>
        Background
        <select
          value={p.background}
          onChange={(e) =>
            field("background", e.target.value === "solid" ? "solid" : "transparent")
          }
        >
          <option value="solid">Solid</option>
          <option value="transparent">Transparent</option>
        </select>
      </label>
      <label>
        File labels
        <select
          value={p.labels}
          onChange={(e) =>
            field(
              "labels",
              e.target.value === "names"
                ? "names"
                : e.target.value === "paths"
                  ? "paths"
                  : "details",
            )
          }
        >
          <option value="details">Details</option>
          <option value="names">Names</option>
          <option value="paths">Paths</option>
        </select>
      </label>
      <label>
        Legend
        <select
          value={p.legend ? "show" : "hide"}
          onChange={(e) => field("legend", e.target.value === "show")}
        >
          <option value="show">Show</option>
          <option value="hide">Hide</option>
        </select>
      </label>
      <label>
        Spacing
        <select value={p.spacing} onChange={(e) => field("spacing", Number(e.target.value))}>
          <option value={1}>Compact</option>
          <option value={1.2}>Standard</option>
          <option value={1.6}>Spacious</option>
        </select>
      </label>
      <button type="button" onClick={() => change(standard)}>
        Reset style
      </button>
    </fieldset>
  );
}
