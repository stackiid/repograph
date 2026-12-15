import { record } from "@/core/contracts/guards";
export const appearanceOptions = {
  style: { filled: "Filled", outline: "Outline" },
  edge: { default: "Curved", straight: "Straight", smoothstep: "Stepped" },
  density: { comfortable: "Comfortable", compact: "Compact" },
  labels: { auto: "Automatic", all: "All", selection: "Selection and path" },
  spacing: { normal: "Normal", wide: "Wide", large: "Extra wide" },
  detail: { auto: "Automatic", full: "Full", compact: "Compact" },
};
export type Appearance = {
  [K in keyof typeof appearanceOptions]: keyof (typeof appearanceOptions)[K];
};
export const defaultAppearance: Appearance = {
  style: "filled",
  edge: "default",
  density: "comfortable",
  labels: "auto",
  spacing: "normal",
  detail: "auto",
};
export function readAppearance(input: unknown) {
  const next = { ...defaultAppearance };
  if (record(input))
    for (const k of Object.keys(next) as (keyof Appearance)[]) {
      const v = input[k];
      if (typeof v === "string" && Object.prototype.hasOwnProperty.call(appearanceOptions[k], v))
        Object.assign(next, { [k]: v });
    }
  return next;
}
