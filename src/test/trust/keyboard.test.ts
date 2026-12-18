import { it, expect } from "vitest";
import { nextTab } from "../../features/accessibility/tabKeys";
it("wraps horizontal tabs, jumps to the ends and leaves native navigation intact", () => {
  expect(nextTab("ArrowLeft", 0, 4)).toBe(3);
  expect(nextTab("ArrowRight", 3, 4)).toBe(0);
  expect(nextTab("Home", 2, 4)).toBe(0);
  expect(nextTab("End", 2, 4)).toBe(3);
  for (const k of ["Tab", "Enter", "Escape", "ArrowUp"]) expect(nextTab(k, 1, 4)).toBeNull();
  expect(nextTab("End", 0, 0)).toBeNull();
});
