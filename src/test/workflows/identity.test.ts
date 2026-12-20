import { expect, it } from "vitest";
import { readDisplay } from "../../features/settings/display";
import { defaultAppearance } from "../../features/settings/appearance";

it("follows the device until a manual choice, including legacy preferences", () => {
  expect(readDisplay(null).color).toBe("system");
  expect(readDisplay({}, "dark").color).toBe("dark");
  expect(readDisplay({}, "light").color).toBe("light");
  expect(readDisplay({ color: "system" }, "dark").color).toBe("system");
  expect(readDisplay({ color: "dark" }, "light").color).toBe("dark");
  expect(defaultAppearance.density).toBe("comfortable");
});
