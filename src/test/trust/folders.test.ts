import { it, expect } from "vitest";
import { DEFAULT_ANALYSIS_OPTIONS as options } from "@/core/contracts/types";
import {
  verifyRead,
  type Directory,
  inspectFolder,
  folderScope,
  readFolder,
  rulesFor,
} from "@/core/archive/folder";
import { revisionManifest } from "@/core/analysis/incremental/manifest";
const file = (path: string, text = "ok") =>
  Object.assign(new Blob([text]), {
    name: path.split("/").pop(),
    webkitRelativePath: path,
    lastModified: 1,
  }) as File;
const signal = new AbortController().signal;
const inspect = (...paths: string[]) => inspectFolder({ files: paths.map((p) => file(p)) }, signal);
it("rejects multiple roots, unsafe and duplicate normalized file names", async () => {
  for (const names of [
    ["a/b", "c/d"],
    ["root/../out"],
    ["r/a", "r/./a"],
    ["/abs"],
    ["root/C:/x"],
    ["noRoot"],
  ])
    await expect(inspect(...names)).rejects.toThrow();
});
it("previews independently of scanning, keeps case, metadata, ignored and size limits", async () => {
  const i = await inspect(
    "r/.env",
    "r/.git/log",
    "r/src/a.ts",
    "r/src/A.ts",
    "r/src/a.test.ts",
    "r/out/x",
    "r/pkg/logo.png",
  );
  const plan = folderScope(i, options, rulesFor("*.test.ts\npkg/", false));
  expect(plan.sources).toBe(2);
  expect(plan.ignored).toBe(5);
  expect(plan.collisions).toBe(1);
  expect((await readFolder(plan, signal)).files.map((x) => x.path).sort()).toEqual([
    "src/A.ts",
    "src/a.ts",
  ]);
  expect(
    folderScope(i, { ...options, maxFileCount: 1 }, rulesFor("", true)).omitted,
  ).toBeGreaterThan(0);
  expect(folderScope(i, { ...options, maxSingleFileBytes: 1 }, rulesFor("", false)).metadata).toBe(
    3,
  );
  expect(() => rulesFor("!danger", false)).toThrow();
});
it("detects same-size edits and keeps ambiguous moves apart", () => {
  const m = revisionManifest(
    { a: "1", b: "2", c: "3", d: "3" },
    { a: "2", bb: "2", cc: "3", dd: "3" },
  );
  expect(m.changed).toEqual(["a"]);
  expect(m.moves).toEqual([["b", "bb"]]);
  expect(m.ambiguous).toContain("c");
});

it("rejects content races with unchanged size and time, permission loss, cycles and interrupted batches", async () => {
  let content = "export const a=1",
    denied = false;
  const handle = {
    name: "shop",
    kind: "directory",
    queryPermission: async () => (denied ? "denied" : "granted"),
    async *values() {
      yield { kind: "file", name: "a.ts", getFile: async () => file("shop/a.ts", content) };
    },
  } as unknown as Directory;
  const root = { handle },
    inventory = await inspectFolder(root, signal);
  const plan = folderScope(inventory, options, rulesFor("", false));
  const old = await readFolder(plan, signal);
  const bodies = { "a.ts": old.files[0].content };
  content = "export const a=2";
  await expect(verifyRead(root, inventory, plan, signal, options, bodies)).rejects.toThrow();
  denied = true;
  await expect(inspectFolder(root, signal)).rejects.toThrow("permission");
  const loop = {
    kind: "directory",
    name: "loop",
    async *values() {
      yield loop;
    },
  } as unknown as Directory;
  await expect(inspectFolder({ handle: loop }, signal)).rejects.toThrow("Cyclic");
  const c = new AbortController();
  const pending = readFolder(plan, c.signal);
  c.abort();
  await expect(pending).rejects.toThrow();
});
