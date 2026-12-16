import { expect, it } from "vitest";
import { project } from "../languages/project";
import { navigationIndex } from "../../core/symbols/navigation";
it("round trips a renamed cross-file call with exact lines and no guessed target for missing names", async () => {
  const g = await project({
    "run.ts": "import {read as fetchIt} from './lib';\nfetchIt();\nmissing()",
    "lib.ts": "\n\nexport function read(){}",
  });
  const index = navigationIndex(g),
    ref = index.at("run.ts", 2)[0],
    def = index.definition(ref);
  expect(def?.file.id).toBe("lib.ts");
  expect(def?.symbol.line).toBe(3);
  expect(index.incoming.get(def!.symbol.id)).toContain(ref);
  expect(index.at("run.ts", 3)[0].targetId).toBeUndefined();
  expect(index.unlinked.some((r) => r.name === "missing")).toBe(true);
  expect(navigationIndex({ ...g, references: undefined }).at("run.ts", 2)).toEqual([]);
});
it("does not fabricate a declaration when star re-exports conflict", async () => {
  const g = await project({
    "a.ts": "export function work(){}",
    "b.ts": "export function work(){}",
    "barrel.ts": "export * from './a';export * from './b'",
    "use.ts": "import {work} from './barrel';work()",
  });
  const index = navigationIndex(g),
    r = index.at("use.ts", 1).find((x) => x.name === "work")!;
  expect(index.definition(r)).toBeUndefined();
  expect(r.method).toContain("ambiguous");
});
