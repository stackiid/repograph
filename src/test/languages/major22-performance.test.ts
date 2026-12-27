import { it, expect } from "vitest";
import { project } from "./project";
import { ParserSession } from "../../core/analysis/incremental/parserSession";
import { sourceLines, countSourceLines } from "../../core/source/lines";
import { samples } from "./samples";

it("retains small files on both sides of an oversized cache entry and still updates the graph", async () => {
  const parserSession = new ParserSession(undefined, 4096);
  const files = {
    "a.coffee": "x = require './z'",
    "b.glsl": "//" + "x".repeat(8000) + '\n#include "one.glsl"',
    "z.coffee": "exports.read = -> 1",
    "one.glsl": "float one(){ return 1.0; }",
  };
  await project(files, { parserSession });
  const updated = { ...files, "b.glsl": files["b.glsl"].replace("one.glsl", "two.glsl") };
  const warm = await project(updated, { parserSession });
  const cold = await project(updated);
  expect(parserSession.stats).toMatchObject({ parsed: 1, reused: 3 });
  expect(warm.edges).toEqual(cold.edges);
  expect(warm.unresolvedImports).toEqual(cold.unresolvedImports);
  expect(warm.edges).toHaveLength(1);
});
it("skips oversized parse outputs without emptying the remaining cache", async () => {
  const parserSession = new ParserSession(undefined, 4096);
  const text = Array.from({ length: 85 }, (_, i) => "def value" + i + "(): pass").join("\n");
  const files = { "A.bzl": text, "z.rkt": "(define x 1)" };
  await project(files, { parserSession });
  const g = await project(files, { parserSession });
  expect(g.nodes.find((n) => n.id === "A.bzl")?.symbols).toHaveLength(85);
  expect(parserSession.stats).toMatchObject({ parsed: 1, reused: 1 });
});
it("streams newlines without changing source coordinates or final blank lines", async () => {
  for (const text of ["", "x", "a\r\nb\rc\nd\u2028e\u2029", "\n".repeat(9000)]) {
    const lines = text.split(/\r\n|[\n\r\u2028\u2029]/);
    expect(countSourceLines(text)).toBe(lines.length);
    expect([...sourceLines(text)]).toEqual(lines);
  }
  const g = await project({
    "a.frag": '\r\n\r\u2028\u2029#include "b.glsl"\n',
    "b.glsl": "float pi;",
  });
  expect(g.edges[0].evidence[0].line).toBe(5);
  expect(g.nodes.find((n) => n.id === "a.frag")?.lineCount).toBe(6);
});
it("honors cancellation while scanning only metadata", async () => {
  const ctl = new AbortController();
  const items = Object.fromEntries(
    Array.from({ length: 200 }, (_, i) => ["doc" + i + ".txt", "Text"]),
  );
  let count = 0;
  await expect(
    project(items, {
      signal: ctl.signal,
      onProgress: (event) => {
        if (event.stage === "parsing-source") {
          count = event.completed ?? 0;
          ctl.abort();
        }
      },
    }),
  ).rejects.toMatchObject({ name: "AbortError" });
  expect(count).toBeGreaterThan(0);
  expect(count).toBeLessThan(200);
});
it("reuses the 70-language cache while re-evaluating changed targets", async () => {
  const parserSession = new ParserSession();
  const mixed: Record<string, string> = {};
  for (const [id, entry, code, lib, src, , other] of samples)
    for (const [p, v] of Object.entries({ [entry]: code, [lib]: src, ...other }))
      mixed[id + "/" + p] = v;
  await project(mixed, { parserSession });
  mixed["glsl/light.glsl"] = '#include "main.frag"';
  const a = await project(mixed, { parserSession });
  expect(parserSession.stats).toMatchObject({ reused: 139, parsed: 1 });
  const b = await project(mixed);
  expect(a.edges).toEqual(b.edges);
  expect(a.cycles).toEqual(b.cycles);
  expect(a.cycles.length).toBeGreaterThan(0);
});
