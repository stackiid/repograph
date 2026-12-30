import { it, expect } from "vitest";
import { project } from "../languages/project";
import { review } from "../../core/review/review";
import { revision } from "../../core/review/model";
import {
  binding,
  decisionStatus,
  evidenceKey,
  localId,
  makeReport,
  reconcile,
  type Decision,
} from "../../core/review/reports";

it("reconciles normalized full measurements for each file, including line 251", async () => {
  const candidate = await project({
    "a.ts": "export const x=0;\n" + "//more\n".repeat(260),
    "b.ts": "export const y=1;",
  });
  async function run(hits: number, reverse = false) {
    const rows = Array.from(
      { length: 251 },
      (_, i) => "DA:" + (i + 1) + "," + (i === 250 ? hits : 1),
    );
    const input = [
      "SF:a.ts",
      ...(reverse ? rows.reverse() : rows),
      "end_of_record",
      "SF:b.ts",
      "DA:1,3",
      "end_of_record",
    ].join(reverse ? "\r\n" : "\n");
    return review({
      candidate,
      types: true,
      inferred: true,
      coverage: { input, side: "candidate", root: "", revision: revision(candidate) },
    });
  }
  const a = await run(1),
    equal = await run(1, true),
    changed = await run(4);
  const d = new Map<string, Decision>();
  for (const r of a.rows.filter((x) => x.kind === "coverage"))
    d.set(localId(r), {
      state: "Reviewed",
      reason: "hidden",
      binding: binding(a) + "|" + evidenceKey(r),
    });
  expect(d.size).toBe(2);
  expect(reconcile(equal, d)).toEqual(d);
  const stale = reconcile(changed, d);
  for (const r of a.rows.filter((x) => x.kind === "coverage"))
    expect(decisionStatus(r, a, stale.get(localId(r)))).toBe(
      r.file === "a.ts" ? "Stale" : "Reviewed",
    );
  const exported = makeReport({ candidate }, changed, stale, false);
  expect(exported.items.map((x) => x.status)).toEqual(
    expect.arrayContaining(["Reviewed", "Stale"]),
  );
  expect(JSON.stringify(exported)).not.toMatch(/a\.ts|hidden|DA:|evidence-v2/);
  expect([...reconcile({ ...a, rows: [] }, d).values()].every((x) => !x.binding)).toBe(true);
});
for (const ext of ["ts", "tsx", "js", "jsx"])
  it("traces conditional calls and lexical alias chains in " + ext, async () => {
    const lib = "pricing." + ext,
      app = "client." + ext;
    const files = {
      [lib]: "export function net() { return 10 }",
      [app]: [
        'import { net } from "./pricing"',
        "net?.()",
        "const cost = net",
        "cost()",
        "const fee=cost",
        "fee()",
        "function shadow(cost){cost()}",
        "{const cost=other;cost()}",
        "let v=net;v=other;v()",
        "const branch=x?net:other;branch()",
        "const {fn}=unknown;fn()",
        "obj?.[key]()",
        "consume(net)",
        "const a=b,b=a;a()",
        "const changed=net;changed=unknown;changed()",
      ].join("\n"),
    };
    const base = await project(files),
      candidate = await project({ ...files, [lib]: files[lib].replace("10", "12") });
    for (const g of [base, candidate]) {
      const id = g.nodes.find((n) => n.id === lib)!.symbols.find((s) => s.name === "net")!.id;
      const refs = g.references!.filter((q) => q.fileId === app && q.targetId === id);
      expect(refs.filter((x) => x.kind === "call").map((x) => [x.line, x.column])).toEqual([
        [2, 1],
        [4, 1],
        [6, 1],
      ]);
      expect(refs.some((x) => x.kind === "read" && x.line === 3)).toBe(true);
      expect(refs.find((x) => x.line === 2)!.explanation).toContain("Conditional invocation");
      expect(refs.find((x) => x.line === 4)!.explanation).toContain("Immutable alias via L3");
    }
    const report = await review({ base, candidate, types: true, inferred: true });
    for (const revision of ["base", "candidate"])
      for (const line of [2, 4, 6])
        expect(
          report.rows.some(
            (x) =>
              x.revision === revision &&
              x.kind === "binding" &&
              x.file === app &&
              x.line === line &&
              x.trail?.[0].to === lib,
          ),
        ).toBe(true);
  });
it("distinguishes a read from the later invocation", async () => {
  const g = await project({
    "pricing.ts": "export function net(){return 10}",
    "client.ts": 'import { net } from "./pricing"\nconst cost = net\ncost()',
  });
  expect(
    g
      .references!.filter((r) => r.fileId === "client.ts" && r.targetId)
      .map((r) => [r.kind, r.line]),
  ).toEqual([
    ["read", 2],
    ["call", 3],
  ]);
});
