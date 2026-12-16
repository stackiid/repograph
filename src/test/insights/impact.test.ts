import { expect, it } from "vitest";
import { project } from "../languages/project";
import { changeImpact } from "../../core/impact/changeImpact";
it("traces shortest reverse paths through cycles without attributing unresolved edges", async () => {
  const g = await project({
    "base.ts": "import './mid';export function base(){}",
    "mid.ts": "import {base} from './base';import './missing';export function run(){base()}",
    "app.ts": "import {run} from './mid';run()",
    "app.test.ts": "import './app'",
    "other.ts": "",
  });
  const d = changeImpact(g, "base.ts");
  expect(d.direct).toEqual(["mid.ts"]);
  expect(d.transitive).toEqual(["app.ts", "app.test.ts"]);
  expect(d.distance.has("other.ts")).toBe(false);
  expect(d.path("app.ts").map((e) => e.target)).toEqual(["mid.ts", "base.ts"]);
  expect(d.uses.get("mid.ts")?.some((r) => r.name === "base")).toBe(true);
  expect(d.unresolved[0].specifier).toBe("./missing");
  expect(d.tests).toContain("app.test.ts");
  expect(d.path("base.ts")).toEqual([]);
  expect(() => changeImpact(g, "none")).toThrow();
});
