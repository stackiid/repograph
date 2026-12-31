import { expect, it, vi } from "vitest";
import { register, landingCommands, matches } from "../../features/commands/registry";
import { readDisplay, readGuide } from "../../features/settings/display";
it("rejects duplicate IDs, reserved shortcuts and ambiguous palette aliases", () => {
  const c = { id: "one", label: "First", alias: "/zip", run: vi.fn() };
  expect(() => register([c, c])).toThrow();
  for (const alias of ["/zip", "Alt+S", "/ZIP"])
    expect(() => register([c, { ...c, id: "two", alias }])).toThrow();
  expect(matches(c, "/ZIP")).toBeTruthy();
  expect(matches(c, "fir")).toBeTruthy();
});
it("limits public and busy actions and runs a command exactly once", () => {
  const run = vi.fn(),
    x = { zip: run, theme: run, settings: run, snapshot: run, guide: run, demo: run };
  expect(landingCommands(x).some((a) => a.id === "github")).toBe(false);
  const cmd = landingCommands({ ...x, github: run });
  if (import.meta.env.MODE !== "private") cmd.find((a) => a.id === "github")!.run();
  else {
    expect(cmd.some((a) => a.id === "github")).toBe(false);
    cmd.find((a) => a.id === "zip")!.run();
  }
  expect(run).toHaveBeenCalledTimes(1);
  expect(landingCommands({ ...x, cancel: run }).map((a) => a.id)).toEqual([
    "cancel",
    "settings",
    "theme",
  ]);
});
it("recovers safe display settings and bounds guide steps", () => {
  expect(readDisplay(undefined, "light").color).toBe("light");
  expect(readDisplay({ color: "url(x)", size: -1, shortcut: "no" })).toEqual({
    color: "dark",
    size: "normal",
    shortcut: true,
  });
  expect(readDisplay({ color: "system", size: "larger", shortcut: false })).toEqual({
    color: "system",
    size: "larger",
    shortcut: false,
  });
  expect([2, -2, 88, {}, null, "done", "skipped"].map(readGuide)).toEqual([
    2,
    0,
    0,
    0,
    0,
    "done",
    "skipped",
  ]);
});
