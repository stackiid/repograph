import { it, expect } from "vitest";
import { project } from "../languages/project";
import { compareGraphs } from "../../core/comparison/compare";
import { compareRequest, validResult } from "../../core/comparison/job";
import legacy from "../fixtures/legacy-v1.json";
import { snapshotPayload } from "../../core/export/snapshot";
it("compares paths, symbol groups and relationship evidence independently of project IDs", async () => {
  const a = await project({
    "lib.ts": "export function read(){}",
    "use.ts": "import './lib';import './old'",
    "old.ts": "export const OLD=1",
  });
  const b = await project({
    "lib.ts": "export function read(n){}",
    "use.ts": "import {read} from './lib';read(2);import './new'",
    "new.ts": "export const NEW=2",
  });
  const d = compareGraphs(a, b);
  expect(d.files.added).toEqual(["new.ts"]);
  expect(d.files.removed).toEqual(["old.ts"]);
  expect(d.files.changed).toHaveLength(2);
  for (const kind of ["added", "removed", "changed"] as const) {
    expect(d.relationships[kind].length).toBe(1);
    expect(d.symbols[kind].length).toBe(1);
  }
  expect(compareGraphs(a, snapshotPayload(a)).unknown).toHaveLength(3);
  expect(compareGraphs(a, snapshotPayload(a)).relationships.changed).toEqual([]);
});
it("locates same-size body edits without attributing changes to adjacent symbols", async () => {
  const code = "export function a(){return 1} function b(){}\r\nfunction c(){\r\n return 3\r\n}";
  const first = await project({ "x.ts": code });
  const second = await project({ "x.ts": code.replace("1", "2").replace("3", "4") });
  expect(compareGraphs(first, second).symbols.changed).toEqual([
    "x.ts · a · declaration text changed",
    "x.ts · c · declaration text changed",
  ]);
  expect(compareGraphs(snapshotPayload(first), second).symbols.changed).toEqual([]);
});
it("does not silently promote identical content to a rename", async () => {
  const a = await project({ "one.ts": "a", "same.ts": "b", "also.ts": "b", "empty.ts": "" });
  const b = await project({ "moved.ts": "a", "two.ts": "b", "blank.ts": "" });
  const d = compareGraphs(a, b);
  expect(d.possible).toEqual(["one.ts to moved.ts"]);
  expect(d.ambiguous).toHaveLength(1);
  expect(d.files.removed).toHaveLength(4);
  expect(compareGraphs(a, snapshotPayload(b)).possible).toHaveLength(0);
});
it("accepts supported legacy JSON and rejects malformed or incompatible schemas without a diff", async () => {
  const graph = await project({ "a.ts": "" });
  const request = (s: string) =>
    compareRequest({ version: 1, before: graph, after: new File([s], "x.json") });
  const result = await request(JSON.stringify(legacy));
  expect(validResult(result)).toBe(true);
  expect(result.after).toContain("1.0.0 migrated");
  await expect(request('{"schemaVersion":"42.0.0"}')).rejects.toThrow(/schema/);
  await expect(request("[]xx")).rejects.toThrow(/JSON/);
  await expect(compareRequest({ version: 2 })).rejects.toThrow();
});
