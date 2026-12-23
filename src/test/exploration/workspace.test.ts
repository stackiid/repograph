import { expect, it } from "vitest";
import { defaults, readPanes, fitPanes, desktop } from "../../features/settings/panes";
import { branches, visibleEntries } from "../../features/graph-explorer/tree/branches";
import { groupFiles } from "../../core/graph/groupFiles";
import { project } from "../languages/project";

it("defaults to the explorer, ignores injected paths and validates saved pane dimensions", () => {
  expect(readPanes({ right: Infinity, left: 100, explorer: "no", file: "project/src" })).toEqual(
    defaults,
  );
  expect(readPanes({ right: 312, left: 400, explorer: false })).toEqual({
    right: 312,
    left: 400,
    explorer: false,
  });
  expect(readPanes(null)).toEqual(defaults);
});
it("reserves a usable canvas when both panes prefer their maximum widths", () => {
  for (let width = 984; width <= 2560; width += 4) {
    const fit = fitPanes(width, { explorer: true, left: 540, right: 520 }, true);
    expect(width - fit.left - fit.right - 32).toBeGreaterThanOrEqual(390);
    expect(fit.left).toBeGreaterThanOrEqual(288);
    expect(fit.right).toBeGreaterThanOrEqual(272);
  }
  expect(fitPanes(1120, { ...defaults, explorer: false }, false)).toMatchObject({
    left: 0,
    right: 0,
  });
});
it("does not flap between drawer and dock when a breakpoint is crossed twice", () => {
  expect([desktop(1024), desktop(1000, true), desktop(983, true), desktop(1000, false)]).toEqual([
    true,
    true,
    false,
    false,
  ]);
});
it("derives unrepresented parent directories and respects collapse without hiding siblings", async () => {
  const g = await project({ "src/modules/ui/a.ts": "", "src/api/client.ts": "", "main.ts": "" });
  const root = branches(groupFiles(g, ""), 150);
  expect(root.count).toBe(3);
  const rows = visibleEntries(root, { "src/modules": false });
  expect(rows.some((n) => n.item.path === "src/modules/ui")).toBe(false);
  expect(rows.find((n) => n.item.path === "src/api/client.ts")?.depth).toBe(3);
  expect(rows.find((n) => n.item.path === "main.ts")?.depth).toBe(1);
  expect(visibleEntries(root, {}).find((n) => n.item.path === "src/modules/ui/a.ts")?.depth).toBe(
    4,
  );
});
it("matches hostile folder names without prototype inheritance", async () => {
  // The archive guard rejects reserved paths. Exercise rendering in isolation.
  const g = await project({ "a/f.ts": "", "b/file.ts": "" });
  const folders = groupFiles(g, "");
  folders[0].directory = "__proto__/constructor";
  folders[1].directory = "toString";
  const root = branches(folders, 150);
  expect(visibleEntries(root, {}, false)).toHaveLength(1);
  expect(visibleEntries(root, { ["__proto__"]: false }).map((n) => n.item.path)).toEqual([
    ".",
    "__proto__",
    "toString",
    "b/file.ts",
  ]);
});
it("bounds the first tree page and honors search before pagination", async () => {
  const g = await project({ "a/one.ts": "", "b/two.ts": "", "c/three.ts": "" });
  const root = branches(groupFiles(g, ""), 2);
  expect(root.count).toBe(3);
  expect(root.children.size).toBe(2);
  expect(branches(groupFiles(g, "three.ts"), 2).count).toBe(1);
});
