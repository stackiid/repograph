import { expect, it } from "vitest";
import { project } from "../languages/project";
import { ParserSession } from "../../core/analysis/incremental/parserSession";
import { updateGraph } from "../../core/analysis/incremental/update";
import { DEFAULT_ANALYSIS_OPTIONS, type ProjectGraph } from "../../core/contracts/types";
import { adapterFor } from "../../core/parsers/adapterRegistry";

function stable(graph: ProjectGraph) {
  const {
    id,
    analyzedAt,
    summary: { timings, ...counts },
    ...output
  } = graph;
  return { ...output, summary: counts };
}
async function parity(session: ParserSession, files: Record<string, string>) {
  const incremental = await project(files, { parserSession: session });
  const full = await project(files);
  expect(stable(incremental)).toStrictEqual(stable(full));
  return incremental;
}
it("invalidates additions, deletions, renames and same-length changes including unchanged importers", async () => {
  const cache = new ParserSession();
  const base = {
    "src/main.ts": "import {a} from './lib'; export const output=a()",
    "src/lib.ts": "export function a(){return 0}",
  };
  const first = await parity(cache, base);
  expect(cache.stats.reused).toBe(0);
  const other = await parity(cache, { ...base, "src/lib.ts": "export function b(){return 0}" });
  expect(cache.stats).toMatchObject({ parsed: 1, reused: 1 });
  expect(other.references).not.toEqual(first.references);
  const renamed = await parity(cache, {
    "src/main.ts": base["src/main.ts"],
    "src/new.ts": base["src/lib.ts"],
  });
  expect(cache.stats).toMatchObject({ parsed: 1, reused: 1 });
  expect(renamed.summary.unresolvedLocalCount).toBe(1);
  const restored = await parity(cache, { ...base, "src/new.ts": base["src/lib.ts"] });
  expect(cache.stats.reused).toBe(2);
  expect(restored.summary.unresolvedLocalCount).toBe(0);
  const after = await parity(cache, { "src/main.ts": base["src/main.ts"] });
  expect(after.edges).toHaveLength(0);
  expect(cache.stats).toMatchObject({ parsed: 0, reused: 1 });
  expect(updateGraph(first, after).id).toBe(first.id);
});
it("rebuilds aliases, cycle information, package exports and analysis options", async () => {
  const cache = new ParserSession();
  const files = {
    "src/a.ts": "import '@lib'",
    "src/b.ts": "import './a'",
    "src/c.ts": "export const n=0",
    "tsconfig.json": '{"compilerOptions":{"paths":{"@lib":["src/b"]}}}',
  };
  await parity(cache, files);
  const next = { ...files, "tsconfig.json": files["tsconfig.json"].replace("src/b", "src/c") };
  await parity(cache, next);
  expect(cache.stats.reused).toBe(0);
  expect(cache.stats.reason).toMatch(/Configuration/);
  await parity(cache, { ...next, "package.json": '{"name":"example","exports":"./src/a.ts"}' });
  expect(cache.stats.reused).toBe(0);
  const opts = { scanSecretPatterns: false, includeSymbolEdges: false };
  const actual = await project(next, { options: opts, parserSession: cache });
  expect(cache.stats.reused).toBe(0);
  expect(stable(actual)).toStrictEqual(stable(await project(next, { options: opts })));
});
it("matches full results for all adapters, metadata, parse errors, removals and cyclic edges", async () => {
  const cache = new ParserSession();
  const files = {
    "a.py": "import b",
    "b.py": "import a",
    "f.go": "package demo\nfunc X() {}",
    "A.java": "class A {}",
    "main.tsx": "export const App=()=> <div/>",
    "doc.md": "Hello",
    "bad.ts": "function {",
  };
  const graph = await parity(cache, files);
  graph.nodes[0].symbols.splice(0);
  await parity(cache, files);
  expect(cache.stats.reused).toBe(5);
  expect(cache.stats.parsed).toBe(1);
  await parity(cache, {
    ...files,
    "b.py": "from missing import foo",
    "bad.ts": "export const ok = true",
  });
  expect(cache.stats.parsed).toBe(2);
});
it("drops the whole damaged generation and repairs cache from fresh input", async () => {
  const cache = new ParserSession();
  const adapter = adapterFor("typescript");
  if (!adapter) throw new Error("No TS adapter");
  cache.begin([], DEFAULT_ANALYSIS_OPTIONS);
  cache.parse(adapter, "a.ts", "import './b'", "typescript");
  const state = cache.commit();
  const entry = state?.entries.get("a.ts");
  if (!entry) throw new Error("No cache entry");
  entry.parsed.imports = [];
  const broken = new ParserSession(state),
    files = { "a.ts": "import './b'", "b.ts": "" };
  const result = await parity(broken, files);
  expect(broken.stats.reason).toMatch(/validation/);
  expect(broken.stats.reused).toBe(0);
  expect(result.edges.length).toBe(1);
  await parity(broken, files);
  expect(broken.stats.reused).toBe(2);
});
it("does not publish a cancelled parser generation", async () => {
  const cache = new ParserSession(),
    files = { "a.ts": "export const x=1" };
  await parity(cache, files);
  const controller = new AbortController();
  await expect(
    project(
      { "a.ts": "export const x=2" },
      { parserSession: cache, signal: controller.signal, onProgress: () => controller.abort() },
    ),
  ).rejects.toMatchObject({ name: "AbortError" });
  await parity(cache, files);
  expect(cache.stats.reused).toBe(1);
});
