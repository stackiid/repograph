import { describe, it, expect } from "vitest";
import { project } from "../languages/project";
import { review, identity } from "../../core/review/review";
import { parsePatch, matchPatch } from "../../core/review/patches";
import { history } from "../../core/review/history";
import { coverage } from "../../core/review/coverage";
import { revision, type Plan } from "../../core/review/model";
import {
  binding,
  canJump,
  decisionStatus,
  evidenceKey,
  makeReport,
  serialize,
  readReport,
  markdown,
  localId,
  type Decision,
} from "../../core/review/reports";
import { emptyRules } from "../../core/contracts/rules";
import { applyRules } from "../../core/rules/apply";

const common = { types: true, inferred: true };
const marker = "ORIGINAL_SHOULD_STAY_LOCAL";
const graph = async () =>
  project({
    "math.ts": "export function total(){return 1}\nexport function other(){return 2}",
    "main.ts": "import {total} from './math';\ntotal()",
  });
const ban = {
  ...emptyRules(),
  layers: [
    { name: "app", paths: ["main.ts"], allow: [] },
    { name: "core", paths: ["math.ts"], allow: [] },
  ],
};
describe("D3-01 labeled revision pairs", () => {
  const pairs: [string, Record<string, string>, Record<string, string>, string, string][] = [
    ["add", {}, { "added.ts": "export {}" }, "file", "File added"],
    ["remove", { "lost.ts": "" }, {}, "file", "File removed"],
    ["dependency added", {}, { "main.ts": "import './a'" }, "relationship", "Dependency added"],
    ["dependency removed", { "main.ts": "import './a'" }, {}, "relationship", "Dependency removed"],
    [
      "code edit",
      { "a.ts": "export function calc(){return 1}" },
      { "a.ts": "export function calc(){return 2}" },
      "declaration",
      "Declaration edited",
    ],
    [
      "export removed",
      { "a.ts": "export function f(){}" },
      { "a.ts": "function f(){}" },
      "export",
      "Removed export",
    ],
    [
      "export added",
      { "a.ts": "function f(){}" },
      { "a.ts": "export function f(){}" },
      "export",
      "Added export",
    ],
    [
      "move",
      { "red.ts": "export const x=9" },
      { "yellow.ts": "export const x=9" },
      "move",
      "Possible move",
    ],
    [
      "ambiguous",
      { "one.ts": "export const x=1", "two.ts": "export const x=1" },
      { "target.ts": "export const x=1" },
      "move",
      "Ambiguous move",
    ],
    [
      "new loop",
      { "a.ts": "import './b'", "b.ts": "" },
      { "a.ts": "import './b'", "b.ts": "import './a'" },
      "cycle",
      "New cycle",
    ],
    [
      "resolved loop",
      { "a.ts": "import './b'", "b.ts": "import './a'" },
      { "a.ts": "import './b'", "b.ts": "" },
      "cycle",
      "Resolved cycle",
    ],
    [
      "type-only",
      { "main.ts": "import type {A} from './a';" },
      { "main.ts": "import {A} from './a';" },
      "role",
      "Type/value",
    ],
    [
      "line",
      { "a.ts": "export const x=1" },
      { "a.ts": "// comment\nexport const x=1" },
      "position",
      "Declaration moved",
    ],
    [
      "import line",
      { "main.ts": "import './a'" },
      { "main.ts": "// heading\nimport './a'" },
      "position",
      "Evidence moved",
    ],
    ["entry", {}, { "main.ts": "import './a'" }, "entry", "Now reachable"],
    ["former entry", { "main.ts": "import './a'" }, {}, "entry", "No longer reachable"],
    [
      "removed test",
      { "test/cart.test.ts": "import '../a'" },
      {},
      "lost test",
      "Test association lost",
    ],
    [
      "renamed test",
      { "test/old.test.ts": "import '../a'" },
      { "test/new.test.ts": "import '../a'" },
      "move",
      "Possible move",
    ],
    [
      "unmatched target",
      {},
      { "main.ts": "import './missing'" },
      "resolution",
      "missing-local-target",
    ],
    ["deleted export", { "lib.ts": "export const a=2" }, {}, "export", "Removed export"],
    ["dynamic", {}, { "main.ts": "import(k)" }, "resolution", "dynamic-expression"],
    [
      "unchanged neighbor",
      { "a.ts": "export const x=5;\nexport const b=2;" },
      { "a.ts": "export const x=9;\nexport const b=2;" },
      "declaration",
      "Declaration edited",
    ],
  ];
  for (const [name, x, y, kind, prefix] of pairs)
    it(name, async () => {
      const fixed = { "a.ts": "export interface A {}", "seed.ts": "export {}" };
      const base = await project({ ...fixed, ...x }),
        candidate = await project({ ...fixed, ...y });
      const { rows } = await review({ base, candidate, ...common });
      const match = rows.find((r) => r.kind === kind && r.title.startsWith(prefix));
      expect(match, JSON.stringify(rows.map((r) => [r.title, r.file]))).toBeDefined();
      expect(match?.detail).toBeTruthy();
      expect(match?.line).toBeGreaterThan(0);
      if (kind === "cycle") {
        const t = match!.trail!;
        expect(t[0].file).toBe(t[t.length - 1].to);
      }
      if (kind === "position")
        expect(
          rows.some((r) => ["declaration", "relationship", "kind", "export", "content"].includes(r.kind)),
        ).toBe(false);
      if (name === "unchanged neighbor") expect(rows.some((r) => r.symbol === "b")).toBe(false);
    });
  it("distinguishes new and resolved forbidden links, settings, missing source and confidence", async () => {
    const base = await graph(),
      candidate = applyRules(base, ban);
    const first = await review({ ...common, base, candidate });
    expect(first.rows.find((r) => r.kind === "violation")).toMatchObject({
      file: "main.ts",
      line: 1,
      revision: "candidate",
    });
    expect(first.rows.find((r) => r.kind === "rules")).toBeTruthy();
    const reverse = await review({ ...common, base: candidate, candidate: base });
    expect(reverse.rows.find((r) => r.kind === "violation")).toMatchObject({
      file: "main.ts",
      line: 1,
      revision: "base",
    });
    const unknown = await review({
      ...common,
      base,
      candidate: { ...candidate, sourceContents: {} },
    });
    expect(unknown.rows.filter((r) => r.kind === "source")).toHaveLength(2);
    const inferred = structuredClone(base);
    inferred.edges[0].confidence = "inferred";
    inferred.edges[0].evidence.forEach((e) => (e.confidence = "inferred"));
    expect(
      (await review({ ...common, base, candidate: inferred })).rows.some(
        (r) => r.kind === "strength",
      ),
    ).toBe(true);
  });
});
it("D3-02 never joins hops across revisions, follows a barrel and separates types, unrelated, shadowed and dynamic calls", async () => {
  const fixed = {
    "rules.ts":
      "export function net(){return 2}\nexport function gross(){return 4}\nexport type Rate=number",
    "facade.ts": "export {net as price} from './rules'",
    "type.ts": "import type {Rate} from './rules';",
    "consumer.ts":
      "import {price} from './facade';\nprice();\nfunction skip(price:Function){price()}",
    "other.ts": "import {gross} from './rules';gross()",
    "unknown.ts": "import * as rules from './rules';rules[key]()",
  };
  const base = await project({
    ...fixed,
    "before.test.ts": "import './consumer'",
    "x.ts": "import './y'",
    "y.ts": "",
  });
  const candidate = await project({
    ...fixed,
    "rules.ts": fixed["rules.ts"].replace("2", "3"),
    "after.test.ts": "import './consumer'",
    "x.ts": "",
    "y.ts": "import './rules'",
  });
  const report = await review({ ...common, base, candidate });
  const refs = report.rows.filter(
    (r) => r.kind === "binding" && r.revision === "candidate" && r.symbol === "net",
  );
  expect(refs.map((r) => [r.file, r.line])).toEqual([["consumer.ts", 2]]);
  expect(report.rows.some((r) => r.kind === "dispatch" && r.file === "unknown.ts")).toBe(true);
  expect(report.rows.some((r) => r.kind === "type" && r.file === "type.ts")).toBe(true);
  for (const r of report.rows.filter((r) => r.section === "Impact")) {
    if (r.root === "rules.ts") expect(r.file).not.toBe("x.ts");
    const g = r.revision === "base" ? base : candidate;
    if (r.kind !== "binding" && r.kind !== "calls")
      for (const h of r.trail ?? [])
        expect(g.edges.some((e) => e.source === h.file && e.target === h.to)).toBe(true);
  }
  const before = JSON.stringify(candidate);
  const symbol = candidate.nodes
    .find((n) => n.id === "rules.ts")!
    .symbols.find((s) => s.name === "net")!.id;
  const sim = await review({
    candidate,
    inferred: true,
    types: false,
    focus: { file: "rules.ts", symbol, side: "candidate", simulate: true },
  });
  expect(sim.rows.some((r) => r.kind === "simulation")).toBe(true);
  expect(sim.rows.some((r) => r.kind === "type")).toBe(false);
  expect(sim.rows.find((r) => r.file === "after.test.ts" && r.section === "Tests")?.rank).toBe(3);
  expect(JSON.stringify(candidate)).toEqual(before);
});
const patch =
  "diff --git a/main.ts b/main.ts\n--- a/main.ts\n+++ b/main.ts\n@@ -2 +2 @@\n-total()\n+other()\n\\ No newline at end of file\n";
it("D3-03 validates scope without manufacturing a base", async () => {
  const base = await graph(),
    candidate = await project({ "main.ts": "import {total} from './math';\nother()" });
  expect(matchPatch(patch.replace(/\n/g, "\r\n"), { base, candidate })[0].stale).toBe(false);
  expect(matchPatch(patch, { base: candidate, candidate })[0].stale).toBe(true);
  expect((await review({ ...common, patch, candidate })).mode).toBe("Patch scope only");
  expect(
    parsePatch('diff --git "a/my name" "b/new name"\nrename from my name\nrename to new name\n')[0]
      .rename,
  ).toBe(true);
  expect(parsePatch("diff --git a/a b/a\nnew file mode 100644\n")[0].from).toBeUndefined();
  expect(parsePatch("diff --git a/a b/a\ndeleted file mode 100644\n")[0].to).toBeUndefined();
  expect(parsePatch("diff --git a/a b/a\nBinary files a/a and b/a differ")[0].binary).toBe(true);
  expect(parsePatch(patch + "@@ -8 +8 @@\n-one\n+two")[0].hunks.length).toBe(2);
  for (const v of [
    patch + patch,
    "diff --cc a",
    patch.replace("-total()", "bad"),
    patch.replace(/main\.ts/g, "../bad"),
    patch.replace("2 +2", "2,20 +2"),
    "x".repeat(4194305),
  ])
    expect(() => parsePatch(v)).toThrow();
});
it("D3-03 coarse history excludes bulk, unmatched and identity data", () => {
  const file = { path: "s.ts", additions: 1, deletions: 2 },
    files = [file, { ...file, path: "t.ts" }];
  const commit = { month: "2026-02", order: 1, files, email: marker };
  const capture: unknown[] = [];
  const go = (commits: unknown[]) =>
    history(
      JSON.stringify({ version: 1, commits }),
      (r) => capture.push(r),
      new Set(["s.ts", "t.ts"]),
    );
  go([
    commit,
    {
      ...commit,
      order: 2,
      files: Array.from({ length: 32 }, (_, i) => ({ ...file, path: "n" + i })),
    },
  ]);
  expect(JSON.stringify(capture)).not.toContain(marker);
  expect(JSON.stringify(capture)).toContain("1 bulk");
  for (const c of [
    { ...commit, order: 2 },
    { ...commit, files: [file, file] },
    { ...commit, files: [{ ...file, path: ".git/config" }] },
    { ...commit, files: [{ ...file, additions: -1 }] },
  ])
    expect(() => go([c])).toThrow();
});
it("D3-04 separates mapped LCOV, stale inputs, missing source and duplicates", async () => {
  const candidate = await graph(),
    root = "/private/" + marker;
  const lc = "TN:person\nSF:" + root + "/math.ts\nDA:1,5\nDA:2,0\nLF:2\nend_of_record";
  function run(input: string, g = candidate, stamp = revision(g)) {
    const plan: Plan = {
      ...common,
      candidate: g,
      coverage: { side: "candidate", revision: stamp, input, root },
    };
    return coverage(plan, () => {});
  }
  const lines = run(lc);
  expect(lines?.[0]?.lines).toEqual([
    [1, 5],
    [2, 0],
  ]);
  expect(JSON.stringify(lines)).not.toContain(marker);
  expect(run(lc, { ...candidate, sourceContents: {} })).toEqual([]);
  expect(run(lc.replace("math.ts", "unknown.ts"))).toEqual([]);
  for (const bad of [
    lc + "\n" + lc,
    lc.replace("2,0", "1,0"),
    lc.replace("1,5", "100,5"),
    lc.replace("1,5", "-1,5"),
    lc.replace(root, "/other"),
  ])
    expect(() => run(bad)).toThrow();
  expect(() => run(lc, candidate, "wrong")).toThrow();
});
it("D3-05 default reports and decision lifecycle", async () => {
  const candidate = await graph(),
    base = await project({ ["hidden/" + marker + ".ts"]: "export const secret=1" });
  const result = await review({ ...common, base, candidate });
  const r = result.rows[0];
  const decision: Decision = {
    state: "Accepted with reason",
    reason: marker,
    binding: binding(result) + "|" + evidenceKey(r),
  };
  const redacted = makeReport({ base, candidate }, result, new Map([[localId(r), decision]]));
  for (const val of [serialize(redacted), markdown(redacted)]) {
    expect(val).not.toContain(marker);
    expect(val).not.toContain("main.ts");
    expect(val).not.toContain("total()");
  }
  expect(decisionStatus(r, { ...result, key: "different" }, decision)).toBe("Stale");
  expect(canJump(candidate, result.key, redacted, redacted.items[0])).toBe(false);
  const detailed = readReport(serialize(makeReport({ base, candidate }, result, new Map(), true)));
  const item = detailed.items.find((i) => i.path === "main.ts" && i.revision === "candidate")!;
  expect(canJump(candidate, result.key, detailed, item)).toBe(true);
  expect(canJump(candidate, await identity(base), detailed, item)).toBe(false);
  expect(canJump({ ...candidate, sourceContents: {} }, result.key, detailed, item)).toBe(false);
  expect(() => readReport(serialize(detailed).replace("main.ts", "../file"))).toThrow();
});
