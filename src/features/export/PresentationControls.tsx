import { Input } from "@/shared/ui/controls/Input";
import { NumberField } from "@/shared/ui/controls/NumberField";
import { Select, Choice } from "@/shared/ui/controls/Select";
import { Button } from "@/shared/ui/controls/Button";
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
        <Input
          placeholder="Project name"
          maxLength={80}
          value={p.title}
          onChange={(e) => field("title", e.target.value)}
        />
      </label>
      <label className="rg-wide">
        Notes
        <Input
          placeholder="Optional context for readers"
          maxLength={160}
          value={p.notes}
          onChange={(e) => field("notes", e.target.value)}
        />
      </label>
      <label>
        Width (px)
        <NumberField
          type="number"
          min={640}
          max={4096}
          value={p.width || ""}
          onChange={(e) => field("width", Number(e.target.value))}
        />
      </label>
      <label>
        Height (px)
        <NumberField
          type="number"
          min={420}
          max={3072}
          value={p.height || ""}
          onChange={(e) => field("height", Number(e.target.value))}
        />
      </label>
      <label>
        Theme
        <Select
          value={p.theme}
          onValueChange={(choiceValue) =>
            field("theme", choiceValue === "light" ? "light" : "dark")
          }
        >
          <Choice value="light">Light</Choice>
          <Choice value="dark">Dark</Choice>
        </Select>
      </label>
      <label>
        Background
        <Select
          value={p.background}
          onValueChange={(choiceValue) =>
            field("background", choiceValue === "solid" ? "solid" : "transparent")
          }
        >
          <Choice value="solid">Solid</Choice>
          <Choice value="transparent">Transparent</Choice>
        </Select>
      </label>
      <label>
        File labels
        <Select
          value={p.labels}
          onValueChange={(choiceValue) =>
            field(
              "labels",
              choiceValue === "names" ? "names" : choiceValue === "paths" ? "paths" : "details",
            )
          }
        >
          <Choice value="details">Details</Choice>
          <Choice value="names">Names</Choice>
          <Choice value="paths">Paths</Choice>
        </Select>
      </label>
      <label>
        Legend
        <Select
          value={p.legend ? "show" : "hide"}
          onValueChange={(choiceValue) => field("legend", choiceValue === "show")}
        >
          <Choice value="show">Show</Choice>
          <Choice value="hide">Hide</Choice>
        </Select>
      </label>
      <label>
        Spacing
        <Select
          value={p.spacing}
          onValueChange={(choiceValue) => field("spacing", Number(choiceValue))}
        >
          <Choice value={1}>Compact</Choice>
          <Choice value={1.2}>Standard</Choice>
          <Choice value={1.6}>Spacious</Choice>
        </Select>
      </label>
      <Button type="button" onClick={() => change(standard)}>
        Reset style
      </Button>
    </fieldset>
  );
}
