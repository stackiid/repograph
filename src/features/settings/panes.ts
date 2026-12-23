import { record } from "@/core/contracts/guards";
export type Side = "left" | "right";
export type Panes = { left: number; right: number; explorer: boolean };
export const defaults: Panes = { left: 340, right: 328, explorer: true };
export const minimum = { left: 288, right: 272 };
export const maximum = { left: 540, right: 520 };
export function readPanes(data: unknown): Panes {
  if (!record(data)) return { ...defaults };
  function valid(key: Side, value: unknown) {
    return typeof value === "number" &&
      Number.isInteger(value) &&
      value >= minimum[key] &&
      value <= maximum[key]
      ? value
      : defaults[key];
  }
  return {
    left: valid("left", data.left),
    right: valid("right", data.right),
    explorer: data.explorer !== false,
  };
}
// Reserve a working center and all four outer/interior gutters. Never persist
// a temporary clamp caused by rotation, zoom or opening a second pane.
export function fitPanes(width: number, want: Panes, showRight: boolean) {
  const available = Math.max(0, width - 32 - Math.min(500, Math.max(390, width - 660)));
  const left = want.explorer
    ? Math.max(minimum.left, Math.min(want.left, available - (showRight ? minimum.right : 0)))
    : 0;
  const right = showRight ? Math.max(minimum.right, Math.min(want.right, available - left)) : 0;
  return { left, right, available };
}
export function desktop(width: number, previous?: boolean) {
  return width >= (previous ? 984 : 1024);
}
