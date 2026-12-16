import { it, expect } from "vitest";
import { project } from "../languages/project";
import { projectSearch } from "../../core/search/projectSearch";
import { compilePattern } from "../../core/search/pattern";
it("accepts bounded classes, anchors, escapes and repetition with case control", () => {
  for (const [pattern, text] of [
    ["^file[0-9]+\\.ts$", "File147.TS"],
    ["a.*b", "-aXYb"],
    ["x?b\\d\\s\\w", "b3 A"],
    ["^a+a$", "aa"],
    ["[^0-9]+", "a"],
  ])
    expect(compilePattern(pattern, false)(text)).toBe(true);
  for (const [pattern, text] of [
    ["^a+a$", "a"],
    ["^x$", "xx"],
    ["^a.*b$", "bac"],
    ["X", "x"],
    ["^a+$", "aa!"],
  ])
    expect(compilePattern(pattern, true)(text)).toBe(false);
  for (const q of [
    "",
    "(a+)+",
    "a**",
    "[z-a]",
    "[",
    "x\\",
    "a|b",
    "(?=x)",
    "\\1",
    "\\b",
    "a?",
    "a".repeat(129),
  ])
    expect(() => compilePattern(q, false)).toThrow();
});
it("searches all scopes with verified line numbers and excludes binary content", async () => {
  const g = await project({
    "a.ts": "export function greet(){}",
    "b.ts": "import {greet} from './a';\ngreet()",
    "c.txt": "greet",
  });
  g.sourceContents["c.txt"] = "greet\0";
  const q = { query: "greet", matchCase: true, mode: "source" as const };
  const text = await projectSearch(g, q);
  expect(text.hits).toHaveLength(3);
  expect(text.skipped).toBe(1);
  expect((await projectSearch(g, { ...q, mode: "identifier" })).hits).toHaveLength(2);
  expect(
    (await projectSearch(g, { ...q, mode: "filename", query: "b.ts" })).hits[0].line,
  ).toBeUndefined();
  expect((await projectSearch(g, { ...q, mode: "regex", query: "^greet" })).hits[0].line).toBe(2);
});
it("reports truncation, work caps, progress and real cancellation", async () => {
  const g = await project({ "a.ts": "export const a=2" });
  const q = { query: "x", matchCase: false, mode: "source" as const };
  g.sourceContents["a.ts"] = "x\n".repeat(600);
  expect((await projectSearch(g, q)).hits.length).toBe(200);
  g.sourceContents["a.ts"] = "y".repeat(17500);
  expect((await projectSearch(g, q)).longLines).toBe(1);
  g.sourceContents["a.ts"] = ("a".repeat(7000) + "\n").repeat(90);
  const ctrl = new AbortController();
  await expect(
    projectSearch(g, { ...q, signal: ctrl.signal, progress: () => ctrl.abort() }),
  ).rejects.toMatchObject({ name: "AbortError" });
  expect((await projectSearch(g, { ...q, mode: "regex", query: "x".repeat(110) })).limit).toMatch(
    /budget/,
  );
  await expect(projectSearch(g, { ...q, query: "z".repeat(257) })).rejects.toThrow();
});
