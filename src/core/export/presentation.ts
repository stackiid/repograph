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
    canvas: "#f5f8fa",
    card: "#ffffff",
    ink: "#112936",
    muted: "#455b6b",
    line: "#516980",
    entry: "#09675d",
    cycle: "#9d410f",
    border: "#93a7b4",
    group: "#e6edf1",
  },
  dark: {
    canvas: "#0b1116",
    card: "#17252d",
    ink: "#eff6fa",
    muted: "#b8cbd7",
    line: "#91b4cc",
    entry: "#56dfc7",
    cycle: "#ffc07c",
    border: "#638092",
    group: "#122029",
  },
};
export type Palette = typeof palettes.light;
