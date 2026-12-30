import { it, expect } from "vitest";
import { analyzeExtractedFiles } from "@/core/analysis/analyzeProject";
import { ParserSession } from "@/core/analysis/incremental/parserSession";
import type { ProjectGraph } from "@/core/contracts/types";

function analyze(tree: Record<string, string>, parserSession: ParserSession, excluded = false) {
  return analyzeExtractedFiles({
    name: "fixture",
    sourceKind: "local-folder",
    isDemo: false,
    sourceOriginLabel: "Local folder",
    parserSession,
    options: excluded ? { scanExclusions: ["main.ts"] } : {},
    files: Object.keys(tree)
      .sort()
      .map((path) => ({
        path,
        content: tree[path],
        sizeBytes: new TextEncoder().encode(tree[path]).length,
      })),
  });
}
function canonical(g: ProjectGraph) {
  return JSON.stringify({
    ...g,
    id: null,
    analyzedAt: null,
    summary: { ...g.summary, timings: null },
  });
}
it("D2-02 checks each accepted edit against a fresh parse, including interrupted reads", async () => {
  let comparisons = 0;
  for (let seed = 1; seed <= 104; seed++) {
    const session = new ParserSession();
    let s = seed;
    function next() {
      return (s = (Math.imul(1664525, s) + 1013904223) >>> 0) % 100000;
    }
    const stem = "unit" + next(),
      key = stem + ".ts",
      src = (n: number) => `export function read(){return ${n}}`;
    const cfg = (name: string) =>
      JSON.stringify({ compilerOptions: { baseUrl: ".", paths: { "@key": [name] } } });
    const tree: Record<string, string> = {
      "main.ts": `import {read} from '@key'; import './late'; export const out=read();`,
      [key]: src(1),
      "main.test.ts": "import './main'",
      "tsconfig.json": cfg(stem),
    };
    async function verify(flag = false) {
      const a = await analyze(tree, session, flag),
        b = await analyze(tree, new ParserSession(), flag);
      expect(canonical(a), "seed " + seed + " step " + comparisons).toBe(canonical(b));
      comparisons++;
    }
    await verify();
    tree[key] = src(2 + (next() % 8));
    await verify();
    tree["late.ts"] = "import './main';export const added=" + next();
    await verify();
    tree["late/index.ts"] = tree[key];
    await verify();
    tree["new.ts"] = tree[key];
    delete tree[key];
    await verify();
    tree["tsconfig.json"] = cfg("new");
    await verify();
    const controller = new AbortController();
    controller.abort();
    await expect(
      analyzeExtractedFiles({
        name: "stop",
        isDemo: false,
        sourceKind: "local-folder",
        sourceOriginLabel: "Local folder",
        files: [],
        parserSession: session,
        signal: controller.signal,
      }),
    ).rejects.toThrow();
    delete tree["late.ts"];
    await verify();
    for (let j = 0; j < 12; j++) tree["new.ts"] = src(next());
    tree["package.json"] = JSON.stringify({ name: stem, dependencies: { react: "18" } });
    await verify();
    await verify(true);
    delete tree["new.ts"];
    await verify(true);
  }
  expect(comparisons).toBe(1040);
  console.log("D2-02 seeds 1..104, 1040 matched inventories, 104 aborted analyses");
}, 180000);
it("D2-03 reuses eligible results under full and constrained budgets and invalidates configuration", async () => {
  const tree = Object.fromEntries(
    Array.from({ length: 800 }, (_, i) => [
      "src/f" + i + ".ts",
      (i < 799 ? `import './f${i + 1}';` : "") + "export const value=1;",
    ]),
  );
  for (const limit of [undefined, 50000]) {
    const cache = new ParserSession(undefined, limit);
    await analyze(tree, cache);
    tree["src/f799.ts"] += "\nexport const edit" + String(limit ?? 0) + "=1;";
    const result = await analyze(tree, cache);
    expect(canonical(result)).toBe(canonical(await analyze(tree, new ParserSession())));
    expect(cache.stats.reused).toBeGreaterThan(0);
    if (limit) expect(cache.stats.reused).toBeLessThan(799);
    else expect(cache.stats.reused).toBe(799);
    console.log("D2-03", limit ?? "normal", cache.stats);
    await analyze({ ...tree, "tsconfig.json": "{}" }, cache);
    expect(cache.stats.reused).toBe(0);
    expect(cache.stats.reason).toMatch(/Configuration/);
  }
}, 60000);
