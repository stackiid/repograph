export interface Presentation {
  title: string;
  notes: string;
  width: number;
  height: number;
  theme: "light" | "dark";
  background: "solid" | "transparent";
  labels: "details" | "names" | "paths";
  legend: boolean;
  spacing: number;
}
export const standard: Presentation = {
  title: "",
  notes: "",
  width: 1280,
  height: 800,
  theme: "light",
  background: "solid",
  labels: "details",
  legend: true,
  spacing: 1.2,
};
export function presentation(input: Partial<Presentation> = {}): Presentation {
  const p = { ...standard, ...input };
  if (
    !Number.isInteger(p.width) ||
    p.width < 640 ||
    p.width > 4096 ||
    !Number.isInteger(p.height) ||
    p.height < 420 ||
    p.height > 3072
  )
    throw new Error("Use a width of 640 to 4096 and a height of 420 to 3072 whole pixels.");
  if (
    !["dark", "light"].includes(p.theme) ||
    !["solid", "transparent"].includes(p.background) ||
    !["details", "names", "paths"].includes(p.labels) ||
    typeof p.legend !== "boolean" ||
    !Number.isFinite(p.spacing) ||
    p.spacing < 1 ||
    p.spacing > 1.6 ||
    typeof p.title !== "string" ||
    p.title.length > 80 ||
    typeof p.notes !== "string" ||
    p.notes.length > 160
  )
    throw new Error("Invalid diagram settings. Reset the presentation and try again.");
  return p;
}
export const palettes = {
  light: {
    canvas: "#fff8ed",
    card: "#ffffff",
    ink: "#291e19",
    muted: "#64534a",
    line: "#856959",
    entry: "#b4360c",
    cycle: "#8a5000",
    border: "#ab9080",
    group: "#f9ead6",
  },
  dark: {
    canvas: "#231e1d",
    card: "#1b1918",
    ink: "#fff3de",
    muted: "#cfbfb0",
    line: "#bd9d84",
    entry: "#ff8a50",
    cycle: "#ffd170",
    border: "#846957",
    group: "#342823",
  },
};
export type Palette = typeof palettes.light;
